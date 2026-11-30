# skills

Personal agent skills that install in both Claude Code and Codex.

| Skill | What it does |
| --- | --- |
| `code-style` | How to write and review code in any language: naming, simple control flow, no comments, errors as values, architecture, tests; notes for Python, TypeScript and SQL |
| `human-readable` | How to write text, build report pages and present findings: takeaway first, plain words, honest numbers |
| `doc-structure` | Structure rules and a review pass for long documents: one topic per section, one thread at a time, complete lists |
| `diagram-style` | House style for Mermaid diagrams that read well in light and dark, with scripts to render and check them |
| `long-read` | Long documents as a markdown source plus one polished HTML page with a contents sidebar, diagrams and infographics |

`diagram-style` and `long-read` run scripts that need Node.js, npm and Google Chrome at `/Applications/Google Chrome.app` (macOS). The first run installs the Mermaid CLI into `~/.cache/mermaid-cli-11`.

## Install as a plugin (recommended)

The repo is a plugin marketplace with one plugin, `skills`. Updates arrive with a marketplace update.

Claude Code:

```text
/plugin marketplace add nikitazigman/skills
/plugin install skills@skills
```

The skills show up as `skills:code-style`, `skills:human-readable` and so on.

Codex:

```bash
codex plugin marketplace add nikitazigman/skills
codex plugin install skills@skills
```

To update later: `/plugin marketplace update skills` in Claude Code, `codex plugin marketplace upgrade skills` in Codex.

## Install as plain skills (symlinks)

For editing skills and seeing changes at once, link them into the personal skill folders:

```bash
git clone git@github.com:nikitazigman/skills.git
cd skills
./install.sh
```

It links each folder in `skills/` into `~/.claude/skills/` (Claude Code) and `~/.agents/skills/` (Codex). It never replaces an existing folder of the same name; move that one away first.

## Layout

```text
.claude-plugin/marketplace.json   marketplace with one plugin; Codex reads this path too
.claude-plugin/plugin.json        plugin manifest; Codex reads it as its alternate manifest
skills/<name>/SKILL.md            one folder per skill, Agent Skills format
install.sh                        symlink install
```

## Adding a skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` in the frontmatter.
2. Bump `version` in `.claude-plugin/plugin.json`.
3. Check it: `claude plugin validate .`
