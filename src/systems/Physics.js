export class Physics {
  // Central place for fixed-step simulation and collision integration.
  constructor({ fixedStep = 1 / 60, maxSubSteps = 5 } = {}) {
    this.fixedStep = fixedStep;
    this.maxSubSteps = maxSubSteps;
    this.accumulator = 0;
  }
  step(delta, simulate) {
    this.accumulator += Math.min(delta, 0.1);
    let steps = 0;
    while (this.accumulator >= this.fixedStep && steps < this.maxSubSteps) {
      simulate(this.fixedStep);
      this.accumulator -= this.fixedStep;
      steps++;
    }
  }
}
