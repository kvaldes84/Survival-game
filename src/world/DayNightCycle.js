export class DayNightCycle {
  constructor({ dayLengthSeconds = 1200, startTime = 0.35 } = {}) {
    this.dayLengthSeconds = dayLengthSeconds;
    this.time = startTime;
  }
  update(delta) {
    this.time = (this.time + delta / this.dayLengthSeconds) % 1;
    return this.time;
  }
  get hour() { return this.time * 24; }
}
