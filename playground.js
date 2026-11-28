// Each experiment draws its current state in a shared 640 by 320 coordinate space.
const mint = "#68e1c1",
  lilac = "#af9aff",
  amber = "#ffc273",
  pale = "#e1eafa",
  muted = "#9eafc7";
const bounded = (value, low, high) => Math.max(low, Math.min(high, value));
const percent = (value) => Math.round(value * 100) + "%";

function textAt(c, value, x, y, color = pale, size = 16, align = "left") {
  c.fillStyle = color;
  c.font = "600 " + size + "px system-ui,sans-serif";
  c.textAlign = align;
  c.fillText(value, x, y);
}
function line(c, x, y, endX, endY, color = muted, width = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(endX, endY);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function dot(c, x, y, radius, color) {
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fillStyle = color;
  c.fill();
}
function pill(c, label, x, y, color, width = 132) {
  c.fillStyle = "#172943";
  c.beginPath();
  c.roundRect(x, y, width, 43, 10);
  c.fill();
  textAt(c, label, x + width / 2, y + 27, color, 15, "center");
}
function bars(c, labels, values, top = 55) {
  const gap = Math.min(53, 214 / labels.length);
  labels.forEach((name, i) => {
    const y = top + gap * i;
    textAt(c, name, 34, y + 15, pale, 15);
    c.fillStyle = "#223450";
    c.fillRect(180, y, 340, 19);
    c.fillStyle = [mint, lilac, amber][i % 3];
    c.fillRect(180, y, 340 * values[i], 19);
    textAt(c, percent(values[i]), 600, y + 16, pale, 15, "right");
  });
}
const range = (label, min, max, value, step = 1) => ({ label, min, max, value, step });
const pick = (label, options) => ({ label, options, value: 0 });
const click = (label, action) => ({ label, action });
const pointX = (x) => 62 + 500 * x;
const pointY = (y) => 259 - 215 * y;
function axes(c, xLabel, yLabel) {
  textAt(c, yLabel, 36, 26, muted, 14);
  line(c, 62, 43, 62, 259, muted, 1);
  line(c, 62, 259, 565, 259, muted, 1);
  textAt(c, xLabel, 564, 295, muted, 14, "right");
}
const fruit = [
  [0.12, 0.25, 0],
  [0.21, 0.38, 0],
  [0.31, 0.22, 0],
  [0.29, 0.49, 0],
  [0.44, 0.35, 0],
  [0.18, 0.59, 0],
  [0.56, 0.69, 1],
  [0.65, 0.51, 1],
  [0.73, 0.67, 1],
  [0.81, 0.84, 1],
  [0.89, 0.6, 1],
  [0.52, 0.86, 1],
];
const classifier = {
  title: "Move a fruit through the classifier",
  hint: "Drag the white ring. Its three nearest examples vote on the predicted class.",
  controls: [range("Sweetness", 0, 100, 42), range("Ripeness", 0, 100, 58)],
  pointer(x, y, s) {
    s[0] = bounded(Math.round((x - 62) / 5), 0, 100);
    s[1] = bounded(Math.round((259 - y) / 2.15), 0, 100);
  },
  draw(c, [sweet, ripe]) {
    const x = sweet / 100,
      y = ripe / 100;
    const nearest = [...fruit]
      .sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))
      .slice(0, 3);
    axes(c, "Sweetness →", "Ripeness ↑");
    for (const [a, b] of nearest) line(c, pointX(x), pointY(y), pointX(a), pointY(b), "#b8c6da", 2);
    for (const [a, b, label] of fruit) {
      const px = pointX(a),
        py = pointY(b);
      if (label) dot(c, px, py, 10, mint);
      else {
        c.fillStyle = lilac;
        c.fillRect(px - 8, py - 8, 16, 16);
      }
    }
    dot(c, pointX(x), pointY(y), 13, "#fff");
    dot(c, pointX(x), pointY(y), 8, "#172943");
    textAt(c, "■  Plum", 340, 28, lilac, 15);
    textAt(c, "●  Pear", 440, 28, mint, 15);
    const pears = nearest.reduce((n, p) => n + p[2], 0);
    return (
      "Output · " +
      (pears >= 2 ? "Pear" : "Plum") +
      "  ·  " +
      Math.max(pears, 3 - pears) +
      " of 3 neighbors agree"
    );
  },
};

