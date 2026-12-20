# Logistic regression simulation

An interactive page that builds up logistic regression step by step: from a
linear regression, through the composition of a linear function with the
sigmoid, to the cross-entropy loss and gradient descent, and finally to the
neural unit that computes the same thing.

Everything lives in one file, [`index.html`](index.html): HTML, CSS and plain
JavaScript, with no build step and no libraries except
[MathJax 3](https://www.mathjax.org/) (loaded from a CDN) for the equations.
Open the file in a browser, or serve the folder with any static server.

## Contents

1. [Tabs](#1-tabs)
2. [Features shared by the tabs](#2-features-shared-by-the-tabs)
3. [Architecture](#3-architecture)
4. [Extending the page](#4-extending-the-page)
5. [Verification](#5-verification)
6. [Limitations](#6-limitations)

---

## 1. Tabs

The page has four tabs. All of them show **the same model**: the weights,
bias and sample set in one tab are still there in the others. The open tab is
kept in the URL hash, so a link can open a given tab directly.

| Tab | Hash | Purpose |
|---|---|---|
| 1 · From linear to logistic | `#linear` (default) | A linear regression next to the logistic regression built from it, for one and two inputs |
| 2 · Linear and activation | `#compose` | Logistic regression as two chained functions: x → z → ŷ |
| 3 · Loss and gradient | `#loss` | How the weight and the bias change ŷ, p(y\|x), the cross-entropy loss and its derivatives, and one gradient step on both |
| 4 · Neural unit | `#neuron` | The neuron diagram, with Σ and σ connected to the charts of what they compute |

### 1.1 Tab 1 · From linear to logistic

Four charts in a 2 × 2 grid, each with its equations written out with the
current numbers:

| Chart | Inputs → output | Form |
|---|---|---|
| a · Linear regression (one input) | x → z = w·x + b | 2D line |
| b · Logistic regression (one input) | x → ŷ = σ(w·x + b) | 2D sigmoid curve |
| c · Linear regression (two inputs) | (x₁, x₂) → z = w₁x₁ + w₂x₂ + b | 3D plane |
| d · Logistic regression (two inputs) | (x₁, x₂) → ŷ = σ(w₁x₁ + w₂x₂ + b) | 3D sigmoid surface |

The point of the tab is that a and b (and c and d) share the same decision
rule: z ≥ 0 ⟺ ŷ ≥ 0.5. The equations state it with the current values, for
example *ŷ ≥ 0.5 ⟺ z ≥ 0 ⟺ x ≥ 0*.

Controls: one-input panel (w, b, sample x, range of x, range of z, shading)
and two-input panel (w₁, w₂, b, sample x₁ and x₂, range of x₁ and x₂, reset view).

### 1.2 Tab 2 · Linear and activation

Logistic regression split into its two complementary functions, without the
neuron drawing:

| Chart | One input | Two inputs |
|---|---|---|
| a · linear function | x → z (2D line) | (x₁, x₂) → z (3D plane) |
| b · logistic function | z → ŷ = σ(z) (2D) | z → ŷ = σ(z) (2D, unchanged) |
| c · logistic regression = b after a | x → ŷ (2D) | (x₁, x₂) → ŷ (3D surface) |

Charts a and b sit side by side, with an arrow carrying the current z from a to
b. Chart c sits below, between them. Dashed connectors say that c has the
**same input** as a and the **same output** as b. The axes are synchronized:

* the vertical axis of a and the horizontal axis of b are the same z range
  (± *Range of z*);
* the horizontal axis of c is the horizontal axis of a (*Range of x*);
* the vertical axis of c is the vertical axis of b ([0, 1]).

**Pointer probe.** Hovering a 2D chart sets a probe value z, drawn in violet
in all three charts:

* one input: hovering a or c at x gives z = w·x + b; hovering b at z gives
  x = (z − b) / w. The probe appears as a point with guides in all three
  charts. **Clicking** moves the sample x to the probe;
* two inputs: hovering b at z draws the **level line** of that z on the 3D
  charts. On a it is the line where the plane has height z; on c it is the same
  line at height σ(z), with its shadow on the floor. Every (x₁, x₂) on the
  line gives that z. The 3D charts themselves are dragged to rotate, so they
  do not set the probe.

A note under the charts reads the probe out, for example
*Probe: z = −1.2 → ŷ = σ(z) = 0.231, reached at x = (z − b) / w = −1.2*.

The equations panel has three columns, one per chart. The column for c shows
the composition with numbers: ŷ = σ(1 · 1.5 + 0) = σ(1.5) = 0.818.

### 1.3 Tab 3 · Loss and gradient

This tab was the original simulation. One curve over x, then two pairs of
charts over the parameters, each with its equations and the current numbers:

1. **Logistic regression curve**: ŷ = σ(w·x + b) over x, with the sample
   and its projection on the ŷ axis.
2. **p(y|x) over w and over b** (two charts): the probability the model
   gives the true label, p(y|x) = ŷ^y (1 − ŷ)^(1 − y), with the current
   parameters and those after one gradient step.
3. **Cross-entropy loss over w and over b** (two charts): L_CE = −ln p(y|x),
   its tangent (the derivatives ∂L/∂w = (ŷ − y)·x and ∂L/∂b = (ŷ − y)·1),
   arrows for the directions in which the loss rises and falls, and the step
   w ← w − η·∂L/∂w, b ← b − η·∂L/∂b to the new point. The two charts share the
   vertical scale, so their slopes can be compared. A note explains the step.
   **Show the tangent and the loss increase / decrease arrows**, a checkbox in
   this section (on by default), shows or hides the tangent line and the red and
   green arrows in both charts, and the tangent plane and its arrows in the 3D
   loss surface. The slope values stay visible.

Each chart of a pair is a **slice**: it varies one parameter and keeps the
other at its current value (written on the axis title). A gradient step
changes w and b together, so the new point is not on the current curve of
either slice. The **dashed curve** is the same slice after the step, with the
other parameter updated, and the new point is on it. After **Take gradient
step** the dashed curve becomes the solid one.

**Show the 3D loss surface (w, b, L)**, a checkbox in section 3 (off by
default), adds L_CE(w, b) as a 3D surface next to the two loss charts:

* the two blue curves on the surface are the charts over w and over b: its cuts
  through the current point, each labelled with the parameter it fixes;
* thin **level lines** join the (w, b) with the same loss. With one sample they
  are parallel straight lines, w·x + b = constant;
* the gradient step is a dashed path on the surface from the current point to
  the new one. In the (w, b) plane it is perpendicular to the level lines;
* with the tangent and arrows option on, a translucent violet **tangent plane**
  touches the surface at the current point. The two lines on it are the tangents
  of the 2D charts. The red arrow follows the gradient (∂L/∂w, ∂L/∂b), where the
  loss rises fastest, and the green arrow points the opposite way. The 2D arrows
  show one parameter at a time; these combine both;
* the axes cover the same ranges of w and b as the 2D charts. The vertical
  scale is its own, because the corners of the surface are higher than the cuts;
* drag rotates it. Until it is dragged, the view is chosen so that the surface
  rises away from the viewer (it turns when y or the sign of x changes).
  **Reset view** or a double-click returns to that.

With x = 0 the w charts are flat and only the bias learns. The step never
overshoots here: the loss of a single sample only falls as z moves toward the
side of its label, however large η is.

Controls: w, b, x, range of x, learning rate η, true label y, range of w and b
(charts 2–3) with *Center on current w and b*, shading (chart 1), layout, the
3D loss surface, the tangent and loss increase / decrease arrows (chart 3), and
**Take gradient step**, which applies one step to both w and b.

*Layout* chooses between "each chart with its equations" (rows) and "charts
side by side, equations below". The choice is remembered in the browser
(`localStorage` key `lr-sim-layout`).

### 1.4 Tab 4 · Neural unit

The neuron drawn as in the course slides. Inputs xᵢ with weights wᵢ, the
bias b on a constant +1 input, a cell body holding Σ (linear function) and σ
(activation), and the arrows z → a → y. The current values are written on the
drawing. Dashed connectors link **Σ to the chart of the linear function** and
**σ to the chart of the activation function**:

| Inputs | Σ chart | σ chart |
|---|---|---|
| a · One input | z over x (2D line) | a = σ(z) over z (2D) |
| b · Two inputs | z over (x₁, x₂) (3D plane) | a = σ(z) over z (2D) |

The activation chart is always 2D with z on the horizontal axis: σ receives
only the number z, however many inputs the unit has. This is the same
principle as tab 2.

The equations panel shows Σ (z = Σ wᵢxᵢ + b) and σ (a = σ(z)) with numbers.

### 1.5 Suggested activities

Start each one from the default values (**Reset** in the tab).

1. **Move the boundary** (tab 1). Set b to −3: the one-input boundary moves to
   x = −b/w = 3. Now set w to 2: it moves to x = 1.5 and the sigmoid gets
   steeper. Then make w negative and check which side is predicted true.
2. **Find the boundary from z** (tab 2, two inputs). Hover chart b at z = 0 and
   look at the line drawn on a and c. Every (x₁, x₂) on it gives ŷ = 0.5.
3. **Compare two labels** (tab 3). With y = 1, one gradient step takes w from 1 to
   1.137 and b from 0 to 0.091. Reset, choose y = 0 and repeat: w falls to 0.387
   and b to −0.409. The step is larger because the model gave only 0.182 to the
   true label.
4. **Turn the input off** (tab 3). Set x to 0 and take a step: b goes from 0 to
   0.25, but w does not change, because ∂L/∂w = (ŷ − y)·x.
5. **Add an input** (tab 4). Switch between one and two inputs. The chart of Σ
   changes from a line to a plane, and the chart of σ stays the same.

---

## 2. Features shared by the tabs

### 2.1 Shared model

All tabs read one `state` object (§3.2). Moving w in tab 1 moves it in tabs 2,
3 and 4. The *Inputs* switch (one or two) is shared by tabs 2 and 4.

### 2.2 Decision regions ("Shade predicted true / false")

One checkbox, present in tabs 1–4 and shared by all of them:

* **2D charts**: the plot is split **along the vertical axis** at the
  threshold, z = 0 on linear charts and ŷ = 0.5 or a = 0.5 on logistic ones.
  The band above is cyan (predicted true, class 1); the band below is amber
  (predicted false, class 0). The threshold is a dashed line. Labels
  ("↑ ŷ ≥ 0.5 → true (1)", "↓ ŷ < 0.5 → false (0)") sit on that line, at the end
  where the curve is on the other side of it, so they stay clear of the curve.
  If the sample's own value label would collide with one of them, the region
  label moves aside. With shading off, only a faint threshold line remains.
* **3D charts**: the surface is colored by class (cyan above the threshold,
  amber below) instead of by height. The cut runs along the boundary line, so
  the colors meet exactly where z = 0. The floor shows the two regions of the
  (x₁, x₂) plane and the boundary line w₁x₁ + w₂x₂ + b = 0. With shading off,
  the surface is colored by height in one blue hue.

Cyan `#0891b2` and amber `#d97706` (dark mode `#22d3ee` and `#fbbf24`) were
chosen to stay distinct under protanopia, deuteranopia and tritanopia. In
simulation the OKLab ΔE stays ≥ 19 for the light pair and ≥ 22 for the dark
pair. They are also different from the red and green used for "loss up / down"
in tab 3.

### 2.3 3D charts

* **Drag** to rotate (horizontal = azimuth, vertical = elevation, clamped to
  0.05–1.35 rad). **Double-click** or **Reset view** restores the default view.
* The two 3D charts of a tab rotate together (one view per tab: `lin`, `cmp`,
  `neu`, and `loss` for the loss surface of tab 3).
* The sample is drawn on the surface with a drop line to the floor, and its
  (x₁, x₂) is projected onto both floor axes.
* For the plane, values beyond ± *Range of z* are cut off. A sample whose z is
  off the chart is drawn as a hollow point labelled "(off chart)".

### 2.4 Equations

Every chart has its equations rendered by MathJax (SVG output). The general
form is shown first, then the same formula with the current numbers. Bold marks
the result, and the predicted class is stated where relevant.

### 2.5 Other

* **Reset** buttons restore only the controls of their own tab (listed in
  each button's `data-reset`).
* **Dark mode** follows the system setting (`prefers-color-scheme`). The 3D
  colors are recomputed when it changes.
* **Accessibility**: tabs are a WAI-ARIA tablist (arrow keys move between
  tabs). Charts have `role="img"` and an `aria-label`. Colors never carry
  meaning alone: regions have text labels, and the legends name every mark.
* **Responsive**: grids collapse to one column below 900 px. The composite
  figures of tabs 2 and 4 scale with the page width.

---

## 3. Architecture

### 3.1 File layout

`index.html` has three parts:

1. **`<head>`**: MathJax configuration (TeX input, SVG output, no font
   cache, no automatic typesetting) and the `<style>` block. The CSS
   custom properties (`--curve`, `--point`, `--pos`, `--neg`, `--cell`, …)
   are the palette, overridden for dark mode in a media query.
2. **`<body>`**: the tab bar (`nav.tabs`) and one `div.tab-panel` per tab
   (`#panel-linear`, `#panel-compose`, `#panel-loss`, `#panel-neuron`).
   Each panel holds its controls, its chart `<svg>` elements and its
   equation containers. Every element that charts or equations write into
   has an `id`.
3. **`<script>`**: all the logic, in this order: state, math, number
   formatting, MathJax helper, 2D chart helpers, 3D engine, one renderer per
   tab, render loop, controls, rotation, probe, tabs, start-up.

### 3.2 State

```js
const DEFAULTS = {
  w: 1, b: 0, x: 1.5, xmin: -6, xmax: 6,             // one-input model
  eta: 0.5, y: 1, wspan: 5, follow: true, loss3d: false, lossArrows: true, // loss and gradient
  w1: 1, w2: -0.6, b2: 0.5, x1: 1.5, x2: 1, xspan: 5, // two-input model
  shade: true, zspan: 8, inputs: 1,                  // display
};
const state = { ...DEFAULTS };
```

| Key | Meaning | Used in tabs |
|---|---|---|
| `w`, `b`, `x` | one-input weight, bias, sample | 1, 2, 3, 4 |
| `xmin`, `xmax` | horizontal range of the one-input charts | 1, 2, 3, 4 |
| `eta`, `y` | learning rate, true label of the sample | 3 |
| `wspan`, `follow` | half-width of the w and b axes, center them on the current w and b | 3 |
| `loss3d` | show the 3D loss surface | 3 |
| `lossArrows` | show the tangent and the loss increase / decrease arrows in the loss charts | 3 |
| `w1`, `w2`, `b2`, `x1`, `x2` | two-input weights, bias, sample | 1, 2, 4 |
| `xspan` | the 3D charts cover x₁, x₂ ∈ [−xspan, xspan] | 1, 2, 4 |
| `zspan` | z axes cover [−zspan, zspan] | 1, 2, 4 |
| `shade` | decision-region shading | all |
| `inputs` | 1 or 2 inputs | 2, 4 |

The one-input and two-input models are independent. They have separate
biases, `b` and `b2`.

Transient values, not edited by controls:

| Variable | Meaning |
|---|---|
| `activeTab` | the tab being shown, `'linear'`, `'compose'`, `'loss'` or `'neuron'` |
| `wCenter`, `bCenter` | centers of the w and b axes in tab 3 (follow `w` and `b` when `follow` is on) |
| `probeZ` | z under the pointer in tab 2, `null` when the pointer is away |
| `views.lin`, `views.cmp`, `views.neu`, `views.loss` | `{az, el, auto}` rotation of the 3D charts of tabs 1, 2, 4 and 3. `auto` is true until the chart is dragged. |
| `theme` | palette colors as RGB, read from the CSS variables at each render (§3.6) |

### 3.3 Render loop

```text
control input / drag / hover
        │
        ▼
update() ── requestAnimationFrame ──► render()
                                        ├─ readTheme()
                                        ├─ body.no-shade toggled
                                        └─ renderLinear() | renderCompose() | renderLoss() | renderNeuron()
```

* `update()` asks for at most one frame, so a burst of slider events costs
  one render.
* `render()` draws **only the active tab**. `showTab()` calls `update()`, so a
  tab is redrawn when it is opened.
* Each renderer rebuilds its charts as SVG strings and assigns them with
  `innerHTML`. Building strings is simple and fast enough: the busiest view
  (two 3D charts) draws fewer than 1,000 polygons.
* `setTex(id, tex)` re-typesets an equation only when its TeX changed (cache
  `texCache`). After MathJax finishes loading, the cache is cleared and the
  page re-rendered. Before that, the raw TeX is shown as text.

### 3.4 Controls: declarative bindings

Controls are bound by `data-` attributes rather than one listener per element:

| Attribute | Effect |
|---|---|
| `data-key="k"` | input bound to `state.k`. Range, number, select and checkbox inputs are supported; `data-kind="text"` keeps a select's value as a string. Every input with the same key stays in sync across tabs (`syncInputs()`). |
| `data-sliders="w b x"` + `data-prefix` | placeholder replaced at start-up by a slider + number pair for each key, from the `SLIDERS` table (label, hint, range). Ids are `prefix-key-range` / `prefix-key-num`. |
| `data-reset="k1 k2 …"` | button that restores those keys from `DEFAULTS` |
| `data-inputs="1"` / `"2"` | buttons of the one/two-input switch (`aria-pressed` shows the choice) |
| `data-show-inputs="1"` / `"2"` | element shown only for that number of inputs (controls, buttons, legend hints) |
| `data-loss3d` | element of tab 3 shown only with the 3D loss surface |
| `data-loss-arrows` | legend entry of tab 3 shown only with the tangent and the loss increase / decrease arrows |
| `data-loss-plane` | element of tab 3 shown only when both the 3D loss surface and the tangent and arrows are on |
| `data-reset-view="lin"` | button that resets that 3D view |
| `data-rot="lin"` | SVG that rotates that 3D view when dragged |
| `data-probe="x"` / `"z"` | 2D chart in tab 2 whose horizontal axis is x or z, for the pointer probe |

The input handler applies the constraints. Ranges stay positive, `xmin < xmax`,
and samples are clamped to their axis. Sliders widen when a typed value falls
outside them, except the sample sliders, whose range is the axis range.
`syncInputs()` then writes `state` back to every bound input; it doesn't
overwrite the number field being typed in.

### 3.5 2D charts

All 2D charts use a 640 × 360 viewBox with margins `M = {l: 58, r: 22, t: 18, b: 46}`.

| Function | Role |
|---|---|
| `makePlot(xd, yd, xTitle, yTitle, id)` | scales `sx`, `sy`, grid, ticks (`ticks()` with "nice" steps), axes, titles, a clip path and arrow markers. Ids are prefixed with `id` and must be unique in the document. |
| `pathOf(f, d0, d1, sx, sy, n)` | polyline of a function |
| `linearChart(id, o)` | z = w·v + b: shading, line, sample, optional probe |
| `logisticChart(id, o)` | σ(w·v + b): shading, curve, sample, optional probe. With `w = 1, b = 0` it is the activation chart σ(z) over z. |
| `probSlice(id, o)`, `lossSlice(id, o)` | tab 3: p(y\|x) and the loss over one parameter, now and after the gradient step. The same functions draw the w and the b charts. |
| `regionsY(P, yd, thr, w, posLbl, negLbl, sampleY)` | the vertical-axis bands, threshold line and labels (§2.2). Returns `{bg, fg}` so the bands go under the curve and the labels above it. |
| `samplePoint(…)` | sample point with guides to both axes and value labels; hollow and "(off chart)" when outside |
| `probePoint(…)` | the violet probe point with its guides and coordinates |

Chart id prefixes in use: `la`, `lb` (tab 1), `ka`, `kb`, `kc` (tab 2), `c1`,
`c2w`, `c2b`, `c3w`, `c3b`, `c3s` (tab 3), `na`, `nb` (tab 4).

### 3.6 3D engine (`makeScene`, `surface3D`, `lossSurface`)

A small orthographic renderer in SVG, in a 640 × 480 viewBox. It draws
`kind: 'linear'` (the plane z = w₁x₁ + w₂x₂ + b) or `kind: 'logistic'`
(ŷ = σ(z)) over the square [−span, span]².

1. **Projection.** World coordinates are normalized to [−1, 1]² horizontally
   and ±0.75 vertically. The scene is rotated by the azimuth around the vertical
   axis and tilted by the elevation, giving the screen position and a depth.
2. **Floor.** The floor square, its grid, and (with shading) the two class
   regions and the boundary line. Axis ticks go along the two floor edges
   nearest the viewer. The vertical axis stands at the leftmost side corner.
3. **Surface.** A grid of cells, 14 × 14 for the plane and 26 × 26 for the
   sigmoid. Each cell is a polygon in the (x₁, x₂) plane, cut by straight
   lines with `clipHalf(poly, a, b, c)`, which keeps the part where
   a·x₁ + b·x₂ + c ≥ 0:
   * the plane is cut at z = ± zspan (both are straight lines in (x₁, x₂),
     because z is linear);
   * every cell is split along the decision boundary w₁x₁ + w₂x₂ + b = 0, so
     the class colors meet exactly. The new points that `clipHalf` creates on
     the cut are flagged, and these give the boundary segment drawn on the
     surface.
4. **Shading and order.** Each piece is lit from a fixed light direction
   (brightness 0.62–1.0 from its normal) and filled with its class color or
   height color. Pieces are sorted by depth and drawn back to front (painter's
   algorithm). Boundary segments are sorted with them, so the surface can hide
   them.
5. **Overlays.** The sample, its drop line, its floor projections and, in tab
   2, the probe **level line** (`o.level`). That line is where
   w₁x₁ + w₂x₂ + b = level, found with the same `clipHalf` trick, drawn at its
   height with a dashed shadow on the floor.

`makeScene({ad, cd, zd, view, …})` does steps 1 and 2 (except the class regions)
for any rectangle, and `cellLight()` computes the brightness of a cell. Both are
shared with `lossSurface(id, o)`, which draws L_CE(w, b) in tab 3. It uses the
same cells and depth sorting, a pale gray height color, level lines cut with
`clipHalf`, and the cuts, the gradient step and the optional tangent plane with its
arrows as overlays. The loss is convex, so the plane lies under the surface: it
is drawn translucent on top, cut to the ranges of the chart.

Colors of the polygons are computed in JavaScript (lighting multiplies RGB),
so `readTheme()` reads the CSS variables `--pos`, `--neg`, `--curve`, `--panel`
and `--muted` as RGB at every render. These variables must stay six-digit hex.

### 3.7 Composite figures (tabs 2 and 4)

Tabs 2 and 4 draw a single `<svg class="chart composite">` (1240 units wide,
height set per layout). `chartFrame(x, y, cw, h, vbH, title, inner, attrs)`
draws a titled frame and embeds the chart as a **nested `<svg>`** with its own
viewBox (`0 0 640 360` or `0 0 640 480`). The 2D and 3D builders are reused
unchanged inside the figure. Because everything shares one coordinate system,
the connectors, arrows and the neuron drawing can join the charts exactly. The
`attrs` argument adds `data-rot` or `data-probe` to the nested chart.

* **Tab 2** (`renderCompose`): frames a (left) and b (right), b vertically
  centered on a. Frame c is centered below them. The arrow a → b carries the
  current z, and dashed elbow connectors join a and b to the sides of c.
* **Tab 4** (`renderNeuron`): frames Σ (left) and σ (right) on top, and the
  neuron below. The neuron is drawn from a few coordinates: cell circle, Σ node,
  σ box, inputs, bias and output. Elbow connectors run from the Σ node and the σ
  box up to their charts.

The probe in tab 2 converts a pointer position into chart units with the
nested SVG's `getScreenCTM().inverse()` (`probeAt`). The result is exact
whatever the page scale, as long as the chart's viewBox and the margins `M`
are unchanged.

### 3.8 Math and formatting

* `sigmoid(z)` and `softplus(t) = ln(1 + eᵗ)` are written in numerically
  stable forms. The loss is `lossOf(z, y)` = softplus(−z) for y = 1 and
  softplus(z) for y = 0, which equals −[y ln σ(z) + (1 − y) ln(1 − σ(z))]
  without taking the log of 0.
* `gradientStep({w, b, x, y, eta})` returns both derivatives and the updated
  parameters. The charts and the **Take gradient step** button both use it.
* `fmt(v)` formats numbers for TeX: three decimals, scientific notation
  outside [10⁻³, 10⁵), ±∞. `p(v)` adds parentheses to negatives, `signed(v)`
  gives "+ v" / "− |v|", and `plain(v)` is the plain-text version for SVG
  labels.
* `rule1D(w, b)` writes the condition on x for z ≥ 0 (x ≥ −b/w, x ≤ −b/w,
  "for every x" or "for no x"). `cls(ŷ)` gives the predicted class.

---

## 4. Extending the page

* **A new control**: add an element with `data-key` (or a key to a
  `data-sliders` list), a default in `DEFAULTS`, and any constraint in the
  input handler. Add the key to the tab's `data-reset` list.
* **A new chart**: add an `<svg class="chart" viewBox="0 0 640 360">` with an
  `id`, build its content in the tab's renderer with `makePlot` and the helpers
  above, using a new, unique id prefix. Add a legend and an equation container
  next to it.
* **A new tab**: add a button to `nav.tabs` (`data-tab`, `aria-controls`), a
  `div.tab-panel`, a renderer, a branch in `render()` and the name in `TABS`.
* **A new 3D view**: add a key to `views` and use it in `data-rot` and
  `data-reset-view`.
* Keep the palette in the CSS variables and choose new colors that stay
  distinct for color-blind readers. The validator of the dataviz guidelines,
  or an OKLab ΔE check under simulated CVD, does this.

---

## 5. Verification

The page has no automated test suite. After each change it was checked like
this:

* **Screenshots** of every tab, in light and dark mode, with shading on and
  off, one and two inputs, and positive and negative weights, taken with
  headless Chromium (`--screenshot` with `--virtual-time-budget` so MathJax
  finishes). A tab is chosen with the URL hash. Other states are set in a
  temporary copy of the page with different `DEFAULTS` (for example
  `inputs: 2`) or a preset `probeZ`.
* **Numbers**: the values in the charts and equations agree across tabs (for
  the defaults, z = 1.5 → ŷ = 0.818 with one input, and z = 1.4 → ŷ = 0.802 with
  two inputs).
* **Gradient step**: for several (w, b, x, y, η), the w and b set by the button
  match a step with finite-difference derivatives of `lossOf`.
* **Events**: synthetic `PointerEvent`/`MouseEvent`s were dispatched on the
  nested charts of tab 2, at positions mapped from chart units with
  `getScreenCTM()`, and the resulting `state` was read back with
  `--dump-dom`. Hovering the middle of chart b gives z = 0, and clicking chart a
  at x = 3 sets the sample to x ≈ 3.

## 6. Limitations

* Drag-rotation and the probe were checked with synthetic events, not by hand
  on a touchscreen. `touch-action: none` is set on the rotatable charts, but
  inside the composite figures support for it on nested SVG elements varies by
  browser.
* The painter's algorithm sorts whole polygons. With extreme weights and
  views, a steep sigmoid surface can show small ordering artifacts. Overlays
  (sample, drop line, probe level line, cuts, step and tangent plane on the loss surface) are always drawn on top, even when the
  surface should hide them.
* On narrow screens the composite figures of tabs 2 and 4 scale down with the
  page, and their text gets small.
* MathJax comes from a CDN. Offline, the equations show as raw TeX while the
  charts keep working.
