// Checks every reachable state, plans maintenance, and compares with switching without rules. Writes report/results.json.
import { writeFileSync } from 'node:fs'; import { LAYOUTS, build } from '../src/layouts.js'; import { plan, worksafe } from '../src/yard.js';
let s = 4; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rows = LAYOUTS.map((l, i) => {
  const y = build(i), first = y.state, t0 = performance.now(), seen = new Set([first]), q = [first]; let tried = 0, refused = 0, danger = 0; const n = y.switches.length;
  for (const st of q) for (const w of y.switches) { y.restore(st); tried++; if (y.operate(w)) { refused++; continue; } if (!seen.has(y.state)) { if (y.danger) danger++; seen.add(y.state); q.push(y.state); } } const ms = performance.now() - t0;
  const runs = 2000, steps = 10; let bad = 0, arcs = 0; for (let k = 0; k < runs; k++) { y.restore(first); let hit = false; for (let j = 0; j < steps && !hit; j++) { const why = y.operate(y.switches[Math.floor(r() * n)], { force: true }); if (why) hit = true; } bad += hit; }
  y.restore(first); const loads = y.sections.filter((x) => x.role === 'load'), plans = y.switches.filter((w) => w.kind === 'breaker').map((w) => { const a = plan(y, worksafe(w), { keep: loads }), b = a.steps ? a : plan(y, worksafe(w)); return { name: w.name, keep: !!a.steps, steps: b.steps?.map((x) => x.name) ?? null }; });
  return { name: l.name, switches: n, all: 2 ** n, reached: seen.size, tried, refused, danger, ms: Math.round(ms), bad: bad / runs, plans };
});
writeFileSync('report/results.json', JSON.stringify(rows)); console.table(rows.map(({ plans, ...x }) => x)); rows.forEach((x) => console.log(x.name, x.plans.map((p) => `${p.name} ${p.keep ? 'supplied' : 'off'}: ${p.steps?.join(' ')}`).join(' | ')));