function fitting(adapt) {
  const data = [
    [0.1, 0.29],
    [0.23, 0.36],
    [0.38, 0.43],
    [0.54, 0.56],
    [0.67, 0.63],
    [0.83, 0.74],
    [0.92, 0.82],
  ];
  return {
    title: adapt ? "Adapt a frozen prediction line" : "Train a prediction line",
    hint: adapt
      ? "Run an update. Only the offset can change while the pretrained slope stays frozen."
      : "Run training steps and watch the prediction errors shrink.",
    controls: [
      range("Learning rate", 0.02, 0.4, 0.18, 0.02),
      click(adapt ? "Update offset" : "Train one step", (s) => {
        let slopeError = 0,
          offsetError = 0;
        for (const [x, y] of data) {
          const error = s.slope * x + s.offset - y;
          slopeError += error * x;
          offsetError += error;
        }
        if (!adapt) s.slope -= (2 * s[0] * slopeError) / data.length;
        s.offset -= (2 * s[0] * offsetError) / data.length;
        s.iteration++;
      }),
    ],
    initial: { slope: adapt ? 0.65 : 0.08, offset: 0.04, iteration: 0 },
    draw(c, s) {
      axes(c, "Input feature →", "Target value ↑");
      let loss = 0;
      for (const [x, y] of data) {
        const prediction = s.slope * x + s.offset;
        line(c, pointX(x), pointY(y), pointX(x), pointY(prediction), amber, 2);
        dot(c, pointX(x), pointY(y), 7, mint);
        loss += (prediction - y) ** 2;
      }
      line(c, pointX(0), pointY(s.offset), pointX(1), pointY(s.slope + s.offset), lilac, 4);
      textAt(c, "● Target    ━ Prediction", 348, 28, pale, 14);
      return (
        "Step " +
        s.iteration +
        "  ·  Mean squared error " +
        (loss / data.length).toFixed(4) +
        "  ·  Slope " +
        s.slope.toFixed(2) +
        "  ·  Offset " +
        s.offset.toFixed(2)
      );
    },
  };
}

const network = {
  title: "Trace signals through a neural network",
  hint: "Change an input or weight. Line thickness shows signal strength in this small network.",
  controls: [range("Input signal", 0, 1, 0.7, 0.05), range("Connection weight", -2, 2, 1.4, 0.1)],
  draw(c, [x, w]) {
    const hidden = [Math.max(0, x * w), Math.max(0, 1 - x)],
      sum = hidden[0] - hidden[1];
    const output = 1 / (1 + Math.exp(-sum));
    const nodes = [
      [85, 155, x],
      [305, 86, hidden[0]],
      [305, 222, hidden[1]],
      [545, 155, output],
    ];
    [
      [0, 1, x * w],
      [0, 2, -x],
      [1, 3, hidden[0]],
      [2, 3, -hidden[1]],
    ].forEach(([a, b, v]) =>
      line(c, ...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2), v < 0 ? lilac : mint, 1 + 5 * Math.abs(v)),
    );
    for (const [a, b, v] of nodes) {
      dot(c, a, b, 30, "#304766");
      textAt(c, v.toFixed(2), a, b + 5, pale, 15, "center");
    }
    ["Input", "Hidden layer", "Output"].forEach((word, i) =>
      textAt(c, word, [85, 305, 545][i], 286, muted, 15, "center"),
    );
    return "Output activation " + output.toFixed(3) + "  ·  Green adds signal, purple subtracts it";
  },
};

const generate = {
  title: "Reconstruct a shape from noise",
  hint: "Choose a target and increase the signal. This pixel blend illustrates progressive denoising.",
  controls: [pick("Target shape", ["Circle", "Diamond"]), range("Signal strength", 0, 100, 35)],
  draw(c, [shape, signal]) {
    for (let row = 0; row < 24; row++)
      for (let col = 0; col < 24; col++) {
        const x = col - 11.5,
          y = row - 11.5;
        const inside = shape ? Math.abs(x) + Math.abs(y) < 10 : x * x + y * y < 83;
        const n = Math.sin((row * 24 + col + 1) * 12.9898) * 43758.5453;
        const value = (n - Math.floor(n)) * (1 - signal / 100) + ((inside ? 1 : 0) * signal) / 100;
        c.fillStyle =
          "rgb(" +
          Math.round(15 + 95 * value) +
          "," +
          Math.round(28 + 195 * value) +
          "," +
          Math.round(49 + 150 * value) +
          ")";
        c.fillRect(188 + 11 * col, 22 + 11 * row, 10.5, 10.5);
      }
    return "Signal " + signal + "%  ·  Noise " + (100 - signal) + "%";
  },
};

