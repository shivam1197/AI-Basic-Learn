# Artificial Intelligence Visual Tutor

Choose **Basics** or **Advanced**, then pick a lesson to open its interactive experiment. Drag a sample through a nearest-neighbor classifier, train a prediction line, inspect attention paths, sample tokens, or run a permission-checked tool lookup. Every lesson has controls, a visual result, a glossary with terms written in full, and a lesson-based chat for follow-up questions.

All fourteen experiments use small examples that run in the browser. The shape reconstruction experiment illustrates denoising with a pixel blend. The language experiment samples from a word-pair model trained on the included sentences.

## Run locally

From this directory, run `python3 -m http.server 3000`. Open `http://localhost:3000` for Basics or `http://localhost:3000/?tutor=advanced` for Advanced. In a cloud environment, use its configured preview for port 3000.
