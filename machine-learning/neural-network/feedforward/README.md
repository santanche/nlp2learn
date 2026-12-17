# Direction Embeddings Lab

A small neural network learns a two-dimensional embedding for direction words (north, south, northeast...). The lab shows how the learning task, the type of encoder, and the bias affect that embedding.

Open `index.html` directly in a current browser. The page uses only local HTML, CSS, and vanilla JavaScript; it needs no server, build step, network connection, or machine-learning library.

It is the third of the [machine learning simulators](../../README.md). The [logistic regression simulation](../../logistic-regression/simulation/README.md) introduces the neural unit, the loss, and the gradient step; [Composing neural units in a network](../essential/simulation/README.md) follows the computation through a fixed network. Here the network is trained.

## Contents

1. [The network](#the-network)
2. [The bias](#the-bias)
3. [Training](#training)
4. [Reading the page](#reading-the-page)
5. [Architecture](#architecture)
6. [Extending the lab](#extending-the-lab)
7. [Verification](#verification)
8. [Limitations](#limitations)

## The network

Every model has the same structure: a one-hot word enters the **encoder**, which produces two numbers, z₁ and z₂ (the **embedding**). The **decoder** computes the output from those two numbers alone.

| Task | Output | Decoder outputs | Output function and loss |
|---|---|---|---|
| Autoencoder | The same word | One per word: 8 or 4 | Softmax, cross-entropy |
| Symbol translator | Two symbols, such as `->` | 16: two positions × 8 symbols | One softmax per position, sum of the two cross-entropies |
| Image translator | A 3 × 3 image | 9 pixels | Sigmoid, sum of the pixels' binary cross-entropies |

### Training set

**Training set** selects all eight words or only north, south, east, and west. The network is built for the selected words:

| | Eight words | Four words |
|---|---|---|
| Inputs, all tasks | 8 | 4 |
| Wₑ (encoder weights) | 2 × 8 | 2 × 4 |
| W_d (decoder weights), autoencoder | 8 × 2 | 4 × 2 |
| W_d, symbol translator | 16 × 2 | 16 × 2 |
| W_d, image translator | 9 × 2 | 9 × 2 |

The symbol translator keeps its 16 outputs with four words because the symbol alphabet does not depend on the training set. The four words use only seven of those outputs, and the network learns to give the others a low probability.

### Encoder: where the embedding comes from

| Encoder | Embedding of a word | What it means |
|---|---|---|
| **tanh + bias** | z = tanh(Wₑx + bₑ) | The embedding is the **activation** of the hidden layer, as is common in autoencoders. Coordinates stay between -1 and 1. |
| **Linear** | z = Wₑx | There is no bias or activation function. Since x is one-hot, the embedding is exactly the word's column of Wₑ: the embedding **is** the weights, as in word2vec's input vectors. Coordinates have no limits. |

These are two different networks, trained separately, not two views of the same one. The decoder has a bias in both.

The linear encoder resembles word2vec only in how it stores embeddings. word2vec learns by predicting neighboring words, so words used in similar contexts end up close together. Here, nearby points do not necessarily have similar meanings.

## The bias

The bias is a trainable value added to each neuron's weighted sum. It starts at zero and is updated together with the weights.

- **In the encoder**, bₑ is added to every word's column. With one-hot inputs it is redundant: adding bₑ to every column of Wₑ and removing it would give the same embeddings.
- **In the decoder**, b_d gives each output a baseline that does not depend on the word. Without it, the point (0, 0) would always give equal probabilities.

Two display options show it in different ways. They never change the calculations:

- **Show bias**, in the network diagram, draws a **+1** node whose connections are the bias values. When it is hidden, the network still uses the bias.
- **Bias**, in the parameter matrices, offers two equivalent notations:
  - *Separate vector*: W and b side by side, as in a = Wx + b.
  - *First weight (w₀)*: the bias becomes the first column of the matrix and multiplies a constant input, x₀ = 1. A 2 × 4 matrix is then displayed as 2 × 5. The forward pass and the **Decoder weights** column follow this notation too.

With the linear encoder, only the decoder has a bias, so nothing is added to Wₑ or to the input layer.

## Training

- **Train** runs the number of updates in **Epochs per Train**; **Step** runs one. Both continue from the current weights.
- Each update is full-batch gradient descent: it uses the average gradient over all words in the training set.
- **Training loss** is the sum of the losses of all words, so values for four and eight words are not directly comparable.
- **Exact match** counts the words whose whole output is correct. All words are used for training, so this does not measure generalization.
- **Reset** returns the current model to its initial weights. The same seed always gives the same initial weights for a given configuration.

Each combination of task, training set, and encoder keeps its own model, so you can switch between them without losing training. **Reset** and a change of **Random seed** affect only the model on screen. To compare models that you have already opened using a new seed, press **Reset** in each one.

The default settings (learning rate 0.05, 100 epochs) show the beginning of training. For a complete result, press **Train** several times or increase both values. With learning rate 0.5 and 5,000 epochs, all twelve configurations reached 100% exact match with each of the five seeds tested (1, 2, 3, 4, and 7).

### Performance measures

| Task | Exact match | Third metric |
|---|---|---|
| Autoencoder | The most probable word is the input word | **Model updates**: updates since the last reset |
| Symbol translator | Both symbols are correct | **Character accuracy**: correct symbols, out of two per word |
| Image translator | All nine pixels are correct, with a threshold of 0.5 | **Pixel accuracy**: correct pixels, out of nine per word |

The third metric can be high while exact match is still zero: an image with eight correct pixels is not an exact match.

The badge next to the tasks shows **Untrained**, **Training**, or **Trained**. *Trained* means only that the model has had at least one update. To know whether it has learned, look at the loss and the exact match.

### How the gradients are computed

Let δ be the difference between the output and the target, ŷ − y. It is the derivative of the loss with respect to the decoder sum in all three tasks, because softmax and sigmoid are each paired with their own cross-entropy. It is also the error term of the logistic regression simulation. For one word:

| Parameter | Derivative of the loss |
|---|---|
| b_d | δ |
| W_d | δ zᵀ |
| bₑ | δₑ = (W_dᵀ δ) ⊙ (1 − z²) with tanh; the linear encoder has no bias |
| Wₑ | δₑ xᵀ, where δₑ = W_dᵀ δ with the linear encoder |

Since x is one-hot, a word changes only its own column of Wₑ. The bias bₑ and the decoder receive the gradients of every word. Each update averages these gradients over the training set and subtracts the result, multiplied by the learning rate.

## Reading the page

- **Training loss** plots the loss after each update. The vertical axis starts at zero, and long histories are drawn with at most about 120 points.
- **Latent space** plots the embedding of each word. Click a point to select the word. Click an empty location to decode those coordinates with the current decoder, without changing the model; the result is updated as you train. The axes adjust to the points after every update and can have different scales, so read the coordinates before comparing distances.
- **Vocabulary and examples** lists target, embedding, and prediction. **Show decoder weights** adds the weights of each word's target outputs. For images, `*` marks black pixels and `_` white ones.
- **Network inspector** shows the dimensions, the diagram, and the matrices.
  - In the diagram, connection width and opacity show each contribution (weight × input), with separate scales for the encoder and the decoder. Green is positive and orange is negative. Point at a connection to see its value, or click an input to select that word.
  - In the matrices, each column shows the name of the weight and, below it, the input it multiplies. Each row is one neuron.
- **Selected example** compares the target with the prediction and shows the probabilities.
- **Selected word forward pass** lists every intermediate value: input, encoder sum (a), embedding (z), decoder sum, output, target, and loss. For the symbol translator, the target is the position of each symbol in the alphabet `| ^ v - > < / \`, starting at zero.
- **Show side by side** arranges the panels in three columns on screens wider than 1050 px. The training controls stay visible while the page scrolls.

The selected word is shared by all panels. It is kept when you change the task or the encoder, and returns to north if the new training set does not include it.

From the keyboard, the points of the latent space and the inputs of the diagram can be reached with Tab and selected with Enter or the space bar.

### Suggested activities

1. Train the autoencoder with the linear encoder and compare each point in the plot with its column of Wₑ. Then repeat with tanh + bias: the numbers no longer match, because the bias and tanh are applied.
2. Switch the bias between *Separate vector* and *First weight (w₀)*, and check that the predictions do not change.
3. Train the image translator and look at the decoder bias of p5, the center pixel, which is black in every image.

## Architecture

### Files

The scripts are loaded in this order. They are ordinary scripts, not modules, so that the page also works when opened from the disk. All functions belong to one global object, `Lab`.

| File in `js/` | Responsibility |
|---|---|
| `vocabulary.js` | Words, training sets, and target symbols and images |
| `modes.js` | Tasks, encoder types, input and target encoding, output sizes and names |
| `neural-network.js` | Initialization, forward pass, losses, gradients, updates, and gradient check |
| `training.js` | Asynchronous training loop and performance measures |
| `visualizations.js` | Charts, network diagram, matrices, and tables |
| `main.js` | Controls and coordination of the page |

`index.html` holds the structure of the page and `styles.css` its appearance. [`specification.md`](specification.md) contains the complete specification of the lab.

### The model object

`Lab.createModel(mode, seed, { wordIndices, encoderType })` returns a plain object with everything about one network:

| Field | Content |
|---|---|
| `mode` | `"autoencoder"`, `"symbol"`, or `"image"` |
| `encoderType` | `"tanh"` or `"linear"` |
| `wordIndices` | Training words, as positions in `Lab.words`; there is one input for each |
| `encoder`, `encoderBias` | Wₑ, as two rows, and bₑ, which is `null` with the linear encoder |
| `decoder`, `decoderBias` | W_d, with one row per output, and b_d |
| `trained`, `updates`, `lossHistory` | Progress of the training; `lossHistory` has the loss after each update |

Initial weights are drawn uniformly between -0.35 and 0.35 by a seeded generator, and biases start at zero.

### State of the page

`main.js` keeps the current task, training set, encoder, selected word, decoded point, and layout in variables of `Lab.init`. The `models` object stores one model per configuration, under a key such as `all:tanh:autoencoder`, and each model is created the first time its configuration is opened. `Lab.display` holds the options that change only what is drawn: `decoderWeights`, `biasInDiagram`, and `biasAsW0`.

### From a control to the screen

```text
Train ──► Lab.trainMany() ──► Lab.trainStep() × epochs
                 │ every 10 updates, and after the last one
                 ▼
other ──────► update() ──► metrics and badges
controls                   renderLossChart()   renderLatent()
                           renderExamples()    renderOutput()
                           renderInspector() ──► renderNetworkDiagram()
```

- `update()` redraws every panel from the current model, so all panels always show the same weights.
- After each redraw, `trainMany()` returns control to the browser, so the page responds and the training can be watched.
- While training runs, the task, training set, encoder, **Train**, **Step**, and **Reset** are disabled. The learning rate is read when the button is pressed, so a change during training applies to the next run.

### Main functions

| Function | Role |
|---|---|
| `Lab.forward(model, input)` | Full pass: `encoderPre`, `z`, `decoderPre`, `output` |
| `Lab.decode(model, z)` | Decoder only; also used for the points clicked in the latent space |
| `Lab.prediction(model, output)` | Word, symbols, or pixels chosen from the output |
| `Lab.lossFor(mode, output, target)` | Loss of one word; probabilities are limited to at least 10⁻¹² before the logarithm |
| `Lab.gradientsForExample(model, input, target)` | Backpropagation for one word |
| `Lab.trainStep(model, rate)` | One full-batch update |
| `Lab.performance(model)` | Exact match and character or pixel accuracy |
| `Lab.gradientCheck(mode, options)` | Comparison of the gradients with numerical approximations |

## Extending the lab

- **A training set**: add a list of word positions to `Lab.trainingSets` and an `<option>` with the same name to the `dataset` select. The network takes its size from the list.
- **A word**: add it to `Lab.words`, with its targets in `Lab.symbolTargets` and `Lab.imagePatterns`. The set `all` includes it automatically, but the text "All eight words" is written in `index.html`.
- **An encoder**: add an entry to `Lab.encoderInfo` with `bias`, `activate`, and `derivative`, and an `<option>` to the `encoder-type` select. `derivative` receives the activation z, not the sum a. The explanations in `Lab.renderInspector` mention tanh and must be adapted.
- **A task**: add an entry to `Lab.modeInfo` and a button with `data-mode` to `index.html`. Then handle the new task where the code tests `mode`: output size, target, and labels in `modes.js`; decoding, prediction, loss, and gradient in `neural-network.js`; measures in `training.js`; target and output in `visualizations.js`; and the decoded point and correct answer in `main.js`.
- **A symbol**: the alphabet is `Lab.symbols`, but its size, 8, is also written directly in the loss, the gradient, and the output panel.

New tasks, encoders, and training sets are included in the gradient check automatically.

## Verification

There is no automated test suite, but the page checks its own gradients. When it opens, a central-difference check compares the calculated gradient of every weight and bias with a numerical approximation, for the first word of the training set, in all tasks, encoders, and training sets. The maximum relative error appears as a tooltip on the last metric of the training controls. It is about 1.2 × 10⁻⁹; a much larger value means that a gradient is wrong.

To check that the networks still learn, run this in the browser's console. Every row should have all its words correct:

```js
for (const mode of Object.keys(Lab.modeInfo))
  for (const encoderType of Object.keys(Lab.encoderInfo))
    for (const [set, wordIndices] of Object.entries(Lab.trainingSets)) {
      const model = Lab.createModel(mode, 7, { wordIndices, encoderType });
      for (let i = 0; i < 5000; i++) Lab.trainStep(model, 0.5);
      const { exact, count } = Lab.performance(model);
      console.log(mode, encoderType, set, `${exact}/${count}`, Lab.datasetLoss(model).toFixed(3));
    }
```

With seed 7, the final losses are:

| Task | tanh + bias, eight words | Linear, eight words | tanh + bias, four words | Linear, four words |
|---|---|---|---|---|
| Autoencoder | 0.133 | 0.009 | 0.003 | below 0.001 |
| Symbol translator | 0.186 | 0.010 | 0.005 | below 0.001 |
| Image translator | 0.184 | 0.035 | 0.027 | 0.009 |

The linear encoder reaches a lower loss partly because its coordinates have no limits, while tanh keeps them between -1 and 1.

## Limitations

- All words are used for training and there is no test set, so the lab says nothing about generalization.
- A training run cannot be interrupted. With thousands of epochs, wait for it to finish; reloading the page stops it but discards all models.
- Models, settings, and layout are not saved. Reloading the page starts again.
- Changing **Random seed** during training has no effect on the model, although the field shows the new value. Press **Reset** after the training to use it.
- The rows of the vocabulary table can be selected only with a pointer. From the keyboard, use the latent space or the diagram.
- The page has a light theme only. On narrow screens, the network diagram and the tables scroll sideways.
