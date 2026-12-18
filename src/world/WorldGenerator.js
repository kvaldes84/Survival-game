export class WorldGenerator {
  constructor(scene) { this.scene = scene; }
  // World generation will be deterministic from a saved seed once the world design is defined.
  generate(_seed = 1) { return this.scene; }
}
