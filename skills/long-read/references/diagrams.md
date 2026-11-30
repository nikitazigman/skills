# Hand-laid diagrams

Mermaid flowcharts lay themselves out, in their own font and pastel boxes. In long-read pages every block, state or architecture diagram is placed by hand with `scripts/diagrams.js` instead. Sequence diagrams stay Mermaid: they read well as they are.

The markdown keeps its ```` ```mermaid ```` blocks, so the `.md` still renders in VS Code and on GitHub. The page replaces a block that contains a `%% id: name` comment with `extras.diagrams[name]`. Mermaid ignores the comment, so the markdown still renders. Always tag blocks this way: matching by block number (`extras.diagrams[N]`, 1-based) still works but breaks as soon as a block is added above. A diagram that exists only on the page is rendered with `render(spec)` and placed through `extras.inserts`.

## Spec

```js
{
  label: "What the diagram shows, for screen readers",
  nodes: {
    worker: { x: 40, y: 72, w: 220, kind: "ctrl", lines: ["Harness worker", "agent loop · tool router"] },
    vault:  { x: 40, y: 190, w: 220, kind: "store", lines: ["Vault"] },
  },
  edges: [
    { from: "worker", to: "daemon", fromSide: "r", toSide: "l", label: "exec · files" },
  ],
  zones: [{ title: "Control plane · trusted", nodes: ["worker", "vault"], kind: "trusted" }],
  align(nodes) { /* optional: move nodes after their heights are known */ },
  extra(nodes) { return "<text ...>"; },   // optional raw SVG on top
  width: 1000, height: 400,               // optional; default fits nodes, edges and labels
}
```

**Nodes.** `x`, `y` are the top-left corner. `w` is a minimum: the width grows to fit the text. Height comes from the number of lines. `lines[0]` is the bold title, the rest are muted sub-lines. Keep each line under about 40 characters.

| kind | Meaning | Shape and colour |
|---|---|---|
| `ctrl` | trusted control plane, our services | blue box |
| `exec` | untrusted execution, sandbox, agent code | red box |
| `store` | storage, logs, files, vaults | amber cylinder |
| `ok` | allowed path, gateway, check | green box |
| `actor` | outside systems, users, the internet | grey pill |

**Edges.**

- `fromSide` / `toSide`: `r`, `l`, `t`, `b`, optionally with an offset along the side: `"l:-24"`.
- Routing is automatic: straight when the ends line up, otherwise one elbow at `mid` (x for left-right, y for top-bottom). For anything else give `via: [[x, y], ...]`.
- `label`: a string, or an array for two lines. It sits on the longest segment; `labelSeg: "first" | "last"`, `labelX`, `labelY` and `labelYOffset` move it.
- Styles: `dashed`, `plain` (no arrow), `both` (arrows both ends), `blocked` (red dashed with a cross at the end, red label).

**Zones.** An outlined box around nodes with a small title in the top-left. `kind`: `trusted` (blue), `untrusted` (red dashed), `record` (green), `plain` (grey). `pad`, `x`, `y`, `right` and `bottom` override the fitted box.

## Layout habits that worked

- Columns at about x = 40, 420 and 820, with node widths of 220 to 260. Leave at least 140px between boxes that have a labelled edge between them, or the label covers the boxes.
- One flow direction per diagram: left to right for pipelines, top to bottom for stacks.
- Route long edges around the content, below or to the right, with `via`, rather than across boxes. End them on a free side of the target.
- Give a bus of edges a shared `mid`, and put labels on the target side (`labelSeg: "last"`) or move them into the target's sub-line.
- Comparing several systems: write one base function that returns a spec, and vary only the text and the few edges that differ.
- Keep diagrams under about 12 nodes. Split anything bigger.

## Check

Build, then screenshot the figures and look at every one:

```bash
node <this-skill>/scripts/shots.js page/preview.html --out page/shots --figures 1,2,3
node <this-skill>/scripts/shots.js page/preview.html --out page/shots --figures 1 --scheme dark
```

Look for labels on top of boxes, arrows crossing boxes, cut-off routes and lines that pass behind labels. Two or three rounds per diagram is normal. Delete the shots folder afterwards.
