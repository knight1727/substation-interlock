// The equipment. Every switch knows its own safety rule, so a new kind of switch needs no change elsewhere.
export class Device { #name; constructor(name) { if (new.target === Device) throw new TypeError('Device is abstract'); this.#name = name; } get name() { return this.#name; } }
export class Section extends Device { constructor(name, role = 'part') { super(name); this.role = role; } } // a piece of conductor: 'source', 'load' or 'part'
export class Switch extends Device {
  #closed; #a; #b;
  constructor(name, a, b, closed = false) { super(name); if (new.target === Switch) throw new TypeError('Switch is abstract'); this.#a = a; this.#b = b; this.#closed = closed; }
  get a() { return this.#a; } get b() { return this.#b; } get closed() { return this.#closed; }
  // Returns null if the operation is safe, or the reason why it is refused.
  refuse(net) { return this.closed ? this.refuseOpen(net) : this.refuseClose(net); }
  refuseOpen() { return null; } refuseClose() { return null; }
  // Only a yard may move a switch, and it must show the permit that it got when it was built.
  move(permit) { if (!permit || !permit.allows(this)) throw new Error(`${this.name} can only be moved by its yard`); this.#closed = !this.#closed; }
}
const joinsEarth = (s, net) => (net.live(s.a) && net.earthed(s.b)) || (net.live(s.b) && net.earthed(s.a));
export class Breaker extends Switch { get kind() { return 'breaker'; } refuseClose(net) { return joinsEarth(this, net) ? 'it would connect a live part to earth' : null; } }
export class Isolator extends Switch { // cannot interrupt or make a load current
  get kind() { return 'isolator'; }
  refuseClose(net) { if (joinsEarth(this, net)) return 'it would connect a live part to earth'; if (net.joined(this.a, this.b, this)) return null; return net.carries(this.a, this) && net.carries(this.b, this) ? 'it would switch load current' : null; }
  refuseOpen(net) { if (net.joined(this.a, this.b, this)) return null; return net.carries(this.a, this) && net.carries(this.b, this) ? 'it carries load current' : null; }
}
export class EarthSwitch extends Switch { constructor(name, a, closed) { super(name, a, null, closed); } get kind() { return 'earth'; } refuseClose(net) { return net.live(this.a) ? 'the part is live' : null; } }
