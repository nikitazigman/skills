---
name: diagram-style
description: House style and tooling for Mermaid diagrams in markdown documents (handbooks, wikis, reports, READMEs) that must read well in the VS Code preview, in light and dark themes, and on GitHub. Covers which diagram type to use, colour classes, label rules, a shared base layout for comparing several systems, Mermaid pitfalls, and scripts to render a diagram to light and dark PNGs and to check that every block parses. Use whenever drawing an architecture, data flow, sequence, state, process or comparison diagram in a document. Triggers include "draw a diagram", "add a mermaid diagram", "architecture diagram", "sequence diagram", "flowchart", "render the diagram", "check the diagrams", "diagram style".
---

# Diagram style

Every diagram is a Mermaid block inside the `.md` file. It must read well in the VS Code Markdown preview, in light and dark themes, and on GitHub. Draw it, render it, look at it, fix it, then paste it.

## Tools

All paths are relative to this skill folder.

- `scripts/render.sh path/to/diagram.mmd`: renders one diagram to `diagram.light.png` and `diagram.dark.png` next to it.
- `scripts/check.sh file.md [more.md]` or `scripts/check.sh folder/`: checks that every Mermaid block parses.
- `scripts/mmdc.sh`: the pinned Mermaid CLI (11.12, same major version as the VS Code extension). The scripts above use it.
- `examples/`: reference diagrams (`architecture.mmd`, `pipeline.mmd`) with their light and dark renders. Copy from these.

Setup notes:

- VS Code needs the extension `bierner.markdown-mermaid`; `Cmd+Shift+V` opens the preview.
- The first script run installs Mermaid CLI 11.12 into `~/.cache/mermaid-cli-11` (about 370 MB, a few seconds). It uses the installed `/Applications/Google Chrome.app` instead of downloading one.
- Keep the CLI on Mermaid 11: Mermaid 12 renders some diagrams differently. `npx` does not work here: Puppeteer's install step fails to download its Chrome.

## Diagram types

- `flowchart LR` for pipelines and left-to-right flows.
- `flowchart TB` for layered architectures.
- `sequenceDiagram` when messages go back and forth between parties over time.
- `stateDiagram-v2` for lifecycles, such as created, running, done.
- Prompt or context-window layouts: `flowchart LR`, one node per segment, inside a subgraph.
- Nothing newer than Mermaid 11: no `architecture-beta`, no `packet`.

## Comparing several systems: one base layout

When a document describes several systems of the same kind (for example several agent harnesses), draw one base architecture diagram first, in the section that explains the general concept. Every system's diagram then reuses that base layout:

- the same layers and subgraphs, in the same positions and the same order;
- the same node ids, names, shapes and colour classes for the same parts;
- a part the system does not have is left out or drawn with the `note` class ("no sandbox"), not moved;
- what is special about the system is the only thing that changes, so a reader scrolling from one diagram to the next sees the differences at once.

## Colours

Paste these class definitions at the end of every flowchart, then use the ones you need.

```
classDef actor fill:#f1f5f9,stroke:#64748b,color:#0f172a
classDef ctrl  fill:#dbeafe,stroke:#2563eb,color:#0f172a
classDef store fill:#fef3c7,stroke:#d97706,color:#0f172a
classDef exec  fill:#fee2e2,stroke:#dc2626,color:#0f172a
classDef model fill:#ede9fe,stroke:#7c3aed,color:#0f172a
classDef ok    fill:#dcfce7,stroke:#16a34a,color:#0f172a
classDef note  fill:#fafaf9,stroke:#a8a29e,color:#44403c,stroke-dasharray:3 3
```

| Class | Use for | Shape |
|---|---|---|
| `actor` | Users, clients, external systems | `(["Client"])` stadium |
| `ctrl` | Trusted control plane, harness, services | `["Harness"]` box |
| `store` | Logs, databases, files, caches | `[("Session")]` cylinder |
| `exec` | Untrusted execution, sandbox, risky step | `["Sandbox"]` box |
| `model` | Model inference | `{{"Model"}}` hexagon |
| `ok` | Allowed, success or safe path | `["Egress proxy"]` box |
| `note` | Side notes and legends | `["note text"]` box |

Subgraphs get an outline only: `style CP fill:transparent,stroke:#2563eb,stroke-width:2px`.
Add `stroke-dasharray:5 4` for untrusted or optional zones. Never fill a subgraph: a solid fill breaks dark mode.

Every node class sets `color:#0f172a`, so the text stays dark on the light fills in both themes.

Sequence diagrams do not use class definitions. Keep the default theme, group parties with `box rgba(37,99,235,0.08) Name`, and add remarks with `Note over`.

## Readability

- Node text is a bold name plus at most two short lines: `"<b>Harness</b><br/>stateless loop"`.
- Always quote labels. Lines are at most about 40 characters; break them with `<br/>`. Do not use `<small>`.
- Edge labels are 1 to 4 words, or a short call such as `wake(session_id)`.
- At most about 12 to 14 nodes. Merge minor items into one node as a list: `Vault · Skill · Memory`.
- Split a diagram that needs more into an overview and a close-up, as two blocks.
- Aim for a width to height ratio between 3:1 and 1:2. A long chain can be taller.
- Keep every fact from the text. Do not invent arrows that the text does not describe.

## Mermaid pitfalls

- `direction` inside a subgraph is ignored when an edge crosses the subgraph border.
- Some words cannot be node ids, such as `call` and `end`. Use `mcall`, `n_end`.
- Unquoted text breaks on `( ) [ ] { } < > " ; #`. Inside quotes, write `#quot;` for a quote and `#124;` for `|`.
- Arrows into a subgraph title can cross it. Pad the title with `#nbsp;` if needed.

## Checking a diagram

1. Write the diagram to a `.mmd` file (in a scratch or work folder, not next to the document) and run `scripts/render.sh path/to/diagram.mmd`.
2. Open both PNGs with the Read tool. Look for overlapping labels, tangled arrows, a very wide or very tall shape, and text that is hard to read on dark.
3. Fix and render again. Two to four rounds is usual.
4. Paste the diagram into the `.md` file inside a ```` ```mermaid ```` block.
5. Run `scripts/check.sh` on the document to confirm every block still parses.
