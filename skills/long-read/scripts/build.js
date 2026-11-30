// Build a long-read HTML page from one markdown file.
// Usage: node build.js <doc.md> --out <dir> [--extras <extras.js>] [--name <file-stem>]
// Writes <dir>/<name>.html (artifact content, no doctype) and <dir>/preview.html (open locally).
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const tools = path.join(process.env.HOME, ".cache/mermaid-cli-11/node_modules");
const { marked } = require(path.join(tools, "marked"));
const skill = path.resolve(__dirname, "..");
const { render } = require("./diagrams.js");

const args = process.argv.slice(2);
const option = (flag) => { const index = args.indexOf(flag); return index >= 0 ? args[index + 1] : null; };
const docPath = path.resolve(args[0]);
const outDir = path.resolve(option("--out") || path.dirname(docPath));
const name = option("--name") || path.basename(docPath, ".md");
fs.mkdirSync(path.join(outDir, "svg"), { recursive: true });

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const badge = (level, text) => `<span class="badge ${level}">${text}</span>`;
const extrasPath = option("--extras");
const extras = extrasPath ? require(path.resolve(extrasPath))({ render, badge, esc }) : {};

let md = fs.readFileSync(docPath, "utf8").replace(/^---[\s\S]*?---\n/, "");

// Mermaid: a hand-laid spec when the extras give one, otherwise mermaid rendered in both themes.
function mermaidSvg(number, source, theme) {
  const file = path.join(outDir, "svg", `${theme}-${number}.svg`);
  const block = path.join(outDir, "svg", `block-${number}-${theme}.mmd`);
  const stale = !fs.existsSync(file) || !fs.existsSync(block) || fs.readFileSync(block, "utf8") !== source;
  if (stale) {
    fs.writeFileSync(block, source);
    fs.rmSync(file, { force: true });
    try {
      execFileSync(path.join(skill, "../diagram-style/scripts/mmdc.sh"),
        ["-i", block, "-o", file, "-c", path.join(skill, `assets/mermaid-${theme}.json`), "-b", "transparent"], { stdio: "pipe" });
    } catch (error) {
      fs.rmSync(block, { force: true });
      throw new Error(`mermaid block ${number} (${theme}) failed to render:\n${source}\n${error.stderr || error.message}`);
    }
    if (!fs.existsSync(file)) throw new Error(`mermaid block ${number} (${theme}) produced no SVG`);
  }
  return fs.readFileSync(file, "utf8").split("my-svg").join(`dg${number}${theme[0]}`).replace("<svg ", `<svg class="d-${theme}" `);
}
let diagrams = 0;
md = md.replace(/```mermaid\n([\s\S]*?)```/g, (all, source) => {
  diagrams += 1;
  const id = (source.match(/%%\s*id:\s*([\w-]+)/) || [])[1];
  const spec = extras.diagrams && ((id && extras.diagrams[id]) || extras.diagrams[diagrams]);
  if (spec) return `<figure class="diagram">${render(spec)}</figure>`;
  return `<figure class="diagram">${mermaidSvg(diagrams, source, "light")}${mermaidSvg(diagrams, source, "dark")}</figure>`;
});

marked.setOptions({ gfm: true, headerIds: true, mangle: false });
let html = marked.parse(md);
const plain = (text) => text.replace(/<[^>]+>/g, "");

// Hero: the first h1, a bold subtitle line, an italic source line, then a rule.
const partCards = [...html.matchAll(/<h1 id="(part-[^"]+)">([^<]*)<\/h1>\s*<p>([\s\S]*?)<\/p>/g)].map(([, id, title, first]) => {
  const line = (extras.parts && extras.parts[id]) || plain(first).split(/(?<=\.)\s/)[0];
  return `<a href="#${id}"><strong>${title}</strong><span>${line}</span></a>`;
}).join("");
html = html.replace(/^<h1 id="[^"]*">([^<]*)<\/h1>\s*<p><strong>([^<]*)<\/strong><\/p>\s*<p><em>([\s\S]*?)<\/em><\/p>\s*<hr>/, (all, title, sub, meta) =>
  `<header class="hero"><h1>${title}</h1><p class="lead">${sub}</p><p class="meta">${meta}</p>` +
  (partCards ? `<nav class="parts" aria-label="Parts">${partCards}</nav>` : "") + "</header>");