const corpus =
  "birds build nests here. birds build nests high. birds build homes together. birds sing softly. cats sleep here. cats sleep indoors. cats play outside."
    .split(". ")
    .map((s) => s.replaceAll(".", "").split(" "));
const language = {
  title: "Generate a sentence from observed word pairs",
  hint: "Start with a word, then sample a continuation. The bars come from counts in a tiny training corpus.",
  controls: [
    pick("First word", ["birds", "cats"]),
    click("Generate next word", (s) => {
      const options = continuations(s);
      if (options.length) s.words.push(options[Math.floor(Math.random() * options.length)]);
    }),
  ],
  initial: { words: [] },
  change(index, s) {
    if (index === 0) s.words = [];
  },
  draw(c, s) {
    const sentence = [["birds", "cats"][s[0]], ...s.words];
    textAt(c, sentence.join(" "), 34, 56, mint, 25);
    const options = continuations(s);
    const labels = [...new Set(options)];
    bars(
      c,
      labels,
      labels.map((word) => options.filter((w) => w === word).length / options.length),
      109,
    );
    if (!options.length) textAt(c, "End of sentence", 34, 155, muted, 20);
    return options.length
      ? "Next-token probabilities from " + options.length + " observed continuations"
      : "Sentence complete · Reset to sample again";
  },
};
function continuations(s) {
  const last = s.words.at(-1) ?? ["birds", "cats"][s[0]];
  return corpus.flatMap((words) =>
    words.slice(0, -1).flatMap((word, i) => (word === last ? [words[i + 1]] : [])),
  );
}

function evaluation(fairness) {
  const scores = [0.94, 0.82, 0.77, 0.63, 0.56, 0.51, 0.36, 0.88, 0.67, 0.41, 0.3, 0.14];
  return {
    title: fairness ? "Audit a screening rule across two groups" : "Move the alert threshold",
    hint: fairness
      ? "Both groups contain seven true cases. Compare how many the rule catches as you move its cutoff."
      : "Each dot is a case. Move the cutoff to see correct alerts, false alerts, and misses.",
    controls: [range("Decision threshold", 0, 100, 60)],
    draw(c, [cutoff]) {
      const recall = [];
      let hits = 0,
        falseAlerts = 0;
      for (let group = 0; group < (fairness ? 2 : 1); group++) {
        const rowY = 82 + 106 * group;
        textAt(c, fairness ? "Group " + (group + 1) : "Cases ordered by score", 30, rowY - 22, pale, 16);
        let caught = 0;
        scores.forEach((raw, i) => {
          const score = bounded(raw - group * 0.17, 0, 1),
            actual = i < 7,
            flagged = 100 * score >= cutoff;
          if (actual && flagged) {
            caught++;
            hits++;
          }
          if (!actual && flagged) falseAlerts++;
          const x = 55 + 525 * score,
            y = rowY + (actual ? 0 : 23);
          dot(c, x, y, 8, actual ? mint : lilac);
          if (flagged) {
            c.beginPath();
            c.arc(x, y, 12, 0, 2 * Math.PI);
            c.strokeStyle = amber;
            c.lineWidth = 2;
            c.stroke();
          }
        });
        recall.push(caught / 7);
      }
      line(c, 55 + 5.25 * cutoff, 38, 55 + 5.25 * cutoff, 235, amber, 2);
      textAt(c, "● True case", 35, 278, mint, 15);
      textAt(c, "● Other case", 195, 278, lilac, 15);
      textAt(c, "◎ Flagged", 400, 278, amber, 15);
      if (fairness) return "Recall · Group one " + percent(recall[0]) + "  ·  Group two " + percent(recall[1]);
      return (
        "Correct alerts " +
        hits +
        "  ·  False alerts " +
        falseAlerts +
        "  ·  Precision " +
        (hits + falseAlerts ? percent(hits / (hits + falseAlerts)) : "undefined") +
        "  ·  Recall " +
        percent(recall[0])
      );
    },
  };
}

