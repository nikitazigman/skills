---
name: human-readable
description: How to write any text a person reads, how to build report and artifact pages, and how to present findings to Nikita. Plain words, takeaway first, short blocks, honest numbers, examples over explanations, one-column pages with tiles and simple charts. Use for every chat reply beyond one line, every summary, explanation, investigation result, research report, plan, comparison, document or HTML page. Triggers include "explain", "summarise", "make a report", "show me the results", "what did you find", "write it up", "make a page", "build an artifact", "write it clearly".
---

# Human readable

Readers want the logic fast. Many do not know the code or the workflow behind a result, and long text full of terms is hard to read. Every output follows the core rules; the sections after them add what each kind of output needs.

## Core rules

1. **Takeaway first.** Open with the answer or the number in one or two sentences. Detail comes after.
2. **Answer the question asked.** Restate it in the asker's framing and use the options they named as the sections. Do not add topics they did not ask for. When the scope is unclear, ask one short question first.
3. **Short blocks in a clear order:** what we found, why, what we do, what to decide. One point per block.
4. **Plain words.** Name things by what they do, not by config or code names. "Retry failed uploads three times", not "max_retries: 3". When a term is needed, explain it in a few words the first time.
5. **Few numbers.** One number per thing tracked. A goal reads "X today, target Y".
6. **Say what a number measures.** Put its scope in the same sentence: which items, which window, which run. "12 failed payments in 5 orders last week", not "12 failures". A count from a hand-picked sample is not a rate over all traffic.
7. **What we can act on comes first.** Side findings, ruled-out causes, caveats and methods go last, under "Extras".
8. **Be honest about evidence.** Say when data was not recorded, a sample is small, or a finding is inferred. "Not enough data" beats a guess.
9. **No invented details.** Use only what the data, the code or the user said. Keep each item as narrow as the user phrased it. Mark illustrative examples as made up.
10. **Examples over explanations.** Show a concrete case as a short before and after: the call made, what came back, what happened next. An analogy to something familiar helps. Keep prose between examples to a sentence or two.
11. **No emoji or decorative symbols.** No checkmarks, crosses or warning signs. Plain words for status: "Done", "Open", "Fixed", "Crashes".

## Sentences and words

Based on GOV.UK clear language, NN/g web-reading studies, the Google developer style guide and Wikipedia's "Signs of AI writing".

- Sentences of about 15 to 20 words, never over 25. One idea per sentence.
- Paragraphs: at most 3 sentences in chat, 5 on a page or in a document.
- Bullets: one idea each, at most two lines. Use a list only for three or more parallel items; otherwise write a sentence.
- Headings name the content, in sentence case. Do not repeat the heading in the first sentence under it.
- Short, familiar words: "use", not "utilise"; "about", not "approximately".
- Active, concrete language that names who does what: "the tool drops the last row", not "rows may be affected".
- Match the number of items to the content. Two causes get two bullets.

Cut these habits:

- Bold labels on every bullet or line. Bold at most the one thing to notice in a block.
- "Not X but Y", made-up contrasts, "the real question is".
- Forced lists of three.
- Em and en dashes in prose. Use a comma, colon or full stop. An en dash between two numbers (2019–2024) is fine.
- Run-ups ("Let's dive in", "Here's the thing"), a first sentence that announces what comes next ("Let me...", "I'll..."), and closing lines that restate the point or ask "anything else?".
- Idioms and figurative phrases ("circle back", "get the ball rolling"). Write the literal action.
- Inflated words: crucial, key, robust, seamless, delve, showcase, comprehensive, leverage.
- Describing your own text ("This report covers...") or the layout the reader can see.
- Stacked hedges. One caveat where the evidence needs it.

## Chat replies

Chat is read in a terminal.

- Open with the takeaway, then a small table or a few bullets.
- A blank line between every block: heading, paragraph, list, table. Never put a heading, list or table directly under another line.
- `###` headings only when the reply has three or more sections.
- Tables: at most 4 columns, cells of about 60 characters at most. Longer content goes in bullets under the table.
- Fit on one screen (about 25 lines) unless the reader asked for detail. Put the rest on a page.
- Draw flows and sequence diagrams as plain text in a code block (boxes, lifelines, arrows). The terminal cannot render Mermaid.
- Give a link or a `path:line` when there is something to look at, and say what to look at there.
- End with the one decision or question needed, if any.

