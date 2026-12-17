# Direction Embeddings Lab

A small neural network learns a two-dimensional embedding for direction words (north, south, northeast...). The lab shows how the learning task, the type of encoder, and the bias affect that embedding.

Open `index.html` directly in a current browser. The page uses only local HTML, CSS, and vanilla JavaScript; it needs no server, build step, network connection, or machine-learning library.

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

## Reading the page

- **Latent space** plots the embedding of each word. Click a point to select the word. Click an empty location to decode those coordinates with the current decoder, without changing the model; the result is updated as you train.
- **Vocabulary and examples** lists target, embedding, and prediction. **Show decoder weights** adds the weights of each word's target outputs. For images, `*` marks black pixels and `_` white ones.
- **Network inspector** shows the dimensions, the diagram, and the matrices.
  - In the diagram, connection width and opacity show each contribution (weight × input), with separate scales for the encoder and the decoder. Green is positive and orange is negative. Point at a connection to see its value.
  - In the matrices, each column shows the name of the weight and, below it, the input it multiplies. Each row is one neuron.
- **Selected example** compares the target with the prediction and shows the probabilities.
- **Selected word forward pass** lists every intermediate value: input, encoder sum (a), embedding (z), decoder sum, output, target, and loss.
- **Show side by side** arranges the panels in three columns on wide screens.

### Suggested activities

1. Train the autoencoder with the linear encoder and compare each point in the plot with its column of Wₑ. Then repeat with tanh + bias: the numbers no longer match, because the bias and tanh are applied.
2. Switch the bias between *Separate vector* and *First weight (w₀)*, and check that the predictions do not change.
3. Train the image translator and look at the decoder bias of p5, the center pixel, which is black in every image.

## Code

| File in `js/` | Responsibility |
|---|---|
| `vocabulary.js` | Words, training sets, and target symbols and images |
| `modes.js` | Tasks, encoder types, input and target encoding, output sizes and names |
| `neural-network.js` | Initialization, forward pass, losses, gradients, updates, and gradient check |
| `training.js` | Asynchronous training loop and performance measures |
| `visualizations.js` | Charts, network diagram, matrices, and tables |
| `main.js` | Controls and coordination of the page |

When the page opens, a central-difference check compares the calculated gradient of every weight and bias with a numerical approximation, for all tasks, encoders, and training sets. The maximum relative error appears as a tooltip on the last metric of the training controls.

`specification.md` contains the complete specification of the lab.