const attention = {
  title: "See which tokens influence a word",
  hint: "Tap a token in the drawing, then change the temperature. Each path’s width is its computed attention weight.",
  controls: [
    pick("Query token", ["The", "chef", "dropped", "the", "plate"]),
    range("Temperature", 0.2, 3, 1, 0.1),
  ],
  initial: { 0: 4 },
  pointer(x, y, state) {
    const index = Math.round((x - 72) / 124);
    if (index >= 0 && index < 5 && Math.abs(x - (72 + index * 124)) <= 49 && y >= 218 && y <= 261) {
      state[0] = index;
    }
  },
  draw(c, [query, temp]) {
    const tokens = ["The", "chef", "dropped", "the", "plate"],
      vectors = [
        [0, 1],
        [1, 0.4],
        [0.5, -1],
        [0, 1],
        [1, -0.25],
      ];
    const q = vectors[query],
      scores = vectors
        .slice(0, query + 1)
        .map((k) => Math.exp((k[0] * q[0] + k[1] * q[1]) / Math.sqrt(2) / temp));
    const total = scores.reduce((a, b) => a + b),
      colors = [mint, lilac, amber, "#6fc6ff", "#f6a0c4"];
    for (let i = 0; i < 5; i++) {
      const x = 72 + i * 124,
        w = (scores[i] ?? 0) / total;
      if (w) {
        c.beginPath();
        c.moveTo(320, 91);
        c.bezierCurveTo(320, 150, x, 152, x, 214);
        c.strokeStyle = colors[i];
        c.lineWidth = 1 + w * 23;
        c.stroke();
      }
      pill(c, tokens[i], x - 49, 218, w ? colors[i] : muted, 98);
      textAt(c, percent(w), x, 285, w ? pale : muted, 16, "center");
    }
    textAt(c, "Query token", 320, 35, muted, 14, "center");
    pill(c, tokens[query], 254, 48, mint);
    const strongest = scores.indexOf(Math.max(...scores));
    return (
      "Query “" +
      tokens[query] +
      "” · Strongest attention to “" +
      tokens[strongest] +
      "” at " +
      percent(scores[strongest] / total)
    );
  },
};

const documents = [
  ["Returns", "Return equipment within thirty days."],
  ["Shipping", "Standard shipping takes three days."],
  ["Repairs", "Equipment repairs include parts and labor."],
];
const retrieval = {
  title: "Retrieve evidence for an answer",
  hint: "Edit the search words. Matching terms determine the ranking and which passage supplies the answer.",
  controls: [{ label: "Search words", value: "equipment return", type: "text" }],
  draw(c, [query]) {
    const words = new Set(query.toLowerCase().match(/[a-z]+/g) ?? []);
    const ranked = documents
      .map(([name, sentence]) => ({
        name,
        sentence,
        score: [...new Set(sentence.toLowerCase().match(/[a-z]+/g))].filter((w) => words.has(w)).length,
      }))
      .sort((a, b) => b.score - a.score);
    ranked.forEach(({ name, score }, i) => {
      const y = 42 + i * 68;
      pill(c, name, 30, y, pale, 125);
      line(c, 174, y + 21, 174 + score * 45, y + 21, i ? lilac : mint, 9);
      textAt(c, score + " matches", 550, y + 27, muted, 15, "right");
    });
    textAt(c, "Retrieved evidence", 32, 273, mint, 16);
    return ranked[0].score
      ? ranked[0].name + " · " + ranked[0].sentence
      : "No matching passage · No supported answer";
  },
};

