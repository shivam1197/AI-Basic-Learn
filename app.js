import { lessons as basicLessons } from "./lessons.js";
import { advancedLessons } from "./advanced-lessons.js";

const isAdvanced = new URLSearchParams(location.search).get("tutor") === "advanced";
const lessons = isAdvanced ? advancedLessons : basicLessons;

const topics = document.querySelector("#topics");
const conversation = document.querySelector("#conversation");
const glossary = document.querySelector("#glossary");
const suggestions = document.querySelector("#suggestions");
const form = document.querySelector("#chat-form");
const question = document.querySelector("#question");
let currentLesson = lessons[0];

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function appendHighlighted(node, text, terms) {
  const names = Object.keys(terms).sort((first, second) => second.length - first.length);
  const pattern = new RegExp(names.map(termPattern).join("|"), "gi");
  let position = 0;
  for (const match of text.matchAll(pattern)) {
    node.append(text.slice(position, match.index), element("mark", "", match[0]));
    position = match.index + match[0].length;
  }
  node.append(text.slice(position));
}

function termPattern(term) {
  const singular = ["Tokens", "Weights", "Logits", "Attention Weights"].includes(term) ? term.slice(0, -1) : term;
  return `\\b${singular.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`;
}

function highlightedParagraph(text, terms) {
  const paragraph = element("p");
  appendHighlighted(paragraph, text, terms);
  return paragraph;
}

