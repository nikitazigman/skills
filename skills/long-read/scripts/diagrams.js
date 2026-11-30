// Hand-laid diagram engine for long-read pages. A spec places nodes by hand; colours come from
// the page's CSS tokens, so one SVG serves light and dark mode. See references/diagrams.md.

const TITLE = 18;
const LINE = 17;
const PAD = 13;
const LIP = 7;

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const textWidth = (text, bold) => [...String(text)].length * (bold ? 7.7 : 6.8);

function makeNode(node) {
  const lines = node.lines;
  const needed = Math.max(...lines.map((line, index) => textWidth(line, index === 0))) + 30;
  const w = Math.max(node.w || 0, needed);
  const lip = node.kind === "store" ? LIP : 0;
  const h = node.h || PAD * 2 + TITLE + LINE * (lines.length - 1) + lip;
  return { ...node, w, h, lip };
}

function renderNode(node) {
  const { x, y, w, h, kind, lines, lip } = node;
  let shape;
  if (kind === "store") {
    shape = `<path class="shape" d="M${x} ${y + lip} v${h - 2 * lip} a${w / 2} ${lip} 0 0 0 ${w} 0 v${-(h - 2 * lip)}"/>` +
      `<ellipse class="shape" cx="${x + w / 2}" cy="${y + lip}" rx="${w / 2}" ry="${lip}"/>`;
  } else {
    const radius = kind === "actor" ? h / 2 : 9;
    shape = `<rect class="shape" x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"/>`;
  }
  const cx = x + w / 2;
  let ty = y + PAD + lip + 13;
  const text = lines.map((line, index) => {
    const out = `<text x="${cx}" y="${ty}" class="${index === 0 ? "t" : "s"}">${esc(line)}</text>`;
    ty += index === 0 ? TITLE : LINE;
    return out;
  }).join("");
  return `<g class="node ${kind}">${shape}${text}</g>`;
}

function port(node, side, offset = 0) {
  const { x, y, w, h } = node;
  const top = y + (node.lip || 0);
  if (side === "r") return [x + w, y + h / 2 + offset];
  if (side === "l") return [x, y + h / 2 + offset];
  if (side === "t") return [x + w / 2 + offset, node.kind === "store" ? y : y];
  return [x + w / 2 + offset, y + h + (node.kind === "store" ? 0 : 0) + 0 * top];
}

function routeEdge(nodes, edge) {
  const a = nodes[edge.from];
  const b = nodes[edge.to];
  const [fs, fo] = (edge.fromSide || "r").split(":");
  const [ts, to] = (edge.toSide || "l").split(":");
  let start = port(a, fs, Number(fo || 0));
  let end = port(b, ts, Number(to || 0));
  let points;
  if (edge.via) {
    points = [start, ...edge.via, end];
  } else if ((fs === "r" || fs === "l") && (ts === "l" || ts === "r")) {
    if (Math.abs(start[1] - end[1]) < 2 || (start[1] > b.y + 8 && start[1] < b.y + b.h - 8)) {
      end = [end[0], start[1]];
      points = [start, end];
    } else {
      const mx = edge.mid ?? (start[0] + end[0]) / 2;
      points = [start, [mx, start[1]], [mx, end[1]], end];
    }
  } else if ((fs === "t" || fs === "b") && (ts === "t" || ts === "b")) {
    if (Math.abs(start[0] - end[0]) < 2 || (start[0] > b.x + 10 && start[0] < b.x + b.w - 10)) {
      end = [start[0], end[1]];
      points = [start, end];
    } else {
      const my = edge.mid ?? (start[1] + end[1]) / 2;
      points = [start, [start[0], my], [end[0], my], end];
    }
  } else if (fs === "r" || fs === "l") {
    points = [start, [end[0], start[1]], end];
  } else {
    points = [start, [start[0], end[1]], end];
  }
  return points;
}