const decoding = {
  title: "Sample the next token",
  hint: "Adjust the temperature, then draw fifty samples. Compare expected probabilities with observed counts.",
  controls: [
    range("Temperature", 0.2, 3, 1, 0.1),
    click("Draw fifty samples", (s) => {
      const p = probabilities(s[0]);
      for (let i = 0; i < 50; i++) {
        const r = Math.random();
        s.counts[r < p[0] ? 0 : r < p[0] + p[1] ? 1 : 2]++;
      }
    }),
  ],
  initial: { counts: [0, 0, 0] },
  change(i, s) {
    if (i === 0) s.counts = [0, 0, 0];
  },
  draw(c, s) {
    const labels = ["Paris", "Lyon", "Nice"];
    textAt(c, "Expected share of next tokens", 34, 40, pale, 18);
    bars(c, labels, probabilities(s[0]), 69);
    textAt(c, "Sampled tokens", 34, 250, muted, 15);
    s.counts.forEach((count, i) =>
      textAt(c, labels[i] + "  " + count, 34 + i * 198, 285, [mint, lilac, amber][i], 18),
    );
    return (
      "Paris probability " +
      percent(probabilities(s[0])[0]) +
      "  ·  Observed " +
      s.counts[0] +
      " times in " +
      s.counts.reduce((sum, count) => sum + count, 0) +
      " samples"
    );
  },
};
function probabilities(t) {
  const values = [4, 2, 1].map((x) => Math.exp((x - 4) / t));
  const total = values.reduce((a, b) => a + b);
  return values.map((v) => v / total);
}

const agent = {
  title: "Execute a shipment lookup",
  hint: "Choose an order and access level, then run the lookup. Follow the actual authorization decision.",
  controls: [
    pick("Order", ["Order 104", "Order 209"]),
    pick("Access", ["Own orders", "All orders"]),
    click("Run lookup", (s) => {
      s.executed = true;
    }),
  ],
  change(i, s) {
    s.executed = false;
  },
  draw(c, s) {
    const allowed = s[0] === 0 || s[1] === 1,
      active = s.executed;
    line(c, 136, 156, 322, 156, active ? mint : muted, 4);
    line(c, 322, 156, 490, 85, active && allowed ? mint : "#32445b", 4);
    line(c, 322, 156, 490, 229, active && !allowed ? amber : "#32445b", 4);
    pill(c, "Tool request", 36, 135, pale);
    pill(c, "Check access", 240, 135, active ? mint : muted);
    pill(c, "Read shipment", 458, 62, active && allowed ? mint : muted, 148);
    pill(c, "Deny request", 458, 207, active && !allowed ? amber : muted, 148);
    if (active) dot(c, 530, allowed ? 125 : 269, 7, allowed ? mint : amber);
    return !active
      ? "Ready · This account owns order 104"
      : allowed
        ? "Tool result · " + ["Order 104 shipped", "Order 209 delivered"][s[0]]
        : "Access denied · No shipment record read";
  },
};

const serving = {
  title: "Schedule a queue of requests",
  hint: "Change the batch size. Each batch has fixed overhead plus processing time per request in this toy server.",
  controls: [range("Batch size", 1, 6, 2)],
  draw(c, [size]) {
    let time = 0;
    const completions = [];
    for (let first = 0; first < 12; first += size) {
      const count = Math.min(size, 12 - first),
        duration = 3 + count;
      for (let i = 0; i < count; i++) {
        const y = 32 + (first + i) * 20;
        c.fillStyle = (first / size) % 2 ? lilac : mint;
        c.fillRect(90 + time * 10, y, duration * 10 - 1, 13);
        textAt(c, String(first + i + 1), 65, y + 12, muted, 12, "right");
        completions.push(time + duration);
      }
      time += duration;
    }
    textAt(c, "Request", 20, 22, muted, 13);
    textAt(c, "Execution time →", 450, 303, muted, 15);
    return (
      "Total time " +
      time +
      " units  ·  First response " +
      completions[0] +
      " units  ·  Throughput " +
      (12 / time).toFixed(2) +
      " requests per unit"
    );
  },
};

const multimodal = {
  title: "Connect words to image regions",
  hint: "Choose a shape and color. Both words constrain which objects match in the scene.",
  controls: [pick("Shape", ["Circle", "Square"]), pick("Color", ["Green", "Purple"])],
  draw(c, [shape, color]) {
    const objects = [
      [135, 99, 0, 0],
      [318, 110, 1, 0],
      [490, 85, 0, 1],
      [210, 218, 1, 1],
      [432, 226, 0, 0],
    ];
    let matches = 0;
    objects.forEach(([x, y, k, h]) => {
      const tone = h ? lilac : mint;
      if (k) {
        c.fillStyle = tone;
        c.fillRect(x - 23, y - 23, 46, 46);
      } else dot(c, x, y, 25, tone);
      if (k === shape && h === color) {
        matches++;
        c.setLineDash([6, 4]);
        c.strokeStyle = amber;
        c.lineWidth = 3;
        c.strokeRect(x - 39, y - 39, 78, 78);
        c.setLineDash([]);
      }
    });
    return (
      "Grounded phrase · " +
      ["Green", "Purple"][color] +
      " " +
      ["circle", "square"][shape] +
      "  ·  " +
      matches +
      " matching regions"
    );
  },
};