const docTitle = extras.title || plain((html.match(/<h1>([^<]*)<\/h1>/) || [, name])[1]);

// Definition lines (▸ **Term**: text) become a definition list.
html = html.replace(/(?:<p>▸ <strong>[\s\S]*?<\/p>\s*)+/g, (block) => {
  const items = [...block.matchAll(/<p>▸ <strong>([\s\S]*?)<\/strong>:?\s*([\s\S]*?)<\/p>/g)]
    .map(([, term, text]) => `<div><dt>${term}</dt><dd>${text}</dd></div>`).join("");
  return `<dl class="terms">${items}</dl>\n`;
});

// "Main decisions" and "Failure modes" sections: the heading stays a section, the list sits in a panel.
html = html.replace(/(<h3 id="[^"]*">[\d.]*\s*(Main decisions|Failure modes)<\/h3>)\s*(<(ol|ul)>[\s\S]*?<\/\4>)/g,
  (all, heading, kind, list) => `${heading}<div class="panel ${kind === "Failure modes" ? "failures" : "decisions"}">${list}</div>`);

// A paragraph that is only a bold phrase is a lead-in label.
html = html.replace(/<p>(<strong>[^<]*<\/strong>)<\/p>/g, '<p class="label">$1</p>');

// Code blocks: a language bar, light syntax colours, pretty JSON, two-tone folder layouts.
const unescape = (text) => text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const span = (cls, text) => `<span class="${cls}">${esc(text)}</span>`;
const highlightJson = (code) => code.replace(/("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|([{}\[\],:])|([^"{}\[\],:\d-]+|-)/g,
  (all, str, colon, num, punct) => (str ? (colon ? span("tk", str) + esc(colon) : span("ts", str)) : num ? span("tn", num) : punct ? span("tp", punct) : esc(all)));
const pythonKeywords = new Set(["def", "class", "return", "async", "await", "import", "from", "for", "in", "if", "elif", "else", "with", "as", "while", "try", "except", "finally", "raise", "pass", "yield", "lambda", "and", "or", "not", "is", "None", "True", "False"]);
const pythonBuiltinTypes = new Set(["str", "int", "float", "bool", "bytes", "list", "dict", "tuple", "set", "object"]);
const highlightPython = (code) => {
  let out = "";
  let afterDef = false;
  const pattern = /("""[\s\S]*?"""|'''[\s\S]*?''')|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(@\w+)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)|([\s\S])/g;
  for (const [, doc, str, comment, decorator, num, word, other] of code.matchAll(pattern)) {
    if (word) {
      if (afterDef) out += span("tf", word);
      else if (pythonKeywords.has(word)) out += span("kw", word);
      else if (pythonBuiltinTypes.has(word) || /^[A-Z]/.test(word)) out += span("tt", word);
      else out += esc(word);
      afterDef = word === "def" || word === "class";
      continue;
    }
    if (doc) out += span("td", doc);
    else if (str) out += span("ts", str);
    else if (comment) out += span("tc", comment);
    else if (decorator) out += span("tdec", decorator);
    else if (num) out += span("tn", num);
    else out += esc(other);
    if (!/^\s$/.test(other || "")) afterDef = false;
  }
  return out;
};
const highlightLayout = (code) => code.split("\n").map((line) => {
  const match = line.match(/^(\S.*?)(\s{2,})(.+)$/);
  return match && /^[\/~<.]/.test(line) ? span("tpath", match[1]) + match[2] + span("tc", match[3]) : esc(line);
}).join("\n");
const languageNames = { json: "JSON", python: "Python", yaml: "YAML", bash: "Shell", sh: "Shell", sql: "SQL", ts: "TypeScript", js: "JavaScript" };
html = html.replace(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g, (all, language, body) => {
  const code = unescape(body).replace(/\n$/, "");
  if (language === "json") {
    const parsed = code.split("\n").filter(Boolean).map((line) => { try { return JSON.parse(line); } catch { return null; } });
    if (parsed.length > 1 && parsed.every(Boolean)) {
      const label = extras.jsonLabel || ((message) => [message.method || message.type || "message", ""]);
      return `<div class="code-group">${parsed.map((message) => {
        const [head, note] = label(message);
        return `<div class="code-part"><div class="code-head"><span>${esc(head)}</span><em>${esc(note)}</em></div><pre><code>${highlightJson(JSON.stringify(message, null, 2))}</code></pre></div>`;
      }).join("")}</div>`;
    }
    return `<div class="code-block"><div class="code-head"><span>JSON</span></div><pre><code>${highlightJson(code)}</code></pre></div>`;
  }
  const isLayout = /^(text|txt)$/.test(language) && /^[\/~<.]/m.test(code);
  const highlighted = language === "python" ? highlightPython(code) : isLayout ? highlightLayout(code) : esc(code);
  const head = isLayout ? "Layout" : /^(text|txt)$/.test(language) ? "Text" : (languageNames[language] || language);
  return `<div class="code-block"><div class="code-head"><span>${head}</span></div><pre><code>${highlighted}</code></pre></div>`;
});

