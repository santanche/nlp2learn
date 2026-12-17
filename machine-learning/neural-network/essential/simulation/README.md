# Composing neural units in a network

An interactive page that follows one number through a very small neural
network: one input, two hidden softplus units and one output. It shows how two
units, each computing a simple curve, add up to a shape that neither can
produce alone. The page's own heading is *A Tiny Neural Network: Two Softplus
Paths*.

It continues the [logistic regression simulation](../../../logistic-regression/simulation/README.md),
which ends with a single neural unit, and comes before the
[feedforward lab](../../feedforward/README.md), where a network is trained.

Everything lives in one file, [`index.html`](index.html): HTML, CSS and plain
JavaScript, with no build step and no libraries except
[MathJax 3](https://www.mathjax.org/) (loaded from a CDN) for the equations.
Open the file in a browser, or serve the folder with any static server.

## Contents

1. [The network](#1-the-network)
2. [The page](#2-the-page)
3. [Architecture](#3-architecture)
4. [Extending the page](#4-extending-the-page)
5. [Verification](#5-verification)
6. [Limitations](#6-limitations)

---

## 1. The network

### 1.1 The problem

Seeds germinate poorly in cold soil, well in warm soil, and die when the soil
gets too hot. The input is the soil temperature T, from 5 to 40 °C, rescaled to
x = (T − 5) / 35, so x goes from 0 to 1. The output ŷ is the predicted
germination. A single S-shaped curve only rises or only falls, so it cannot
describe "only the middle works".

### 1.2 The computation

ŷ = v₁·softplus(w₁x + b₁) + v₂·softplus(w₂x + b₂) + b₃

| Part | Upper path | Lower path |
|---|---|---|
| Linear function of the hidden unit | z₁ = w₁x + b₁ | z₂ = w₂x + b₂ |
| Activation | a₁ = softplus(z₁) | a₂ = softplus(z₂) |
| Contribution to the output | v₁·a₁ | v₂·a₂ |

The output unit adds the two contributions and the bias b₃. It has no
activation function, so ŷ is not a probability and is not limited to [0, 1].

Each hidden unit has the same two parts as the unit of the logistic regression
simulation, a linear function followed by an activation. Only the activation
changes: softplus(z) = ln(1 + eᶻ), a smooth version of max(0, z), takes the place
of the sigmoid.

### 1.3 Why the sum makes a bump

The default parameters are set by hand, not learned:

| w₁ | b₁ | v₁ | w₂ | b₂ | v₂ | b₃ |
|---|---|---|---|---|---|---|
| 3.6 | −1.8 | 1.04 | 28 | −21 | −0.27 | −0.16 |

* The **upper path** has a positive v₁ and rises gently over the whole range.
* The **lower path** is close to zero until z₂ reaches 0, at
  x = −b₂/w₂ = 0.75 (31.25 °C). After that it falls quickly, because v₂ is
  negative and w₂ is large.
* Their **sum** rises with the upper path, peaks at ŷ ≈ 0.956 near x = 0.727
  (30.4 °C), and then falls. It is above 0.5 from about 21.3 °C to 35.9 °C.

---

## 2. The page

### 2.1 Controls

| Group | Controls |
|---|---|
| Upper path | w₁, b₁, v₁ |
| Lower path | w₂, b₂, v₂ |
| Output | b₃, and **Reset parameters**, which restores the seven default values and keeps the samples |
| Samples | *Count* (3 to 200), *Type*, *Noise* (0 to 0.5) and **New samples** |
| View | the network curve, each path's contribution, and the layout |

A change to a weight or bias is applied at once to the charts, the equations and
every ŷ already computed. The samples stay as they are.

*Layout* places the network below the plot or beside it. The choice is
remembered in the browser (`localStorage` key `nn-sim-layout`).

### 2.2 Samples

The samples are **synthetic**. Each one is a tray of seeds at a random
temperature (in steps of 0.5 °C), and its observed y comes from the network's own
curve at the moment the samples are generated:

* **Rate**: the value of the curve plus Gaussian noise with the chosen standard
  deviation, clamped to [0, 1];
* **Yes / No**: 1 with a probability equal to the curve (clamped to [0, 1]),
  otherwise 0. *Noise* does not apply and is disabled.

This is why the default curve fits the samples well. To see a curve that does
not fit, change the parameters and keep the samples. Pressing **New samples**
after that draws them from the changed curve, and they fit again.

Changing *Type* generates new samples at once. *Count* and *Noise* take effect
the next time samples are generated.

The table lists T, x, the observed y and the ŷ of the network. The ŷ column
fills in as each sample reaches the last step, or all at once with **Compute all
ŷ**.

### 2.3 Samples and the network curve

The scatter plot shows the samples over x, with the temperature under each tick.
Click a point, or a row of the table, to select a sample.

* **Show the network curve in the plot** draws ŷ = f(x).
* **Show each path's contribution** adds v₁·a₁ and v₂·a₂ as dashed curves. At
  every x, the green curve is their sum plus b₃. The chart grows taller to fit
  them, so the green curve keeps its vertical scale.

At the last step, the prediction appears on the curve and a dotted line shows its
distance from the observed y.

### 2.4 The network, step by step

Selecting a sample places its x in the input node. **Next** and **Back**, the
← and → keys, or the step buttons move through the computation:

| Step | What is computed | What appears in the diagram |
|---|---|---|
| Input | x = (T − 5) / 35 | x in the input node |
| a · upper: weight & bias | z₁ = w₁x + b₁ | the first segment is colored, and z₁ is marked on the horizontal axis of the softplus chart |
| b · upper: softplus | a₁ = softplus(z₁), then v₁·a₁ | z₁ is mapped to the curve and across to a₁, and v₁·a₁ travels to Σ |
| c · lower: weight & bias | z₂ = w₂x + b₂ | the same as a, on the lower path |
| d · lower: softplus | a₂ = softplus(z₂), then v₂·a₂ | the same as b, on the lower path |
| e · sum | ŷ = v₁a₁ + v₂a₂ + b₃, and y − ŷ | ŷ in the output node, with the observed y below it |

The two paths are shown one after the other only to make them easy to follow.
Neither depends on the other.

Below the diagram are the general equation and the equation of the current step
with its numbers. In each softplus chart, the violet **band** marks the z values
that the path can reach for x between 0 and 1. Only that part of the curve shapes
the output: the upper path uses a narrow, gently bent part (z₁ from −1.8 to 1.8),
and the lower path a wide one (z₂ from −21 to 7) that looks like a corner.

### 2.5 Suggested activities

1. Select a sample and step through it. Before the last step, estimate ŷ from the
   two values arriving at Σ and from b₃.
2. Show each path's contribution, then set v₂ to 0. The lower path disappears and
   the curve only rises, reaching 1.871 at x = 1. Press **Reset parameters** to
   bring the bump back.
3. Change b₂ to −14. The lower path now starts at x = 14/28 = 0.5 and the
   peak drops to about 0.413. With b₂ = −24 it starts later, at x ≈ 0.857, and the
   peak rises to about 1.25. Discuss what a germination above 1 means, and what the
   output unit would need to prevent it.
4. Switch the samples to *Yes / No*. The observed values are now only 0 or 1:
   discuss what the curve means for them.

### 2.6 Other

* **Dark mode** follows the system setting (`prefers-color-scheme`).
* **Accessibility**: table rows can be reached with Tab and selected with Enter or
  the space bar, and the charts have `role="img"` and an `aria-label`. The arrow
  keys change the step unless a field is being edited.
* **Responsive**: below 900 px the table, the plot and the network are stacked in
  one column.

---

## 3. Architecture

### 3.1 File layout

`index.html` has three parts:

1. **`<head>`**: MathJax configuration (TeX input, SVG output, no automatic
   typesetting) and the `<style>` block. The CSS custom properties are the
   palette, overridden for dark mode: `--upper` (blue), `--lower` (orange) and
   `--out` (green) identify the two paths and the output everywhere.
2. **`<body>`**: the controls and `#board`, a grid with the panels `#p-table`,
   `#p-scatter` and `#p-net`.
3. **`<script>`**: all the logic, in this order: state, math, number formatting,
   equations, SVG helpers, table, scatter plot, network diagram, step
   explanation, render and interaction.

### 3.2 State

```js
const PARAMS = { w1: 3.6, b1: -1.8, v1: 1.04, w2: 28, b2: -21, v2: -0.27, b3: -0.16 };
const P = { ...PARAMS };
const state = { n: 20, mode: 'rate', noise: 0.08, showCurve: true, showPaths: false, sel: -1, step: 0 };
let samples = [];   // { T, x, y, done }
```

| Name | Meaning |
|---|---|
| `PARAMS`, `P` | default and current weights and biases |
| `state.n`, `state.mode`, `state.noise` | how samples are generated (`'rate'` or `'binary'`) |
| `state.showCurve`, `state.showPaths` | curves drawn in the scatter plot |
| `state.sel` | index of the selected sample, −1 when there is none |
| `state.step` | current step, 0 (input) to 5 (sum) |
| `samples[i].done` | whether the ŷ of the sample is shown in the table |

### 3.3 Rendering

```text
weight or bias / sample selected / step changed
        │
        ▼
     render()
        ├─ renderTable()
        ├─ renderScatter()
        ├─ renderNet()
        └─ renderSteps()
```

Each renderer rebuilds its part of the page from `P`, `state` and `samples` as an
HTML or SVG string. The two curve checkboxes call only `renderScatter()`, and the
layout only `renderNet()`. `select(i)` chooses a sample and returns to step 0, and
`goStep(k)` changes the step.

### 3.4 Main functions

| Function | Role |
|---|---|
| `softplus(t)` | ln(1 + eᵗ) in a numerically stable form |
| `forward(x)` | every value of the computation: `z1`, `a1`, `o1`, `z2`, `a2`, `o2`, `yhat`, where `o1` and `o2` are v₁·a₁ and v₂·a₂ |
| `f(x)` | only ŷ |
| `generate()` | creates the samples, sorts them by x and clears the selection |
| `miniChart(box, w, b, z, stage, color, sub)` | softplus chart inside a hidden unit. `stage` is 0 (curve only), 1 (z marked) or 2 (z mapped to a) |
| `badge(x, y, text, color, opts)` | box with a number on a connection; `filled` is used for the values that travel to Σ |
| `setTex(id, tex)` | typesets an equation only when its TeX changed. Until MathJax loads, the raw TeX is shown |
| `fmt`, `p`, `signed` / `plain`, `plainSigned` | number formatting for TeX / for the text in the charts |

The positions of the nodes are in the `NET` object, in units of the diagram's
1000 × 540 viewBox.

---

## 4. Extending the page

* **Another problem**: change `PARAMS`, the conversion between T and x (`T_MIN`,
  `T_SPAN`) and the texts. The formula x = (T − 5) / 35 is also written out in the
  note under the table and in step 0 of `renderSteps()`.
* **Another activation function**: replace `softplus()`, then the names and
  equations that mention it. The vertical axis of `miniChart` starts at 0 and takes
  its maximum from the right end of the curve, so it must be adapted to functions
  that decrease or have negative values.
* **A third hidden unit**: add its parameters to `PARAMS`, inputs with `data-key`
  to the controls, its values to `forward()`, a box to `NET`, its drawing to
  `renderNet()`, and its steps to `STEPS` and `renderSteps()`. The number of the
  last step, 5, is written in `goStep()`, `renderSteps()`, `renderNet()` and
  `renderScatter()`.

---

## 5. Verification

The page has no automated test suite. After a change to the math, compare it with
these values for the default parameters (`forward(x)` can be called in the
browser's console):

| x | T (°C) | z₁ | a₁ | z₂ | a₂ | ŷ |
|---|---|---|---|---|---|---|
| 0 | 5 | −1.8 | 0.1530 | −21 | 0.0000 | −0.0009 |
| 0.25 | 13.75 | −0.9 | 0.3412 | −14 | 0.0000 | 0.1948 |
| 0.5 | 22.5 | 0 | 0.6931 | −7 | 0.0009 | 0.5606 |
| 0.75 | 31.25 | 0.9 | 1.2412 | 0 | 0.6931 | 0.9437 |
| 1 | 40 | 1.8 | 1.9530 | 7 | 7.0009 | −0.0191 |

Check the display in light and dark mode, in both layouts, with and without the
path curves, and at each of the six steps.

## 6. Limitations

* **The network does not learn.** There is no loss function or training: the
  parameters are the ones typed in the controls. Training is covered by the
  [logistic regression simulation](../../../logistic-regression/simulation/README.md)
  (one gradient step at a time) and by the
  [feedforward lab](../../feedforward/README.md).
* The samples come from the network itself (§2.2), so a good fit is not evidence
  that the network models real seeds.
* Samples are random and have no seed. Reloading the page or pressing **New
  samples** gives different ones.
* With some parameters ŷ leaves [0, 1], although germination cannot.
* The points of the scatter plot can be selected only with a pointer. From the
  keyboard, use the table.
* MathJax comes from a CDN. Offline, the equations show as raw TeX while the
  charts keep working.
