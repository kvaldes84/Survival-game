import { GAME_CONFIG } from "../config.js";

export class PlayerStats {
  constructor() {
    this.health = 100;
    this.hunger = 100;
    this.thirst = 100;
    this.stamina = 100;
  }
  update(delta) {
    this.hunger = Math.max(0, this.hunger - GAME_CONFIG.survival.hungerDrainPerSecond * delta);
    this.thirst = Math.max(0, this.thirst - GAME_CONFIG.survival.thirstDrainPerSecond * delta);
  }
  clamp() {
    for (const key of ["health", "hunger", "thirst", "stamina"]) {
      this[key] = Math.min(GAME_CONFIG.survival.maxStat, Math.max(0, this[key]));
    }
  }
}