function createDiagram(lesson) {
  const diagram = element("figure", "diagram");
  const flow = element("div", "flow");
  const detail = element("p", "diagram-detail", "Select any step to see how it works.");
  detail.setAttribute("aria-live", "polite");
  const buttons = lesson.steps.map(([title, subtitle, explanation], index) => {
    const button = element("button", "node");
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    const number = element("span", "", String(index + 1));
    number.setAttribute("aria-hidden", "true");
    button.append(number, element("strong", "", title), element("small", "", subtitle));
    button.addEventListener("click", () => {
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      detail.replaceChildren();
      appendHighlighted(detail, explanation, lesson.terms);
    });
    if (index > 0) {
      const arrow = element("span", "arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      flow.append(arrow);
    }
    flow.append(button);
    return button;
  });
  diagram.append(element("figcaption", "", lesson.diagram), flow, detail);
  return diagram;
}

function createLab(lab) {
  const figure = element("figure", "diagram lab");
  const controls = element("div", "suggestions lab-controls");
  const result = element("div", "lab-result");
  result.setAttribute("aria-live", "polite");
  const buttons = lab.options.map(([label, data], index) => {
    const button = element("button", "", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", () => update(button, data));
    controls.append(button);
    return button;
  });

  function update(selected, { labels, values, note }) {
    for (const button of buttons) button.setAttribute("aria-pressed", String(button === selected));
    const chart = element("ul", "lab-chart");
    labels.forEach((label, index) => {
      const row = element("li", "lab-row");
      const track = element("span", "lab-track");
      track.setAttribute("aria-hidden", "true");
      const fill = element("span", "lab-fill");
      fill.style.width = `${values[index]}%`;
      track.append(fill);
      row.append(element("span", "", label), track, element("strong", "", `${Number(values[index].toFixed(1))}%`));
      chart.append(row);
    });
    result.replaceChildren(chart, element("p", "diagram-detail", note));
  }

  update(buttons[0], lab.options[0][1]);
  figure.append(element("figcaption", "", lab.title), element("p", "lab-description", lab.description), controls, result);
  return figure;
}

function appendMessage(message) {
  conversation.append(message);
  conversation.scrollTop = message.offsetHeight > conversation.clientHeight
    ? conversation.scrollHeight - message.offsetHeight - 16
    : conversation.scrollHeight;
}

function showLesson(lesson, clear = false, heading = lesson.title, explanation = "") {
  currentLesson = lesson;
  if (clear) conversation.replaceChildren();
  const message = element("article", "message");
  message.append(element("h2", "", heading));
  if (explanation) message.append(highlightedParagraph(explanation, lesson.terms));
  else message.append(highlightedParagraph(lesson.text, lesson.terms), highlightedParagraph(lesson.example, lesson.terms));
  message.append(createDiagram(lesson));
  if (lesson.lab) message.append(createLab(lesson.lab));
  appendMessage(message);
  for (const button of topics.children) {
    if (button.dataset.lesson === lesson.title) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  glossary.replaceChildren(...Object.entries(lesson.terms).map(([term, meaning]) => {
    const item = element("div", "term");
    item.append(element("dt", "", term), element("dd", "", meaning));
    return item;
  }));
  const next = lessons[(lessons.indexOf(lesson) + 1) % lessons.length];
  suggestions.replaceChildren(...["Show me an example", "Give me a quick quiz", `What is ${next.title}?`].map((prompt) => {
    const button = element("button", "", prompt);
    button.type = "button";
    button.addEventListener("click", () => answer(prompt));
    return button;
  }));
}

const quizzes = [
  ["What does a photo classifier return after processing a photo?", ["An Output", "An Input", "A Training example"], 0],
  ["Which emails should you use to measure Generalization?", ["Emails used during Training", "Previously unseen emails", "Only emails already labeled as spam"], 1],
  ["What controls how strongly one signal affects another?", ["The Output label", "The image format", "Weights"], 2],
  ["What gives a generative model direction?", ["A Prompt", "A test-set score", "A bias measurement"], 0],
  ["What does a language model commonly predict next?", ["An entire document at once", "A Token", "A verified source"], 1],
  ["What should you do before relying on a generated factual claim?", ["Count the words", "Accept it if it sounds confident", "Check it against reliable evidence"], 2],
];

function showQuiz(lesson) {
  const [prompt, options, correct, explanation] = lesson.quiz ?? quizzes[lessons.indexOf(lesson)];
  const message = element("article", "message");
  const choices = element("div", "suggestions");
  const feedback = element("p");
  feedback.setAttribute("role", "status");
  options.forEach((option, index) => {
    const button = element("button", "", option);
    button.type = "button";
    button.addEventListener("click", () => {
      feedback.replaceChildren();
      const response = index === correct ? `Correct. ${explanation ?? `${option}.`}` : "Try again. Review the lesson or diagram for a clue.";
      appendHighlighted(feedback, response, lesson.terms);
      conversation.scrollTop = conversation.scrollHeight;
    });
    choices.append(button);
  });
  message.append(element("h2", "", "Quick quiz"), highlightedParagraph(prompt, lesson.terms), choices, feedback);
  appendMessage(message);
}

function answer(prompt) {
  appendMessage(element("p", "message user", prompt));
  const normalized = prompt.toLowerCase();
  const termMatches = lessons.flatMap((lesson) => Object.entries(lesson.terms).map(([term, meaning]) => ({ lesson, term, meaning })))
    .sort((first, second) => second.term.length - first.term.length);
  const termMatch = termMatches.find(({ term }) => new RegExp(termPattern(term), "i").test(prompt));
  const titleMatch = lessons.find((lesson) => normalized.includes(lesson.title.toLowerCase()));
  const matches = lessons.filter((lesson) => lesson.aliases.test(normalized));
  const specificMatch = matches.find((lesson) => lesson !== lessons[0]);
  const match = isAdvanced
    ? titleMatch ?? termMatch?.lesson ?? matches[0]
    : termMatch?.lesson === lessons[0] && specificMatch
      ? specificMatch
      : termMatch?.lesson ?? specificMatch ?? matches[0];
  if (/\bquiz\b|test me/.test(normalized)) {
    if (match && match !== currentLesson) showLesson(match);
    showQuiz(currentLesson);
  } else if (/\bexamples?\b|show me|diagram/.test(normalized)) {
    const lesson = match ?? currentLesson;
    showLesson(lesson, false, `Example · ${lesson.title}`, lesson.example);
  } else if (termMatch && termMatch.lesson === match && termMatch.term.toLowerCase() !== match.title.toLowerCase() &&
    (isAdvanced ? !titleMatch : !/\bmodels?\b/i.test(termMatch.term))) {
    showLesson(match, false, termMatch.term, `${termMatch.term} — ${termMatch.meaning}`);
  } else if (match) {
    showLesson(match);
  } else {
    const exampleQuestions = isAdvanced
      ? "Try asking what Self-Attention is, how Retrieval-Augmented Generation uses sources, or when to measure Recall."
      : "Try asking how models learn from examples, what a prompt is, or how to verify a generated answer.";
    appendMessage(element("p", "message", `I can help with the concepts in this learning path. ${exampleQuestions}`));
  }
}

lessons.forEach((lesson, index) => {
  const button = element("button", "topic");
  button.type = "button";
  button.dataset.lesson = lesson.title;
  const number = element("span", "", String(index + 1).padStart(2, "0"));
  number.setAttribute("aria-hidden", "true");
  button.append(number, lesson.title);
  button.addEventListener("click", () => showLesson(lesson, true));
  topics.append(button);
});
conversation.tabIndex = 0;
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = question.value.trim();
  if (!prompt) return;
  question.value = "";
  answer(prompt);
});
document.querySelector("#reset").addEventListener("click", () => {
  question.value = "";
  showLesson(lessons[0], true);
});
if (isAdvanced) {
  document.body.classList.add("advanced");
  document.title = "Advanced Artificial Intelligence | Visual Tutor";
  document.querySelector("#basics-tutor").removeAttribute("aria-current");
  document.querySelector("#advanced-tutor").setAttribute("aria-current", "page");
  document.querySelector("#workspace-level").textContent = "Advanced";
  document.querySelector("#hero-level").textContent = "✦   ADVANCED LEARNING";
  document.querySelector("#page-title").textContent = "Advanced Visual Tutor";
  document.querySelector("#hero-description").textContent = "Explore how modern models generate, use tools, and get evaluated.";
  document.querySelector("#assistant-name").textContent = "Your advanced learning assistant";
  question.placeholder = "Ask about modern models and workflows…";
}
showLesson(currentLesson, true);
