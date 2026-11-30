---
name: doc-structure
description: Structure rules and a review pass for technical documents, handbooks, wikis, books and long reports. Gives the shape of a whole document (short intro, vendor-agnostic foundations, a few instances in detail placed on that map, then what it means for us, then appendices). Treats every section as a context container (containers nest but never overlap; a comparison is the last part of the container it compares). Keeps one topic per section, reads like a story (finish topic A before starting B, never jump back to A or run A, B and C in parallel), makes every announced list complete ("5 types" means all 5 are named and covered), avoids overlap, gives sibling sections the same shape and defines terms where they are first needed. Use when writing, restructuring or reviewing any long document. Triggers include "write the docs", "write a handbook", "wiki page", "write a chapter", "outline this document", "review the structure", "check this doc", "is this well structured", "doc review", "the text jumps between topics".
---

# Doc structure

A reader trusts a document when its structure keeps its promises. A heading promises a topic. A sentence like "there are 5 types" promises 5 items. A reader who starts reading about A expects to finish A before B begins. These rules keep those promises, and the review pass finds where they break.

The rules come from the MECE idea in Barbara Minto's Pyramid Principle: items in a group are Mutually Exclusive (no overlap) and Collectively Exhaustive (nothing missing). Rule 2 adds the reading order: one thread at a time, like a story.

## Skills to load with this one

- `human-readable`: how each sentence reads (plain words, short sentences, no filler, no em dashes, no describing your own text). This skill decides where things go.
- `diagram-style`: how every diagram looks. Render each diagram and look at it before keeping it.

## The shape of a whole document

For a handbook, a wiki or any long document that explains a field and then draws conclusions, use this order of parts. Each part is a container (see below).

1. **A short introduction.** What the document is, who it is for, where the facts come from and how fresh they are, how to read the parts. A few short paragraphs. No diagram, and no explanation of section templates: the table of contents already shows the structure.
2. **Foundations, with no concrete instances.** What the reader needs to understand and classify anything in the field: core terms, the types (a classification), the main parts (an anatomy with a base diagram), the main flows (one diagram each), the building blocks (each with its pattern types, main decisions and common failure modes), and a map of all decisions. No product or vendor names, no examples tied to one system, nothing about the authors' own project or why it matters to them. After this part, the reader can place any system on the map.
3. **A few instances in detail, placed on the map.** Only the few that matter most, for example the top 3 by how much the document relies on them, as inspiration or as a bad example. Each uses the foundation terms and the same template: a diagram on the shared base layout first (see `diagram-style`), its role (inspiration, bad example or both, and for what), its type, its anatomy, each building block in foundation order, its lessons. A comparison of the instances closes the part.
4. **What it means for us.** Only here the authors' own project: what we are building and our constraints, the reference architecture, recommendations in building-block order, the top recommendations, the decision register, open questions.
5. **Appendices.** Supplementary summaries (recurring ideas, reversals), every other instance in short form (type, role, a few facts, a link), a directory, the changelog.

Signs that a document needs this reshaping: chapters that mix concepts with vendor detail, a "what we should do" section at the end of every chapter, a summary of ideas placed before the concepts it summarizes, and project goals in the introduction.

## The model: containers

Every section is a context container. It opens a topic, and everything about that topic sits inside it. A container can hold smaller containers (its subsections), but containers never overlap: a child closes before its sibling opens, and no container reaches into a sibling to add to it.

- Inside: the parts, one after the other, each closed before the next opens.
- Closing: anything that looks across all the parts (comparison, summary) is the last part inside the container.
- After it closes, later containers may use what it established, but they do not add new facts to it. A new fact about A belongs inside A.

## Section openings

A section starts with its content, not with talk about itself.

- The first sentence states the section's main point or answers its question directly. Write "Five patterns make progress durable: ...", not "This section describes the patterns that..." or "This part answers: ...".
- Then the new terms the section needs, each on a `▸` line (rule 10).
- Name the subsections only when the reader needs help to read them: when the order matters for a reason that is not obvious, or when the section opens parallel branches (the branch pattern below declares them). Do not add "Three parts follow, in order" to every parent.
- Never recap the previous section ("The previous section said...", "The tables above showed..."). The reader just read it. When the link to what came before is not obvious, give the reason in a few words: "Because a crash can hit between the tool call and its result, ..." Most sections need no link back.

Bad:

