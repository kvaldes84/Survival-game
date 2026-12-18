export class Health {
  constructor(max = 100) { this.max = max; this.value = max; }
  damage(amount) { this.value = Math.max(0, this.value - Math.max(0, amount)); return this.value; }
  heal(amount) { this.value = Math.min(this.max, this.value + Math.max(0, amount)); return this.value; }
  get isAlive() { return this.value > 0; }
}
