# Infographic components

Infographics go where prose describes something with a shape: lifetimes, before and after, a ranking, prices, a fit matrix. Every one has a `figcaption` that says what it shows and its scope, and every chart is to scale. Colour marks state only (green good, amber partial, red bad, blue for neutral bars), and a badge always carries a word.

The CSS for all of them ships in `assets/page.css`. Build the HTML in the document's `extras.js` and place it with `inserts`.

## extras.js shape

```js
module.exports = ({ render, badge, esc }) => {
  const chart = `<figure class="graphic" aria-labelledby="x-cap">...<figcaption id="x-cap">...</figcaption></figure>`;
  return {
    title: "Short Page Name",                 // tab, gallery and top bar
    meta: "Research · 3 November 2026",       // top bar, right of the name
    parts: { "part-1-concepts": "one line for the hero card" },  // optional; default is the part's first sentence
    diagrams: { 1: spec, 3: spec },          // hand-laid replacements for mermaid block N
    jsonLabel: (message) => [message.method, "harness to daemon"],  // optional heading for JSON message groups
    inserts: [
      { before: "<p>Exact start of a paragraph", html: chart },
      { after: '<h2 id="17-comparison">17. Comparison</h2>', html: matrix },
    ],
    css: "",                                  // optional extra CSS
  };
};
```

An insert marker must match the built HTML exactly, apostrophes included (`&#39;`). The build stops with an error when a marker is missing.

## Components

**Badge.** `badge("good" | "medium" | "high", "Yes")` gives a pill in the state colour.

**Fit matrix.** Rows are options, columns are needs, and cells are badges. Use it for "how each provider or path fits". Keep it to about 6 columns.

```html
<figure class="graphic"><div class="table-wrap"><table class="matrix">
  <thead><tr><th scope="col">Provider</th><th scope="col">Need A</th>...</tr></thead>
  <tbody><tr><th scope="row">E2B</th><td>${badge("good", "Yes")}</td>...</tr></tbody>
</table></div><figcaption>...</figcaption></figure>
```

**Meter table** (`table.ladder` plus `.meter`). Use it for a ranked scale such as isolation strength: 5 blocks, filled up to the rank. Say in the caption that it is a rank, not a measurement.

```html
<td><span class="meter" role="img" aria-label="strength 3 of 5"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></span></td>
```

**Tier strip** (`ol.tiers`). Use it for stages a thing moves through, such as hot, warm, cold and reaped: 4 cards in a row, each with the same `dl` fields. It stacks on a phone.

**Timeline** (`.life`). Use it for how long several things live against shared events: one row per thing, bars positioned in percent, dashed event marks, axis labels on top. Mark it "illustrative, not to scale" unless it is.

**Compare columns** (`.replay`, with `.replay-col.bad` and `.good`). Use them for before and after, or for a failure and its fix: 2 or 3 columns of numbered steps, each with a muted state line and a verdict badge at the end.

**Bar chart** (`.bars`). Use it for a few real numbers on one scale, such as prices per tier. The width is `value / max * 100%`. Show the value with its unit and a muted note, and name the source and scope in the caption.

**Panels** are automatic: the list under a "Main decisions" or "Failure modes" heading sits in a panel, while the heading stays a normal section heading.

**Definition list** is automatic: consecutive `▸ **Term**: text` lines become a two-column term list.
