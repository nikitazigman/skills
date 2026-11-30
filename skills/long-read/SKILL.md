---
name: long-read
description: Write and render long documents someone reads later (handbooks, research reports, design projections, deep dives, surveys) as a markdown source plus one polished HTML page with a folding contents sidebar, hand-laid diagrams, infographics and light and dark mode. Use when the user asks for a handbook, a long report, a research write-up "to read later", a "projection", "stuff to read", a "long read", "make it a nice page", "turn this doc into an artifact", or when finished research needs a readable home. Not for chat answers, tickets, PR text or short notes.
---

# Long read

A long read is a document someone sits down with: a handbook, a research report, a design projection. It has two forms:

1. **The markdown** is the source and works on its own in an editor, the VS Code preview and on GitHub.
2. **The page** is one HTML file built from it, published as a private artifact only after the user says yes.

## Skills to load with this one

- `human-readable` for every sentence.
- `doc-structure` for the shape: concepts with no vendor names first, then concrete technologies, then how others solve it with a comparison, then what it means for us, then appendices. Every chapter starts with its point, defines terms on `▸` lines and ends a branch set with its comparison.
- `diagram-style` for the Mermaid blocks in the markdown.

## Where files go

Everything for one document lives in one folder, `<doc-folder>/`. Use the project's place for work files if it has one.

```text
doc/part0-intro.md ... partN.md   source, one file per part (easier to edit)
<doc-name>.md                     the joined document: cat doc/*.md in order
research/                         raw research reports with sources
page/extras.js                    page-only graphics and hand-laid diagram specs
page/<page-name>.html             artifact content (no doctype)
page/preview.html                 the same page for a local browser
```

## Markdown conventions the build understands

1. **Hero:** `# Title`, then a line `**one-line subtitle**`, then `*italic line with date and sources*`, then `---`.
2. **Parts:** `# Part 1. Concepts`. Each part's first sentence becomes the text on its hero card, unless `extras.parts` overrides it.
3. **Numbering, one scheme for the whole document:** chapters `## 7. Title` numbered across parts, sections `### 7.1 Title`, subsections `#### 7.1.1 Title`. Appendices use `## A. Title`. Links use GitHub anchors: `[section 7.2](#72-who-can-see-a-session)`.
4. **Definitions:** `▸ **Term**: text.` Consecutive lines become a term list.
5. **Decisions and failure modes:** a `### N.M Main decisions` or `### N.M Failure modes` heading followed by one list. The list gets a panel.
6. **Lead-in labels:** a paragraph that is only `**Label.**`, followed by a list or a table.
7. **Code fences need a language:**
   - `json` with one message per line becomes a group of pretty-printed blocks;
   - `python` gets light syntax colours;
   - `text` with `path  description` lines renders as a two-tone folder layout;
   - `mermaid` becomes a diagram.
8. **Mermaid:** keep sequence diagrams as Mermaid. Every flowchart or state diagram gets a hand-laid spec on the page ([references/diagrams.md](references/diagrams.md)).

## Build

```bash
cd <doc-folder>
cat doc/part*.md > <doc-name>.md
node <this-skill>/scripts/build.js <doc-name>.md --out page --extras page/extras.js --name <page-name>
open page/preview.html
```

- `--extras` is optional. Without it, every diagram stays Mermaid and there are no extra graphics.
- The build renders Mermaid blocks to `page/svg/` in both themes, and caches them until the block changes. It needs the Mermaid CLI that `diagram-style` installs.
- It prints the number of diagrams, the page size and the number of broken internal links. Broken links must be zero.
- `<this-skill>` is the folder this SKILL.md is in. `diagram-style` must sit next to it, as it does in this plugin.
- Open pages with `open`. To have the user read the markdown, give them the path.

## The page style (fixed; do not redesign per document)

The style favours clarity over personality.

- **Tokens:** the page palette in `assets/page.css`, with a dark value for every token. One system font, monospace only for code, ids and paths. Colour only for state: green good, amber partial, red bad, blue for the trusted side and links.
- **Layout:**
  - one reading column, up to 880px, centred in the space left of the contents panel;
  - text, tables, diagrams, charts and code share the same edges;
  - paragraphs and list items are justified with automatic hyphenation;
  - tables, captions and code stay left-aligned.
- **Contents panel:** pinned to the right edge of the window. Parts and chapters always show. Each chapter's sections and subsections fold, one chapter open at a time, and the chapter being read opens on its own as you scroll. Under 1000px it becomes a folded "Contents" menu above the text.
- **Tables:** a tinted header band with bold text and a firmer line under it, light column dividers, a bold first column. Wide tables scroll inside their own box.
- **Code:** a label bar naming the language, light syntax colours, and no wrapping except JSON message groups.
- **Avoid:** eyebrow labels over headings, coloured side borders on cards, cards inside cards, gradients, glow, emoji, and decoration presented as polish.

## Graphics

Go through the text once more after the first build, and look for concepts that are still prose but have a shape. Typical cases:

- how long several things live;
- a failure next to its fix;
- a ranking;
- real prices or measurements;
- how options fit a set of needs;
- what can and cannot reach what.

Add a graphic only where it explains more than the sentence next to it. The ready-made components are listed in [references/components.md](references/components.md), and diagram specs in [references/diagrams.md](references/diagrams.md). Every graphic gets a caption that states its scope, and charts are to scale.

## Check before showing

1. **Build:** zero broken anchors.
2. **Screenshots:** take them of every new or changed diagram and graphic, at 1280px light and 390px dark, and look at each one.

   ```bash
   node <this-skill>/scripts/shots.js page/preview.html --out page/shots --figures 1,2 --anchors 31-three-kinds-of-files
   node <this-skill>/scripts/shots.js page/preview.html --out page/shots --width 390 --scheme dark --anchors 52-the-replay-problem
   ```

3. **Look for:** labels over boxes, columns that do not line up, headings that read as part of the section above, text clipped in narrow cards, horizontal page scroll on the phone. The script reports overflow.
4. **Clean up:** delete `page/shots/` when done.

## Publishing

Publishing is a third-party change. Ask "Shall I publish it as a private artifact?" and publish only after a yes. Then:

1. Publish `page/<page-name>.html` with the Artifact tool, icon `book`, and a one-sentence description.
2. To update, republish the same file path, which keeps the URL. Ask again before each republish.
3. Save the link next to the document, for example in its README or the project's notes.

## Gotchas

- A semicolon inside a Mermaid sequence message breaks the parser: write "and" instead.
- Mermaid renders are cached in `page/svg/` per block number and theme. The build now deletes a stale render before redrawing and stops on any render error. After restructuring a document, delete `page/svg/` and rebuild, then check that the page has no Mermaid flowcharts (only sequence diagrams) and no repeated figure.
- Screenshots: `prefers-reduced-motion` must be set (the script does it), or smooth scrolling leaves blank areas in shots. Element shots work; viewport `clip` uses page coordinates.
- Inserting graphics: markers match built HTML, where apostrophes are `&#39;` and `/` inside inline code is followed by `<wbr>`.
- Renaming or numbering headings changes their anchors. Update the links in the markdown in the same step.
- The artifact file has no `<!doctype>`, because the artifact host adds it. `preview.html` adds one for local viewing.
