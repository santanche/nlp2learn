window.Lab = window.Lab || {};
Lab.modeInfo = {
  autoencoder: { name: "Autoencoder", description: "Reconstruct the input word. The model must preserve enough information in two numbers to identify which word was given.", kind: "softmax" },
  symbol: { name: "Symbol translator", description: "Translate each word into its specified two-character direction symbol. Each character position has its own eight-symbol probability distribution.", kind: "grouped-softmax" },
  image: { name: "Image translator", description: "Translate each word into its exact 3 × 3 black-and-white direction image. Each output is a pixel probability trained with binary cross-entropy.", kind: "sigmoid" }
};
Lab.encoderInfo = {
  tanh: { name: "tanh + bias", description: "Each embedding is a hidden-layer activation: z = tanh(Wₑx + bₑ).", bias: true, activate: Math.tanh, derivative: z => 1 - z * z },
  linear: { name: "linear", description: "Each embedding is the word's own column of weights: z = Wₑx, with no bias or activation function.", bias: false, activate: a => a, derivative: () => 1 }
};
// Only the autoencoder's output depends on the vocabulary: it has one output per word.
Lab.outputSize = (mode, wordCount) => mode === "autoencoder" ? wordCount : mode === "symbol" ? 2 * Lab.symbols.length : 9;
// One-hot vector with one position per word in this model's vocabulary.
Lab.inputFor = (model, index) => model.wordIndices.map(wordIndex => +(wordIndex === index));
Lab.targetFor = function(model, index) {
  const mode = model.mode;
  if (mode === "autoencoder") return Lab.inputFor(model, index);
  if (mode === "symbol") return Lab.symbolTargets[index].split("").map(char => Lab.symbols.indexOf(char));
  return Lab.imageTargets[index].slice();
};
// Name of each output, in the order of the decoder's rows.
Lab.outputLabels = function(model) {
  if (model.mode === "autoencoder") return model.wordIndices.map(i => Lab.words[i]);
  if (model.mode === "symbol") return [1, 2].flatMap(pos => Lab.symbols.map(symbol => `${pos}:${symbol}`));
  return Lab.imageTargets[0].map((_, i) => `p${i + 1}`);
};