```markdown
## 3. Durability

The previous chapter covered tools. This chapter answers one question:
how do systems save progress? It has three parts, read in order.
```

Good:

```markdown
## 3. Durability

Everything in an agent loop can be saved and replayed except the side
effect that was running when the process died.

▸ **Tool intent**: the stored record of a tool call, written before the
tool runs.
```

## The rules

### 1. One topic per section

- The heading names the topic. Every paragraph under it is about that topic.
- When text drifts to another topic, move it to that topic's section and leave a one-line pointer: "Retries are covered in [Durability](#durability)."
- An "and" in a heading is fine when it names one subject seen from two sides ("Hooks and approvals"). It is two sections when a reader could want one half without the other ("Memory and scheduling").

### 2. One thread at a time, like a story

Rule 1 says which section a topic belongs to. This rule is about the order inside a section.

- Finish A before you start B. Once B has started, do not reopen A with new facts. If B needs a new fact about A, that fact belonged in A.
- Using A is not reopening it. After A is finished, B may use A's terms and facts freely.
- Do not run threads in parallel. A paragraph that switches between A, B and C one sentence at a time makes the reader hold three contexts. Give each its own paragraph, one after the other.
- A mention of another topic inside A is a one-line pointer: what it is and where it is covered.
- Comparisons keep one axis: system by system, or point by point. Do not switch inside one section.
- Side notes, history and exceptions go at the end of the section, not in the middle of the main thread.

Bad (A, B, A, C, A):

```markdown
Codex stores sessions as JSONL. Claude Code also uses JSONL but has no
lock. Codex takes an OS file lock on resume. OpenHands keeps events in
a database. Codex marks interrupted tools as aborted.
```

Good:

```markdown
Codex stores sessions as JSONL. It takes an OS file lock on resume, so
only one process writes to a session. On restart it marks interrupted
tools as aborted.

Claude Code also uses JSONL, but has no lock. ...

OpenHands keeps events in a database. ...
```

### 3. Every announced list is complete

- A count or a list in a sentence is a promise. "Three patterns", "the top 5 services": name all of them, right there.
- If sections follow the announcement, there is one section per item, in the same order, with the same names.
- Do not announce "5 types" and then describe only one. Either cover all 5 or change the sentence ("The most common type is...").

#### The branch pattern

The main way to split a topic into parts.

1. **The parent declares the branches.** It names all of them and defines each with the same few points (for example: who runs it, where state lives, how you pay), as a list, a table or a diagram. After this, the reader knows what each branch is.
2. **Those points become the template.** Every branch uses the same points, with the same labels, in the same order. A point with no facts says so ("Pricing: not documented").
3. **One subsection per branch,** in the declared order, with the declared names. None missing, none extra.
4. **Each branch is finished before the next starts.** A branch may use anything from the parent and from branches before it.
5. **A comparison across branches is the last part inside the parent.** It compares only what the branches already said. A fact that would appear first in the comparison belongs in its branch.

Example:

```markdown
## Types of agent services

There are 5 types. They differ in who runs the loop, where state lives
and who runs the tools:

| Type | Who runs the loop | Where state lives | Who runs tools |
|---|---|---|---|
| Full hosted harness | the vendor | vendor sessions | vendor sandbox |
| ... 4 more rows ... |

### Full hosted harness
**Who runs the loop.** ...
**Where state lives.** ...
**Who runs tools.** ...

### <next type>
(same labels, same order)

### Comparison
(only facts from the subsections above)
```

### 4. No overlap

- Items in one list do not overlap. "Fast, cheap, low latency" overlaps: fast and low latency are the same idea.
- Each fact lives in one place. Other places link to it. A short summary in an overview is fine if it links to the full version.
- If two sections say the same thing in different words, merge them or cut one.

### 5. Sibling sections have the same shape

- Sections at the same level that describe the same kind of thing use the same subsections in the same order, for example the same points for every building block, or the same profile for every system.
- For branches, the template is the set of points the parent used to define them.
- Tables that compare things have one row per item and the same columns for all.

### 6. Terms: defined once, where first needed, one name each