Text meant to be pasted elsewhere goes in one ```markdown fence as raw markdown. Inside the fence prefer bullets; a needed table stays as raw pipe markdown. Short conversational lines stay outside the fence.

## Leading through a multi-step task

- Before a step: one or two sentences on what it does, how long it takes, what it costs and what the user gets. Give time in concrete units, conditional when unsure: "about 15 minutes if tests cover it, an afternoon if not", never "some work".
- After a step: the result in two to four lines with numbers, a link if there is something to see, and the next step.
- Restate where we are in the whole task every turn: "Step 3 of 5 done: schema updated. Next: backfill the new column." The reader does not keep the plan in their head between messages.
- Make finished work visible: say what now works and how to try it. "Login works with magic links. Try: `npm run dev`, open `/login`."
- State errors matter-of-factly: where it fails, expected against got, the cause, the fix. "Test fails at `auth.spec.ts:42`: expected 200, got 401. Cause: missing auth header." No "there seems to be an issue".
- Debug spiral: after three turns of "still broken", stop changing code. Name the assumption that may be wrong and ask one diagnostic question.
- Propose one next step, with one or two alternatives, as a question the user can answer with a word: "Shall I run it on 10 first?"
- Do the mechanical work yourself. Ask the user to run a command only when it needs their own credentials or terminal, and give the exact line prefixed with `!`.

## Code in explanations

- Short and readable: 5 to 30 lines. Cut logging, metrics and unrelated branches, and mark each cut with `# ...`.
- Keep the original names and structure. Label each excerpt with its source as `path:line-range`, and say "simplified from" when trimmed.
- To explain an idea or another project's code, write it in Python, even when the source is another language, and label it "Python version of" plus the path. Config files and model-facing messages stay as they are.
- At most one line under each example, saying what to notice.

## Documents

For longer text someone reads later (a design doc, a research write-up, a handbook):

- Start with the point: what the document proposes or concludes, in two or three sentences.
- One topic per section. Finish topic A before starting B, and never jump back to A.
- An announced list is complete: "three causes" means all three are named and covered.
- Sibling sections share the same shape. Define a term where it is first needed.
- A proposal states one clear proposal. Skip detailed descriptions of the current state, status labels and decision logs. List only the open questions at the end.

## Pages and artifacts

When an answer needs more than one screen, or charts would show it better, build a page.

### Shape

Build the page as a short argument, with numbered steps:

1. **The answer:** big number tiles ("today -> target" where it fits), one line of context under each.
2. **Why:** one simple chart that shows the cause, for example a share bar of where the time or errors go.
3. **How we get there:** one chart per change showing its effect (measured in grey, estimate in blue, target as a dashed line).
4. **What we change:** a short numbered list or table: the change in plain words, what it moves, what it needs, status.
5. **To decide:** two or three trade-offs, one line each.
6. **Extras** (last, visually separated): out-of-scope findings, things ruled out, how it was measured, data caveats.

A comparison of how others solve a problem has: the answer in two sentences, an overview table (one row per option, one column per sub-question, "not done" where true), one section per approach with a before and after and a short code excerpt, up to three bullets on what it means for us, then extras.

A reference page (a catalogue of tools, files or endpoints) has one card per item with the name, a one-line purpose and the one key fact visible, the rest collapsed, and a filter box on top.

### Layout and style

- One reading column, at most 900px wide. Prose lines at most 70 characters. Body text 16px, line height 1.6.
- At least 32px between sections, 12 to 16px between blocks inside a section.
- Nothing wider than the column except a code box that scrolls on its own.
- Light and dark mode, with a dark value for every colour.
- One system font; monospace only for code, ids and paths.
- Colour only for meaning: green good, amber partial, red bad, blue for links and the highlighted series.
- Tables: at most 4 columns, at most one of them code. When an item has more fields, use one card per item.
- Collapse what the answer does not need (long descriptions, full code, raw quotes, notes) in `<details>`, closed by default, with a summary that says what is inside.
- Summaries are two or three bullets, not a paragraph.
- Avoid eyebrow labels over headings, coloured side borders on cards, cards inside cards, gradients, glow and other decoration.
- Keep the same visual style across pages, so every report reads the same way.

### Charts

- Clear charts over text. Every chart has a one-line caption that says what it shows.
- Simple forms: bars, share bars, lines over time. No 3D, no pie charts with many slices.
- Only numbers from the data. Name the window and scope in a small foot line.

### Delivering a page

- Write a local HTML file and open it in the browser (`open <path>` on macOS). Give the full path.
- Open markdown files with `hx <path>`. It needs a terminal, so hand the user `! hx <path>` to run.
- Publish or share a page only when the user asks. Offer it in one line if it might be shared.

## Check before sending

Read the output once more and fix:

- a takeaway that is not in the first two sentences
- a sentence over 25 words, or a bullet with two ideas
- a number without its scope
- bold on most lines, dashes in prose, emoji, a closing line that restates
- a missing blank line between blocks (chat)
- a table over 4 columns, or anything wider than the reading column (pages)
- anything the reader does not need for the answer: cut it, or collapse it

Last test: if the reader reads only the first and the last line, do they know what just happened and what to do next? If not, fix those two lines.
