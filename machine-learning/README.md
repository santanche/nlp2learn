# Machine Learning Visual Simulators

Four interactive simulators that go from a single logistic regression to a
neural network that learns embeddings, and to how such a network learns. They run in the browser, with nothing to
install: change a weight, a bias or an input and see the effect on the charts.

Each one builds on the previous, so the suggested order is the one below.

## 1. From Logistic Regression to Neural Unit

**[▶ Open the simulator](https://santanche.github.io/nlp2learn/machine-learning/logistic-regression/simulation/)**
· [Documentation](https://github.com/santanche/nlp2learn/blob/main/machine-learning/logistic-regression/simulation/README.md)

Start with a linear regression and pass its result through the sigmoid function
to get a logistic regression, with one or two inputs. Then see how the
cross-entropy loss measures the error and how a gradient step corrects the weight
and the bias. The last tab shows that a neural unit performs this same
computation.

## 2. Composing Neural Units in a Network

**[▶ Open the simulator](https://santanche.github.io/nlp2learn/machine-learning/neural-network/essential/simulation/)**
· [Documentation](https://github.com/santanche/nlp2learn/blob/main/machine-learning/neural-network/essential/simulation/README.md)

Seeds germinate in warm soil, but not in cold or very hot soil. A single S-shaped
curve cannot describe this pattern, but two hidden units together can. Pick a
sample and follow its value step by step through the weights, the biases, the
softplus activations and the final sum.

## 3. Feedforward Networks and Embeddings Lab

**[▶ Open the simulator](https://santanche.github.io/nlp2learn/machine-learning/neural-network/feedforward/)**
· [Documentation](https://github.com/santanche/nlp2learn/blob/main/machine-learning/neural-network/feedforward/README.md)

Train a small network that represents each direction word (north, south,
northeast...) with only two numbers, its embedding. Choose what the network must
produce from them (the same word, a pair of symbols or a 3 × 3 image) and watch
the embeddings move as it learns.

## 4. From Computation Graphs to Backpropagation

**[▶ Open the simulator](https://santanche.github.io/nlp2learn/machine-learning/neural-network/learning/)**
· [Documentation](https://github.com/santanche/nlp2learn/blob/main/machine-learning/neural-network/learning/README.md)

See how a network finds out which weights to change, and by how much. Start with
small computation graphs, in five levels: compute the values forward and the
derivatives backward. Then apply the same procedure to a chain of neurons and to
a two-layer network, until every weight has its derivative and can be updated.
