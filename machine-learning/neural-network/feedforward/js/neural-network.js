window.Lab = window.Lab || {};
Lab.randomGenerator = function(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function() { state = (1664525 * state + 1013904223) >>> 0; return state / 4294967296; };
};
// options.wordIndices: the vocabulary (one input per word); options.encoderType: "tanh" or "linear".
Lab.createModel = function(mode, seed, { wordIndices = Lab.trainingSets.all, encoderType = "tanh" } = {}) {
  const inputSize = wordIndices.length, outputSize = Lab.outputSize(mode, inputSize), random = Lab.randomGenerator(seed);
  const init = (rows, cols) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => (random() * 2 - 1) * 0.35));
  return { mode, encoderType, wordIndices: wordIndices.slice(), encoder: init(2, inputSize), encoderBias: Lab.encoderInfo[encoderType].bias ? [0, 0] : null, decoder: init(outputSize, 2), decoderBias: Array(outputSize).fill(0), trained: false, updates: 0, lossHistory: [] };
};
// The linear encoder has no bias to train.
Lab.parameterKeys = model => ["encoder", "decoder", ...(model.encoderBias ? ["encoderBias"] : []), "decoderBias"];
Lab.sigmoid = x => x >= 0 ? 1 / (1 + Math.exp(-x)) : Math.exp(x) / (1 + Math.exp(x));
Lab.softmax = values => { const max = Math.max(...values), exps = values.map(v => Math.exp(v - max)), total = exps.reduce((a, b) => a + b, 0); return exps.map(v => v / total); };
Lab.decode = function(model, z) {
  const decoderPre = model.decoder.map((row, i) => row[0] * z[0] + row[1] * z[1] + model.decoderBias[i]), n = Lab.symbols.length;
  let output;
  if (model.mode === "image") output = decoderPre.map(Lab.sigmoid);
  else if (model.mode === "symbol") output = [...Lab.softmax(decoderPre.slice(0, n)), ...Lab.softmax(decoderPre.slice(n, 2 * n))];
  else output = Lab.softmax(decoderPre);
  return { decoderPre, output };
};
Lab.forward = function(model, input) {
  const encoderPre = model.encoder.map((row, i) => row.reduce((sum, weight, j) => sum + weight * input[j], model.encoderBias ? model.encoderBias[i] : 0));
  const z = encoderPre.map(Lab.encoderInfo[model.encoderType].activate);
  return { input: input.slice(), encoderPre, z, ...Lab.decode(model, z) };
};
Lab.prediction = function(model, output) {
  const n = Lab.symbols.length, argmax = values => values.indexOf(Math.max(...values));
  if (model.mode === "autoencoder") return Lab.words[model.wordIndices[argmax(output)]];
  if (model.mode === "symbol") return [0, 1].map(pos => Lab.symbols[argmax(output.slice(pos * n, pos * n + n))]).join("");
  return output.map(v => +(v >= 0.5));
};
Lab.lossFor = function(mode, output, target) {
  const eps = 1e-12;
  if (mode === "autoencoder") return -Math.log(Math.max(eps, output[target.indexOf(1)]));
  if (mode === "symbol") return target.reduce((loss, symbol, pos) => loss - Math.log(Math.max(eps, output[pos * 8 + symbol])), 0);
  return target.reduce((loss, bit, i) => loss - bit * Math.log(Math.max(eps, output[i])) - (1 - bit) * Math.log(Math.max(eps, 1 - output[i])), 0);
};
Lab.exampleResult = function(model, index) { const pass = Lab.forward(model, Lab.inputFor(model, index)), target = Lab.targetFor(model, index); return { ...pass, target, loss: Lab.lossFor(model.mode, pass.output, target), prediction: Lab.prediction(model, pass.output) }; };
Lab.datasetLoss = function(model) { return model.wordIndices.reduce((sum, i) => sum + Lab.exampleResult(model, i).loss, 0); };
Lab.zeroGradients = model => Object.fromEntries(Lab.parameterKeys(model).map(key => [key, model[key].map(value => Array.isArray(value) ? value.map(() => 0) : 0)]));
Lab.gradientsForExample = function(model, input, target) {
  const pass = Lab.forward(model, input), grads = Lab.zeroGradients(model), dz = [0, 0], output = pass.output;
  let dLogits;
  if (model.mode === "image") dLogits = output.map((p, i) => p - target[i]);
  else {
    dLogits = output.slice();
    if (model.mode === "autoencoder") dLogits[target.indexOf(1)] -= 1;
    else target.forEach((symbol, pos) => { dLogits[pos * 8 + symbol] -= 1; });
  }
  dLogits.forEach((delta, i) => { grads.decoderBias[i] = delta; for (let j = 0; j < 2; j++) { grads.decoder[i][j] = delta * pass.z[j]; dz[j] += model.decoder[i][j] * delta; } });
  for (let j = 0; j < 2; j++) {
    const delta = dz[j] * Lab.encoderInfo[model.encoderType].derivative(pass.z[j]);
    if (model.encoderBias) grads.encoderBias[j] = delta;
    for (let i = 0; i < input.length; i++) grads.encoder[j][i] = delta * input[i];
  }
  return { loss: Lab.lossFor(model.mode, output, target), grads };
};
Lab.trainStep = function(model, learningRate) {
  const grads = Lab.zeroGradients(model), keys = Lab.parameterKeys(model), count = model.wordIndices.length;
  model.wordIndices.forEach(index => {
    const result = Lab.gradientsForExample(model, Lab.inputFor(model, index), Lab.targetFor(model, index));
    keys.forEach(key => {
      if (Array.isArray(grads[key][0])) grads[key].forEach((row, i) => row.forEach((_, j) => { grads[key][i][j] += result.grads[key][i][j] / count; }));
      else grads[key].forEach((_, i) => { grads[key][i] += result.grads[key][i] / count; });
    });
  });
  keys.forEach(key => {
    if (Array.isArray(model[key][0])) model[key].forEach((row, i) => row.forEach((_, j) => { model[key][i][j] -= learningRate * grads[key][i][j]; }));
    else model[key].forEach((_, i) => { model[key][i] -= learningRate * grads[key][i]; });
  });
  model.updates++; model.trained = true; const loss = Lab.datasetLoss(model); model.lossHistory.push(loss); return loss;
};
// Relative central-difference check of every weight and bias, for one example.
Lab.gradientCheck = function(mode, options = {}, seed = 31) {
  const model = Lab.createModel(mode, seed, options), index = model.wordIndices[0], input = Lab.inputFor(model, index), target = Lab.targetFor(model, index);
  const analytical = Lab.gradientsForExample(model, input, target).grads, epsilon = 1e-5, loss = () => Lab.lossFor(mode, Lab.forward(model, input).output, target);
  const check = (values, position, analytic, parameter) => {
    const original = values[position]; values[position] = original + epsilon; const plus = loss();
    values[position] = original - epsilon; const minus = loss(); values[position] = original;
    const numeric = (plus - minus) / (2 * epsilon); return { parameter, numeric, analytic, relativeError: Math.abs(numeric - analytic) / Math.max(1e-7, Math.abs(numeric) + Math.abs(analytic)) };
  };
  return Lab.parameterKeys(model).flatMap(key => model[key].flatMap((row, i) => Array.isArray(row) ? row.map((_, j) => check(row, j, analytical[key][i][j], `${key}[${i}][${j}]`)) : [check(model[key], i, analytical[key][i], `${key}[${i}]`)]));
};