const experiments = {
  "Artificial Intelligence": classifier,
  "Machine Learning": fitting(false),
  "Neural Networks": network,
  "Generative Artificial Intelligence": generate,
  "Large Language Models": language,
  "Responsible Artificial Intelligence": evaluation(true),
  "Transformers and Attention": attention,
  "Retrieval-Augmented Generation": retrieval,
  "Fine-Tuning and Adaptation": fitting(true),
  "Inference and Decoding": decoding,
  "Evaluation and Monitoring": evaluation(false),
  "Tool Calling and Agents": agent,
  "Efficient Model Serving": serving,
  "Multimodal Models": multimodal,
};

export function mountPlayground(lesson) {
  const demo = experiments[lesson.title],
    canvas = document.querySelector("#simulation");
  const controls = document.querySelector("#experiment-controls"),
    result = document.querySelector("#experiment-result");
  const ctx = canvas.getContext("2d");
  const state = Object.assign(
    demo.controls.map((control) => control.value),
    structuredClone(demo.initial ?? {}),
  );
  document.querySelector("#page-title").textContent = demo.title;
  document.querySelector("#experiment-topic").textContent = lesson.title;
  document.querySelector("#experiment-hint").textContent = demo.hint;
  canvas.setAttribute("aria-label", demo.title + ". " + demo.hint);
  controls.replaceChildren();
  const inputs = [];
  function render() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 640, 320);
    for (let x = 16; x < 640; x += 24) for (let y = 14; y < 320; y += 24) dot(ctx, x, y, 0.9, "#2a3d56");
    result.textContent = demo.draw(ctx, state);
    inputs.forEach(({ input, readout }, i) => {
      if (!input) return;
      if (input.tagName === "SELECT") input.selectedIndex = state[i];
      else if (input.value !== String(state[i])) input.value = state[i];
      if (readout) readout.textContent = state[i];
    });
  }
  demo.controls.forEach((control, i) => {
    if (control.action) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = control.label;
      button.onclick = () => {
        control.action(state);
        render();
      };
      controls.append(button);
      return;
    }
    const label = document.createElement("label");
    label.append(control.label);
    const input = document.createElement(control.options ? "select" : "input");
    let readout;
    if (control.options) {
      for (const name of control.options) input.add(new Option(name));
    } else if (control.type === "text") {
      input.type = "text";
      input.maxLength = 100;
    } else {
      input.type = "range";
      input.min = control.min;
      input.max = control.max;
      input.step = control.step;
      readout = document.createElement("span");
      readout.className = "control-value";
      label.append(readout);
    }
    inputs[i] = { input, readout };
    input.oninput = () => {
      state[i] = control.options
        ? input.selectedIndex
        : control.type === "text"
          ? input.value
          : Number(input.value);
      demo.change?.(i, state);
      render();
    };
    label.append(input);
    controls.append(label);
  });
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "experiment-reset";
  reset.textContent = "Reset experiment";
  reset.onclick = () => {
    mountPlayground(lesson);
    document.querySelector(".experiment-reset").focus();
  };
  controls.append(reset);
  canvas.classList.toggle("draggable", Boolean(demo.pointer));
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    demo.pointer(
      ((event.clientX - rect.left) * 640) / rect.width,
      ((event.clientY - rect.top) * 320) / rect.height,
      state,
    );
    render();
  }
  canvas.onpointerdown = demo.pointer
    ? (event) => {
        canvas.setPointerCapture(event.pointerId);
        move(event);
      }
    : null;
  canvas.onpointermove = demo.pointer
    ? (event) => {
        if (canvas.hasPointerCapture(event.pointerId)) move(event);
      }
    : null;
  render();
}