function renderEdge(nodes, edge) {
  const points = routeEdge(nodes, edge);
  const d = points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");
  const classes = ["edge", edge.dashed || edge.blocked ? "dashed" : "", edge.plain ? "plain" : "", edge.blocked ? "blocked" : ""].join(" ");
  const markers = edge.plain ? "" : `marker-end="url(#${edge.markerId}${edge.blocked ? "x" : ""})"${edge.both ? ` marker-start="url(#${edge.markerId}s)"` : ""}`;
  let label = "";
  if (edge.label) {
    let best = 0;
    let bestIndex = 0;
    for (let index = 0; index < points.length - 1; index += 1) {
      const length = Math.hypot(points[index + 1][0] - points[index][0], points[index + 1][1] - points[index][1]);
      if (length > best) { best = length; bestIndex = index; }
    }
    if (edge.labelSeg === "last") bestIndex = points.length - 2;
    if (edge.labelSeg === "first") bestIndex = 0;
    const [x1, y1] = points[bestIndex];
    const [x2, y2] = points[bestIndex + 1];
    const t = edge.labelAt ?? 0.5;
    const lx = edge.labelX ?? x1 + (x2 - x1) * t;
    const ly = edge.labelY ?? y1 + (y2 - y1) * t + (edge.labelYOffset || 0);
    const lines = [].concat(edge.label);
    const labelClass = edge.blocked ? "elabel blocked" : "elabel";
    const w = Math.max(...lines.map((line) => textWidth(line, false))) + 14;
    const h = lines.length * 16 + 6;
    edge.box = [lx - w / 2, ly - h / 2, lx + w / 2, ly + h / 2];
    label = `<g class="${labelClass}"><rect x="${lx - w / 2}" y="${ly - h / 2}" width="${w}" height="${h}" rx="5"/>` +
      lines.map((line, index) => `<text x="${lx}" y="${ly - h / 2 + 16 + index * 16}">${esc(line)}</text>`).join("") + "</g>";
  }
  return { path: `<path class="${classes}" d="${d}" ${markers}/>`, label, points, box: edge.box };
}

function renderZone(nodes, zone) {
  const members = zone.nodes.map((key) => nodes[key]);
  const pad = zone.pad ?? 20;
  const x = zone.x ?? Math.min(...members.map((n) => n.x)) - pad;
  const y = zone.y ?? Math.min(...members.map((n) => n.y)) - pad - 22;
  const right = zone.right ?? Math.max(...members.map((n) => n.x + n.w)) + pad;
  const bottom = zone.bottom ?? Math.max(...members.map((n) => n.y + n.h)) + pad;
  return `<g class="zone ${zone.kind || ""}"><rect x="${x}" y="${y}" width="${right - x}" height="${bottom - y}" rx="12"/>` +
    `<text x="${x + 14}" y="${y + 20}">${esc(zone.title)}</text></g>`;
}

let diagramCount = 0;
function render(spec) {
  diagramCount += 1;
  const id = `hd${diagramCount}`;
  const nodes = {};
  for (const [key, node] of Object.entries(spec.nodes)) nodes[key] = makeNode(node);
  if (spec.align) spec.align(nodes);
  const edges = (spec.edges || []).map((edge) => renderEdge(nodes, { ...edge, markerId: id }));
  const zones = (spec.zones || []).map((zone) => renderZone(nodes, zone)).join("");
  const extra = spec.extra ? spec.extra(nodes) : "";
  const edgeX = edges.flatMap((edge) => [...edge.points.map((point) => point[0]), ...(edge.box ? [edge.box[0], edge.box[2]] : [])]);
  const edgeY = edges.flatMap((edge) => [...edge.points.map((point) => point[1]), ...(edge.box ? [edge.box[1], edge.box[3]] : [])]);
  const allX = [...Object.values(nodes).flatMap((n) => [n.x, n.x + n.w]), ...edgeX];
  const allY = [...Object.values(nodes).flatMap((n) => [n.y, n.y + n.h]), ...edgeY];
  const width = spec.width ?? Math.max(...allX) + 24;
  const height = spec.height ?? Math.max(...allY) + 24;
  const defs = `<defs>
    <marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="arrow" d="M0 0 L10 5 L0 10 z"/></marker>
    <marker id="${id}x" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="11" markerHeight="11" orient="auto"><path class="cross" d="M1 1 L9 9 M9 1 L1 9"/></marker>
    <marker id="${id}s" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="arrow" d="M10 0 L0 5 L10 10 z"/></marker>
  </defs>`;
  return `<svg class="hd" viewBox="0 0 ${width} ${height}" style="max-width:${width}px" role="img" aria-label="${esc(spec.label)}">${defs}${zones}` +
    `${edges.map((edge) => edge.path).join("")}${Object.values(nodes).map(renderNode).join("")}${extra}${edges.map((edge) => edge.label).join("")}</svg>`;
}


module.exports = { render };
