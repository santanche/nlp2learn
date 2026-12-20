# From computation graphs to backpropagation

An interactive page that introduces backpropagation in two stages. The first
uses small computation graphs to show how derivatives measure the contribution
of each part of an expression to its result. The second applies the same
procedure to a neural network.

It follows the class slides *Neural Networks for NLP: Learning*, and uses the
[logistic regression simulation](../../logistic-regression/simulation/README.md)
(loss and gradient step) and the
[composition of neural units](../essential/simulation/README.md) as background.
The [feedforward lab](../feedforward/README.md) trains a network with the
algorithm explained here.

Everything lives in one file, [`index.html`](index.html): HTML, CSS and plain
JavaScript, with no build step and no libraries except
[MathJax 3](https://www.mathjax.org/) (loaded from a CDN) for the equations.
Open the file in a browser, or serve the folder with any static server.

## Contents

1. [Tabs](#1-tabs)
2. [Suggested activities](#2-suggested-activities)
3. [Architecture](#3-architecture)
4. [Extending the page](#4-extending-the-page)
5. [Verification](#5-verification)
6. [Limitations](#6-limitations)

---

## 1. Tabs

| Tab | Hash | Purpose |
|---|---|---|
| 1 · Computation graphs | `#graph-1` to `#graph-5` | Forward and backward pass in an expression, in five levels |
| 2a · One neuron per layer | `#chain` | How a nudge to one weight reaches the loss, link by link |
| 2b · A neural network | `#network` | Backpropagation and training in a two-layer network |

The hash in the URL opens a tab, or a level of the first tab, directly.

Colors have the same meaning everywhere: **blue** for the values of the forward
pass, **red** for the derivatives of the backward pass, **violet** for a small
change and its effects. In tab 2b, and in the gradient bars of tab 2a, cyan is
positive and amber is negative.

### 1.1 Stage 1 · Computation graphs

| Level | Function | Starting values | What is new |
|---|---|---|---|
| 1 · A chain | f(x) = −x² | x = 2 | The two passes and the chain rule (slides) |
| 2 · A longer chain | f(x) = −(2x + 1)² | x = 1 | One more factor: f(x) = u(v(w(x))) |
| 3 · Several inputs | L(a, b, c) = c(a + 2b) | a = 3, b = 1, c = −2 | One backward pass gives all the derivatives (slides, from Jurafsky and Martin) |
| 4 · A shared input | L(a, b) = (a + b)(b + 1) | a = 2, b = 1 | An input with two paths: their derivatives are added |
| 5 · A neural unit | C = (σ(w·x + b) − y)² | w = 1, x = 1.5, b = −1, y = 1 | The expression is now a neuron and its error |

**Next** and **Back**, the ← and → keys, or the step buttons move through the
computation. In the backward pass each node takes two steps, as in the slides:
first the *local derivative*, written on the connection, and then the *chain
rule*, which writes the derivative of the output below the node.

**Let me compute first** turns the page into an exercise. Each new number appears
as "?" until the student types it, and **Check** accepts an error of 1% (or 0.006
for small numbers). **Show** gives the answer. The symbolic derivatives and the
charts stay hidden until the backward pass ends.

**The dials** show sensitivity, in the style of the 3Blue1Brown animation
[*nudge this weight*](https://www.3blue1brown.com/lessons/backpropagation). Click
a node, or press **Wiggle**, and its value swings by ±Δ while the nodes that
depend on it follow. All the dials of a graph have **the same scale**, so the
derivative can be seen: it is how far the dot of the output moves, divided by how
far the dot of the wiggled node moves. A negative derivative moves them in
opposite directions. The violet bar marks the whole swing, also when nothing is
moving. The scale adapts to Δ and to the values, but not to the chosen node, so
two nodes can be compared.

**What the derivatives tell us** gives a meaning to the numbers, for the inputs
and for the nodes inside the graph:

* *Sensitivity* compares the size of the derivatives. The selected row is ×1.
  Below the table, a sentence compares the strongest and the weakest input, like
  the "32 times more sensitive" of the video. With a single input (levels 1 and 2)
  it compares nodes of the chain.
* The predicted change, derivative × Δ, appears next to the change that really
  happens.
* The charts show a node as a function of the one that changes, with its tangent,
  and the derivative at every point. They follow the wiggle. In level 1, choose
  *v* and then *u* on the vertical axis to obtain the four charts of the slides.

*Layout* places this panel below the graph or beside it, and is remembered in the
browser (`localStorage` key `cg-sim-layout`). Below 1000 px of width the panels
are always stacked.

**The target y in level 5** takes part in the forward pass, and its value appears
in ∂C/∂a = 2(a − y). The backward pass does not continue to it. The derivative
∂C/∂y = −2(a − y) exists, but nothing would use it: y is the given answer, and no
other node comes before it. The input x is also given, but ∂C/∂x is shown because
in a network x is the output of the previous layer, which needs that derivative to
continue the backward pass.

### 1.2 Stage 2a · One neuron per layer

One or two layers with a single neuron each, in the notation of the slides:
z⁽ˡ⁾ = w⁽ˡ⁾a⁽ˡ⁻¹⁾ + b⁽ˡ⁾, a⁽ˡ⁾ = σ(z⁽ˡ⁾) and C₀ = (a − y)², with the layer
number in square brackets on the page.

* **How a nudge reaches the loss**: the diagram marks the path from the nudged
  parameter to C₀. The number lines show each value before and after the nudge.
* **The chain rule along the path**: each link as a question ("How much does a
  nudge to w change z?"), its local derivative, and the ratio measured with the
  current Δ. The last row has the product.
* **The gradient**: one bar for each weight and bias, and a gradient step
  θ ← θ − η·∂C₀/∂θ on all of them together.

### 1.3 Stage 2b · A neural network

Two inputs, three hidden units and one sigmoid output: 13 weights and biases. The
hidden activation can be σ, tanh or ReLU. The examples are the four rows of XOR,
OR or AND.

* **Training examples** lists the **loss** of each example and the **cost**, their
  average.
* **The diagram** follows the selected example in 13 steps: six forward (input,
  z⁽¹⁾, a⁽¹⁾, z⁽²⁾, a⁽²⁾, loss), six backward (the derivatives of the loss with
  respect to a, z and the weights of layer 2, then of layer 1) and the update.
  Each connection shows its weight, then its derivative once the backward pass
  reaches that layer, and the new weight in the last step.
* **One weight, all the way back** writes the complete chain rule for one weight
  or bias. Choose it in the list or click a connection.
* **Update with this example** uses the derivatives on the screen. **Update with
  all** uses their average over the four examples, and **Train** repeats that 500
  times. *Restart training* returns to the initial weights, and *New weights*
  draws others.

---

## 2. Suggested activities

1. **Tasks of the slides.** Open level 3 (`#graph-3`), turn on *Let me compute
   first* and complete both passes for a = 3, b = 1, c = −2. The derivatives are
   −2, −4 and 5.
2. In level 3, set c to 0. The derivatives with respect to a and b become 0:
   discuss why neither input affects L at this point.
3. Still in level 3, with the initial values, predict which input moves the dial of
   L the farthest. Then wiggle a, b and c, one at a time: the swings are
   proportional to 2, 4 and 5.
4. In level 2, wiggle x and follow the dots from left to right. Each one moves as
   far as the previous one times the local derivative: 2, then 6, then 1.
5. In level 4, explain why ∂L/∂b = 5 is the sum of 2 and 3.
6. In level 1, take Δ = 1 and then Δ = 0.1. The predicted changes are −4 and −0.4,
   and the real ones −5 and −0.41. Use the tangent to explain the difference.
7. In tab 2a with one layer, set w and b to 5. The link from z to a becomes almost
   0 and so does the gradient, although a can still be far from the target (set
   y = 0). This is *saturation*.
8. In tab 2b, select example 1, whose inputs are both 0, and go to the last
   backward step. Explain why all the weights of layer 1 have derivative 0, and
   why the biases do not.
9. In tab 2b, go to the *update* step and compare the effect on the loss of the
   example with the effect on the cost. Then try a larger η.
10. Choose ReLU, press *New weights* twice and train. The cost stops at 0.25: two
   of the three hidden units have z < 0 in every example, so they output 0 and
   pass no derivative back. The one that is left cannot represent XOR.

---

## 3. Architecture

### 3.1 The differentiation engine

All the tabs use the same few functions. A graph is a list of nodes with the
parents first. An operation has its function `f` and its local derivatives `d`:

```js
{ id: 'v', label: 'v', parents: ['x'], f: x => x * x, d: x => [2 * x] }
```

| Function | Role |
|---|---|
| `makeGraph(nodes, out)` | adds an index by id and the children of each node |
| `forwardPass(G, inputs)` | the value of every node |
| `backwardPass(G, val, out)` | `local`, the derivatives on the connections, and `grad`, the derivative of the output with respect to each node |
| `run(G, inputs, out, fix)` | both passes. `fix` holds some nodes at given values, which is how a node inside the graph is wiggled |
| `pathsFrom(G, id)` | the paths from a node to the output, used to write the chain rule |

The steps on the screen do not change what is computed: both passes always run,
and the current step decides which numbers are visible.

### 3.2 Script

`index.html` has the styles, the three tab panels and one script, in this order:
engine, number formatting, labels, equations, SVG helpers, stage 1, stage 2a,
stage 2b, verification and tabs.

| Name | Meaning |
|---|---|
| `LEVELS`, `g`, `gInputs` | the levels of stage 1, its state, and the input values of each level |
| `CHAINS`, `c`, `cv` | the graphs with one and two layers, the state of tab 2a and its values |
| `NETS`, `n`, `theta` | the network for each hidden activation, the state of tab 2b and its weights |
| `NSTEPS`, `netStep()` | the 13 steps of tab 2b and their equations |
| `renderGraph()`, `renderChain()`, `renderNetwork()` | redraw one tab from its state |

In stage 1, `renderGraph()` leaves in `g.move` a function that moves the dots, the
numbers and the chart for a given change, without redrawing the page. The
animation calls only this function. `dialScale()` chooses the common scale.

Labels are written once, in TeX (`a_1^{[1]}`). `svgLab()` and `htmlLab()` convert
them for the diagrams and tables.

## 4. Extending the page

* **Another level**: add an object to `LEVELS` with the graph, the inputs
  (`[value, minimum, maximum]`), the position of each node in `pos` and the size
  `W` × `H` of the drawing. `addOp`, `mulOp`, `sqOp` and `negOp` create common
  operations. `dial` is half the length of the dials, and `dom` in a node is its
  range in the charts. `at` moves the label of a connection that would cover something.
  The steps, the equations, the exercise and the charts come from the graph.
* **Another activation function**: add it to `ACT` and to the `n-act` list, and
  its derivative to the note of step `dz1` in `netStep()`.
* **Another task**: add the four targets to `TASKS` and an option to `n-task`.

## 5. Verification

`gradientCheck()`, called in the browser's console, compares the derivatives of
the five levels, the two chains and the three networks with numerical ones, at
the current values. The errors should be below 10⁻⁶ (with ReLU, except when some
z is exactly 0).

Reference values with the initial settings:

| Where | Values |
|---|---|
| Level 1 | u = −4, du/dx = −4 |
| Level 3 | L = −10, ∂L/∂a = −2, ∂L/∂b = −4, ∂L/∂c = 5 |
| Level 4 | L = 6, ∂L/∂a = 2, ∂L/∂b = 5 |
| Tab 2a, one layer | C₀ = 0.1611, ∂C₀/∂w = ∂C₀/∂b = −0.193 |
| Tab 2b, example 2 | a⁽²⁾ = 0.372, C₀ = 0.3946; cost 0.2730, and 0.0098 after 500 updates |

## 6. Limitations

* The loss is the squared error, as in the slides. The logistic regression
  simulation uses cross-entropy, which has a different derivative.
* The four examples are the whole problem, so there is no test set and the cost
  says nothing about generalization.
* Some initial weights do not learn the task with ReLU (activity 10).
* On narrow screens the diagrams scroll sideways.
* MathJax comes from a CDN. Offline, the equations show as raw TeX while the rest
  of the page keeps working.