// Inline code breaks only after a slash; numbers stay with their units; tables scroll in a wrapper.
html = html.replace(/<code>([^<]*)<\/code>/g, (all, body) => `<code>${body.replace(/\//g, "/<wbr>")}</code>`);
html = html.replace(/(\d) (s|ms|µs|GB|GiB|MB|MiB|KiB|TB|TiB|KB|h|min|minutes|days|vCPU|%)(?=[\s.,;:)<])/g, "$1&nbsp;$2");
html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>");

// Document-specific graphics, placed before or after an exact HTML fragment.
for (const insert of extras.inserts || []) {
  const marker = insert.before || insert.after;
  if (!html.includes(marker)) throw new Error(`insert marker not found: ${marker}`);
  html = html.replace(marker, insert.before ? insert.html + marker : marker + insert.html);
}

// Contents: parts and chapters always shown; each chapter's sections fold (one open at a time).
const headings = [...html.matchAll(/<h([1-4]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), id: m[2], text: plain(m[3]) }));
function buildToc(items, start, level) {
  let out = "";
  let index = start;
  while (index < items.length && items[index].level >= level) {
    const item = items[index];
    index += 1;
    const hasChildren = index < items.length && items[index].level > item.level;
    const foldable = item.level === 2 && hasChildren;
    out += `<li class="toc-l${item.level}${foldable ? " foldable" : ""}">`;
    if (foldable) out += `<button class="toc-toggle" type="button" aria-expanded="false" aria-label="Show sections of ${esc(item.text)}"></button>`;
    out += `<a href="#${item.id}">${item.text}</a>`;
    if (hasChildren) {
      const [children, next] = buildToc(items, index, items[index].level);
      out += `<ol>${children}</ol>`;
      index = next;
    }
    out += "</li>";
  }
  return [out, index];
}
const [tocHtml] = buildToc(headings, 0, Math.min(...headings.map((item) => item.level)));

const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
const missing = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))].filter((id) => !ids.has(id) && id !== "top");
if (missing.length) console.error("missing anchors:", missing.join(", "));

const css = fs.readFileSync(path.join(skill, "assets/page.css"), "utf8") + (extras.css || "");
const js = fs.readFileSync(path.join(skill, "assets/page.js"), "utf8");
const page = `<title>${esc(docTitle)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
${css}
</style>
<div class="topbar">
  <a class="brand" href="#top">${esc(docTitle)}</a>
  <span class="meta">${extras.meta || ""}</span>
</div>
<div class="layout" id="top">
  <nav class="toc" aria-label="Contents">
    <details open>
      <summary>Contents</summary>
      <ol>${tocHtml}</ol>
    </details>
  </nav>
  <main lang="en">
${html}
  </main>
</div>
<script>
${js}
</script>
`;

fs.writeFileSync(path.join(outDir, `${name}.html`), page);
fs.writeFileSync(path.join(outDir, "preview.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>${page}</body></html>`);
console.log(`${name}.html: ${diagrams} diagrams, ${Math.round(Buffer.byteLength(page) / 1024)} KB, ${missing.length} missing anchors`);
