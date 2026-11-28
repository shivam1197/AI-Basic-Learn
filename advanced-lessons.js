export const advancedLessons = [
  {
    title: "Transformers and Attention",
    aliases: /transformer|attention|embedding|positional encoding|attention weight/,
    text: "A Transformer uses Self-Attention to combine information from tokens. Each token starts as a Token Embedding. Positional Information supplies clues about order. Attention Weights control how much each allowed token contributes to an updated representation.",
    example: "In “The chef dropped the plate because it was slippery,” the word “it” can take in information from “plate” and other earlier words. Different attention heads can emphasize different relationships.",
    diagram: "How a transformer updates a token",
    steps: [
      ["Represent", "Encode tokens and order", "Convert each token into a Token Embedding and supply Positional Information."],
      ["Score", "Compare allowed tokens", "Self-Attention scores how much information to draw from each allowed token. In a causal language model, future tokens are masked."],
      ["Combine", "Mix weighted information", "Attention Weights scale the contribution of each token’s value vector before the vectors are combined."],
    ],
    terms: {
      "Transformer": "A neural network architecture that uses attention to build context-aware representations.",
      "Self-Attention": "A mechanism that combines information from positions in the same sequence.",
      "Token Embedding": "A learned vector of numbers representing a token.",
      "Positional Information": "Signals about token order or relative distance.",
      "Attention Weights": "Numbers that scale how much each allowed position contributes in one attention head.",
    },
    lab: {
      title: "Explore illustrative attention weights",
      description: "Compare two example heads attending from “it.” These weights are illustrative.",
      options: [
        ["Head one", { labels: ["chef", "dropped", "plate", "it"], values: [10, 15, 65, 10], note: "In this head, “plate” contributes the largest share." }],
        ["Head two", { labels: ["chef", "dropped", "plate", "it"], values: [15, 60, 15, 10], note: "This head emphasizes “dropped.” An attention weight alone does not explain a model’s final answer." }],
      ],
    },
    quiz: ["What allows self-attention to account for token order?", ["Positional Information", "The final answer", "The length of the glossary"], 0, "Positional Information gives the model signals about token order."],
  },
  {
    title: "Retrieval-Augmented Generation",
    aliases: /retrieval|grounding|grounded|vector search|\brag\b|chunk|citations?|knowledge base/,
    text: "Retrieval-Augmented Generation fetches relevant passages before a model answers. Chunking splits source documents into searchable pieces. Semantic Search can find passages with similar meaning, and Grounding ties the answer to the retrieved evidence.",
    example: "An employee asks when they can return equipment. The system finds the current equipment policy, passes the relevant section to the model, and answers with a citation. If the section never reaches the model, the answer can still be wrong.",
    diagram: "Answer a question from a policy library",
    steps: [
      ["Index", "Prepare searchable passages", "Chunking divides policies into passages. Store passage identifiers and source metadata so the answer can cite the right document."],
      ["Retrieve", "Find evidence for the question", "Semantic Search ranks passages by meaning. Keyword search can help with exact product names or policy identifiers."],
      ["Generate", "Answer from the evidence", "Pass the retrieved text to the model, ask it to use that evidence, and verify that citations support its claims."],
    ],
    terms: {
      "Retrieval-Augmented Generation": "A workflow that supplies retrieved evidence to a generative model at answer time.",
      "Chunking": "Splitting source content into portions that can be indexed and retrieved.",
      "Semantic Search": "Finding information by similarity in meaning.",
      "Grounding": "Connecting claims in an answer to evidence supplied to the model.",
    },
    quiz: ["The current policy never appeared in the retrieved passages. Where should you investigate first?", ["The retrieval stage", "The response font", "The sampling temperature"], 0, "Check indexing and retrieval first. The model cannot cite a passage it never received."],
  },
  {
    title: "Fine-Tuning and Adaptation",
    aliases: /fine[- ]tun|adaptation|\blora\b|low.rank|parameter.efficient|instruction tuning|held.out/,
    text: "Fine-Tuning adapts a pretrained model by training it on more examples. Supervised Fine-Tuning uses pairs of inputs and desired responses. Parameter-Efficient Fine-Tuning updates or adds a small subset of parameters. Low-Rank Adaptation learns compact updates while freezing the original weights.",
    example: "A team wants consistent support responses in a required format. They fine-tune on approved examples and measure format compliance on held-out cases before changing production traffic.",
    diagram: "Adapt response behavior and check the result",
    steps: [
      ["Prepare", "Collect approved examples", "Create representative input and response pairs and reserve separate examples for evaluation."],
      ["Adapt", "Train a small update", "With Low-Rank Adaptation, train smaller matrices that represent updates to selected model weights."],
      ["Evaluate", "Compare against a baseline", "Check held-out cases for format, correctness, and regressions before rolling out the adapted model."],
    ],
    terms: {
      "Fine-Tuning": "Additional training that adapts a pretrained model to a task or behavior.",
      "Supervised Fine-Tuning": "Training on examples paired with desired outputs.",
      "Parameter-Efficient Fine-Tuning": "Adaptation that trains a small fraction of the parameters.",
      "Low-Rank Adaptation": "An adaptation method that represents weight updates with small trainable matrices.",
    },
    quiz: ["What is Low-Rank Adaptation designed to train?", ["Every original model weight", "Compact parameter updates", "Only the evaluation set"], 1, "Low-Rank Adaptation learns compact updates while the original weights stay frozen."],
  },
  {
    title: "Inference and Decoding",
    aliases: /inference|decoding|temperature|sampling|logits?|next token|greedy|top.p|nucleus/,
    text: "During Inference, a trained model assigns Logits to possible next tokens. Decoding determines which token is chosen. Temperature changes how concentrated the sampling probabilities are, and Nucleus Sampling limits sampling to a set with enough cumulative probability.",
    example: "After “The capital of France is,” a low temperature usually concentrates probability on the most likely continuation. A higher temperature gives alternatives more probability. Either setting can still produce an error.",
    diagram: "Choose one token, then repeat",
    steps: [
      ["Score", "Compute next-token logits", "The model produces one Logit for each candidate token from the current context."],
      ["Rescale", "Apply temperature", "For positive Temperature, divide each logit by temperature before converting scores into probabilities."],
      ["Select", "Choose and append a token", "Decoding can select the highest-scoring token or sample. Nucleus Sampling samples from a cumulative-probability set."],
    ],
    terms: {
      "Inference": "Running a trained model on new input.",
      "Logits": "Raw numerical scores before conversion to probabilities.",
      "Decoding": "The strategy used to turn model scores into generated tokens.",
      "Temperature": "A setting that adjusts the concentration of sampling probabilities.",
      "Nucleus Sampling": "Sampling from the smallest set of highest-probability tokens that reaches a cumulative probability threshold.",
    },
    lab: {
      title: "Change the sampling temperature",
      description: "These probabilities are calculated from the same three example logits at each setting.",
      options: [0.5, 1, 2].map((temperature) => {
        const scores = [4, 2, 1].map((logit) => Math.exp((logit - 4) / temperature));
        const total = scores.reduce((sum, score) => sum + score, 0);
        return [`Temperature ${temperature}`, {
          labels: ["Paris", "Lyon", "Nice"],
          values: scores.map((score) => 100 * score / total),
          note: temperature < 1 ? "Lower temperature concentrates probability on the highest-scoring choice." :
            temperature > 1 ? "Higher temperature spreads more probability to the other choices." :
            "At temperature one, the logits are unchanged before conversion to probabilities.",
        }];
      }),
    },
    quiz: ["What usually happens when sampling temperature decreases?", ["The model adds more tokens to its vocabulary", "The most likely tokens get more probability", "Every claim becomes factual"], 1, "Lower temperature makes the distribution more concentrated. Factual accuracy still needs to be evaluated."],
  },
  {
    title: "Evaluation and Monitoring",
    aliases: /evaluation|monitoring|precision|recall|drift|regression|baseline|benchmark|metrics?|false positive|false negative/,
    text: "An Evaluation Dataset contains representative cases with expected answers or scoring criteria. A Baseline gives you something to compare against. Precision measures how many flagged cases are truly positive. Recall measures how many true positives you caught.",
    example: "A fraud alert system that flags many transactions may catch more fraud, while generating more false alerts. Choose an operating threshold based on both the misses and the review workload.",
    diagram: "Measure quality before and after release",
    steps: [
      ["Set up", "Build a representative evaluation set", "Include common cases, rare failures, and cases where an incorrect answer could cause serious harm."],
      ["Compare", "Measure changes against a baseline", "Report Precision and Recall with the underlying counts. Inspect whether a change improves one metric at the cost of the other."],
      ["Monitor", "Watch for distribution shift", "Distribution Shift can change the mix of inputs or outcomes after launch. Review fresh examples and rerun the evaluation."],
    ],
    terms: {
      "Evaluation Dataset": "Cases reserved to measure system quality using known answers or scoring criteria.",
      "Baseline": "An existing system or method used as the reference for comparison.",
      "Precision": "The fraction of positive predictions that are correct.",
      "Recall": "The fraction of actual positives that were correctly detected.",
      "Distribution Shift": "A change in the data a system encounters compared with development or earlier operation.",
    },
    lab: {
      title: "Compare two alert thresholds",
      description: "Both thresholds see the same 100 confirmed positive cases.",
      options: [
        ["Strict threshold", 60, 10, 40],
        ["Broad threshold", 90, 30, 10],
      ].map(([label, truePositives, falsePositives, falseNegatives]) => [label, {
        labels: ["Precision", "Recall"],
        values: [100 * truePositives / (truePositives + falsePositives), 100 * truePositives / (truePositives + falseNegatives)],
        note: `${truePositives} correct alerts, ${falsePositives} false alerts, and ${falseNegatives} missed cases.`,
      }]),
    },
    quiz: ["Which metric tells you how many real fraud cases the system caught?", ["Precision", "Recall", "The number of alerts alone"], 1, "Recall compares correct positive predictions with all actual positive cases."],
  },
  {
    title: "Tool Calling and Agents",
    aliases: /tool call|agent|orchestration|structured output|least privilege|human approval|function call/,
    text: "Tool Calling lets a model request a function using specified arguments. Structured Output defines the fields an application expects. An Agent can use results to select further actions. Least Privilege limits the permissions those actions can use.",
    example: "A support assistant looks up a shipment. The application validates the order number and checks the user’s access before running the lookup. Refunding the order would require a separate approval step.",
    diagram: "Look up a shipment with a controlled tool",
    steps: [
      ["Propose", "Request a shipment lookup", "The model returns a Tool Calling request with an order number in a specified field."],
      ["Validate", "Check parameters and access", "The application validates the request, confirms authorization, and applies Least Privilege before executing it."],
      ["Use result", "Answer from returned facts", "Pass the shipment status back to the model. Treat tool results as data and require approval for sensitive actions."],
    ],
    terms: {
      "Tool Calling": "A mechanism for a model to request an external function with structured arguments.",
      "Structured Output": "A response shaped according to defined fields and types.",
      "Agent": "A system that uses model output and feedback to decide which actions to take across steps.",
      "Least Privilege": "Giving a component only the permissions required for its task.",
    },
    quiz: ["Who should enforce permissions before the shipment tool runs?", ["The application executing the tool", "The user interface theme", "The model’s confidence score"], 0, "The application must authorize tool execution independently of the model’s request."],
  },
  {
    title: "Efficient Model Serving",
    aliases: /model serving|quantiz|batching|latency|throughput|cache|deployment|first token/,
    text: "Model Serving runs trained models for real requests. Latency measures wait time, and Throughput measures work completed per unit of time. Batching groups requests for execution. Quantization uses lower-precision numbers to reduce memory use and can affect quality.",
    example: "A service combines requests to improve throughput. If it waits too long to form batches, users may wait longer for the first token. An evaluation can show whether a quantized version meets the same quality target.",
    diagram: "Follow a request from queue to streamed answer",
    steps: [
      ["Queue", "Collect incoming requests", "Track time spent waiting for capacity. A batching policy controls how long requests can wait to be processed together."],
      ["Run", "Execute the model", "Quantization may allow a model to fit into less memory. Measure speed and response quality on the target hardware."],
      ["Stream", "Return tokens as they arrive", "Measure time to the first token separately from total request time. Track Throughput under realistic load."],
    ],
    terms: {
      "Model Serving": "Running a trained model behind an interface that processes user requests.",
      "Latency": "The time a request takes to reach a defined milestone or finish.",
      "Throughput": "The number of requests or tokens processed in a unit of time.",
      "Batching": "Grouping multiple inputs for shared execution.",
      "Quantization": "Representing numbers with lower precision, often to reduce model memory use.",
    },
    quiz: ["Which measurement helps you understand how long users wait before seeing any output?", ["Time to the first token", "Number of glossary entries", "Total requests processed per hour"], 0, "Time to the first token captures the initial wait before streaming begins."],
  },
  {
    title: "Multimodal Models",
    aliases: /multimodal|modality|vision encoder|cross.modal|image patch|image understanding/,
    text: "A Multimodal Model processes more than one kind of input, such as text and images. Each kind is a Modality. A Vision Encoder turns an image into numerical representations that can be used with the text. Cross-Modal Alignment helps connect related content across modalities.",
    example: "A user supplies a photo of a damaged package and asks what is visible. The model combines image features with the question. If the label is too blurry, it should express uncertainty instead of inventing details.",
    diagram: "Answer a question about an image",
    steps: [
      ["Encode", "Represent the image and question", "A Vision Encoder processes the image, while a text tokenizer processes the question."],
      ["Combine", "Relate text to visual features", "The model uses its learned Cross-Modal Alignment to connect words such as “corner” to relevant image features."],
      ["Answer", "Describe visible evidence", "Check that the answer follows from the image and acknowledge when resolution or framing hides needed details."],
    ],
    terms: {
      "Multimodal Model": "A model that can process or produce more than one type of data.",
      "Modality": "A type of data, such as image, text, or audio.",
      "Vision Encoder": "A component that converts images into useful numerical representations.",
      "Cross-Modal Alignment": "Learning to relate corresponding information across different modalities.",
    },
    quiz: ["Which component turns the image into numerical features?", ["Vision Encoder", "Temperature setting", "A text-only glossary"], 0, "A Vision Encoder extracts visual representations that a downstream model can use."],
  },
];