- Define a term where the main text first needs it, on a `▸` line (rule 10). Do not collect terms in one block at the start: a reader who opens section A finds what A needs inside A or its parents.
- Use the section tree to decide where. A term used in one branch is defined in that branch. A term used in several branches is defined once in their shared parent, before the branches start. A term used across a whole chapter is defined in the chapter's opening.
- Define each term once. Later sections use it plainly. If the definition is far away, a pointer is fine: "the event log (see section 2)".
- Do not use a term before its definition. A summary at the top (TL;DR) may, with one line saying where the terms are defined.
- One concept has one name in the whole document. Do not switch between "session", "thread" and "conversation" for one thing.
- One name has one meaning. If a word covers several things, qualify it every time: "file checkpoint", "sandbox checkpoint". Do not reuse labels (the letters A to E) for two different lists.

### 7. General to specific

- Inside a section: the main point first, then the support, then the exceptions.
- The order of chapters follows a reason the reader can see: the life of a request, simple to complex, or the order of an overview list. Say the reason once, in the introduction.

### 8. Show first, then explain

- Before writing a paragraph that describes how something works or how parts relate, ask "can I draw this?". If yes, the visual comes first and the text explains it.
- Common cases, not a full list:
  - parts and how they connect: architecture or block diagram
  - data moving between parts: data flow diagram
  - steps over time or between actors: sequence diagram or flowchart
  - states and what moves between them: state diagram
  - a choice with branches: decision tree
  - a structure or a record: a sample (JSON, a table row, a file tree)
  - several items on the same points: a table
  - numbers: a chart
- The text under the visual walks through it. It does not repeat what the picture already shows.
- A process gets a diagram, then numbered steps with the same names as the boxes.
- Text alone is fine for what has no shape: a reason, a trade-off, a single fact.

### 9. Numbers or bullets

- Numbered list when the items have an order or a count: steps, a ranking, a "top 5", anything that can be sorted. If the text says "5 types", the 5 items are numbered.
- Bullets only for equal items with no natural order.
- A list of three or more items that the section relies on is a list, not a sentence. A minor list that nothing depends on ("formats such as JSON, YAML and TOML") can stay in a sentence.

### 10. Mark every definition

- A new term goes on its own line, with the marker `▸` and the term in bold:

  ```markdown
  ▸ **Lease**: a claim that only one worker may run a session, which
  ends on its own if that worker dies.
  ```

- The marker is used only for definitions, so a reader can scan for `▸` and find every new term.

### 11. One thought per paragraph

- A new thought starts a new paragraph, with a blank line before it.
- The first sentence of a paragraph says its point; the rest supports it.
- Each paragraph moves the thread forward. When the link to the paragraph before is not obvious, a few connecting words are enough ("Because of that...", "The second problem is..."). Never restate the paragraph before.

## When writing

1. Write the outline first: the headings, and under each one the question it answers and its threads in order (A, then B, then C).
2. Check the outline against the shape of the document and rules 1 to 6. Fixing structure in an outline is cheap; fixing it in prose is not.
3. Write section by section, staying inside each section's question and thread order.
4. Run the review pass on the draft.

## Review pass

Read the draft as a new reader would, ideally with fresh eyes (a later session or another person). Do not rewrite while reviewing; list the findings first.

Check, in this order:

1. **Shape of the document:** short intro without diagram or template talk; foundations with no instance names and nothing about the authors' project; detailed instances open with a base-layout diagram and their role; the authors' project only in its own part; summaries in the appendices.
2. **Rules 2, 3 and 1:** a topic reopened with new facts later; a paragraph that switches between three or more topics; counts that do not match the items that follow; text about B inside the section for A. To find reopened topics, write the topic of each paragraph as a letter (A A B A C) and look for letters that come back with new facts.
3. **Openings:** an opening that talks about the section instead of stating its point, a recap of the previous section, or a "parts that follow" list where the order is obvious.
4. **Terms:** used before defined, defined twice, defined far from first use, defined in one branch but used in a sibling, two names for one thing, one name for two things.
5. **Rules 4, 5 and 8 to 11:** repeated facts, siblings with different shapes, prose where a visual belongs, bullets for ordered items, terms without `▸`, paragraphs with two thoughts.

For each finding give: the line or heading, the rule, a short quote (at most 15 words), what is wrong, and the smallest fix.

```
<file>:<line> | rule 2 | "Codex takes an OS file lock" | back to Codex after Claude Code (A B A) | move this sentence up into the Codex paragraph
```

Report only what a reader would trip over. Fix rules 2, 3 and 1 first, because they confuse readers the most. Stop when a pass finds no breaks of those three rules and no lost facts; small findings can always be found, and chasing them does not converge.
