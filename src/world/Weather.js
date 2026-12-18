export class Weather {
  constructor(scene) { this.scene = scene; this.current = "clear"; }
  set(condition) {
    this.current = condition;
    // Weather effects (precipitation, wind, visibility, audio) are added as separate systems.
  }
  update(_delta) {}
}
