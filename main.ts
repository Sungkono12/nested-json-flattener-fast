// Fast nested-JSON flattener: dotted keys, arrays as compact JSON,
// RFC 4180 quoting, lexicographic header, input row order preserved.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

function solve(text) {
  const data = JSON.parse(text);
  const rows = Array.isArray(data) ? data : [data];
  const cols = new Set();
  const flat = new Array(rows.length);
  for (let r = 0; r < rows.length; r++) {
    const out = Object.create(null);
    const stack = [[rows[r], ""]];
    while (stack.length) {
      const [v, prefix] = stack.pop();
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        const keys = Object.keys(v);
        for (let i = keys.length - 1; i >= 0; i--) {
          const k = keys[i];
          stack.push([v[k], prefix ? prefix + "." + k : k]);
        }
      } else if (prefix) {
        out[prefix] = v;
        cols.add(prefix);
      }
    }
    flat[r] = out;
  }
  const header = [...cols].sort();
  const width = header.length;
  const lines = [header.map(quote).join(",")];
  for (const row of flat) {
    const cells = new Array(width);
    for (let i = 0; i < width; i++) {
      const v = row[header[i]];
      cells[i] = v === undefined || v === null ? ""
        : quote(Array.isArray(v) ? JSON.stringify(v) : String(v));
    }
    lines.push(cells.join(","));
  }
  return lines.join("\n") + "\n";
}
function quote(s) {
  return s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")
    ? '"' + s.replaceAll('"', '""') + '"' : s;
}
try {
  for (const f of readdirSync("/input")) {
    if (f.endsWith(".in"))
      writeFileSync("/output/" + f.slice(0, -3) + ".out",
        solve(readFileSync("/input/" + f, "utf8")));
  }
} catch {
  process.stdout.write(solve(readFileSync(0, "utf8")));
}
