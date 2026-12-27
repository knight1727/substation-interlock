// A yard owns its sections and switches, answers questions about the network and tells listeners about changes.
import { EarthSwitch, Section, Switch } from './devices.js';
class Permit { #own; constructor(own) { this.#own = new Set(own); } allows(s) { return this.#own.has(s); } }
export class Yard {
  #permit; #listeners = new Set(); #sections; #switches; #groups = null;
  constructor(name, sections, switches) { this.name = name; this.#sections = Object.freeze([...sections]); this.#switches = Object.freeze([...switches]); if (!sections.every((s) => s instanceof Section) || !switches.every((s) => s instanceof Switch)) throw new TypeError('A yard needs sections and switches'); this.#permit = new Permit(switches); }
  get sections() { return this.#sections; } get switches() { return this.#switches; } find(name) { return [...this.#sections, ...this.#switches].find((d) => d.name === name); }
  onChange(f) { this.#listeners.add(f); return () => this.#listeners.delete(f); }
  // All sections that are connected to a section through closed switches; "without" is treated as open.
  reach(from, without = null) { const seen = new Set([from]), list = [from]; for (const s of list) for (const w of this.#switches) if (w !== without && w.closed && w.b) { const o = w.a === s ? w.b : w.b === s ? w.a : null; if (o && !seen.has(o)) { seen.add(o); list.push(o); } } return list; }
  #zone(s) { if (!this.#groups) { this.#groups = new Map(); for (const x of this.#sections) if (!this.#groups.has(x)) { const l = this.reach(x), z = { live: l.some((q) => q.role === 'source'), earthed: this.#switches.some((w) => w instanceof EarthSwitch && w.closed && l.includes(w.a)) }; for (const q of l) this.#groups.set(q, z); } } return this.#groups.get(s); }
  live(s) { return !!s && this.#zone(s).live; } earthed(s) { return !!s && this.#zone(s).earthed; }
  joined(a, b, without) { return this.reach(a, without).includes(b); }
  carries(s, without) { return this.reach(s, without).some((x) => x.role !== 'part'); } // a source or load is connected, so current could flow
  get danger() { return this.#sections.find((s) => this.live(s) && this.earthed(s)) ?? null; } get dark() { return this.#sections.filter((s) => s.role === 'load' && !this.live(s)); }
  operate(sw, { force = false } = {}) { const why = sw.refuse(this); if (why && !force) return why; sw.move(this.#permit); this.#groups = null; for (const f of this.#listeners) f(sw); return force ? why : null; }
  get state() { return this.#switches.reduce((a, s, i) => a | (s.closed << i), 0); }
  restore(state) { this.#switches.forEach((s, i) => { if (+s.closed !== (state >> i & 1)) s.move(this.#permit); }); this.#groups = null; }
}
// Finds the shortest safe switching order that ends in a state accepted by the goal. keep: loads that must stay supplied.
export function plan(yard, goal, { keep = [] } = {}) {
  const start = yard.state, from = new Map([[start, null]]), queue = [start]; let end = null;
  for (const state of queue) { yard.restore(state); if (goal(yard)) { end = state; break; } yard.switches.forEach((s, i) => { yard.restore(state); if (yard.operate(s)) return; const next = yard.state; if (from.has(next) || keep.some((l) => !yard.live(l))) return; from.set(next, [state, i]); queue.push(next); }); }
  yard.restore(start); if (end === null) return { steps: null, states: queue.length }; const steps = []; for (let s = end; from.get(s); s = from.get(s)[0]) steps.unshift(from.get(s)[1]); return { steps: steps.map((i) => yard.switches[i]), states: from.size };
}
// Safe to touch: the sections on both sides are dead and earthed.
export const worksafe = (sw) => (yard) => !sw.closed && [sw.a, sw.b].every((s) => !yard.live(s) && yard.earthed(s));
