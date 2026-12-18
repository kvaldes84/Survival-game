import { GAME_CONFIG } from "../config.js";

export class PlayerStats {
  constructor() {
    this.health = 100;
    this.hunger = 100;
    this.thirst = 100;
    this.stamina = 100;
    this.temperature = 100;
  }

  update(delta, { isNight = false, protectedFromCold = false } = {}) {
    this.hunger = Math.max(0, this.hunger - GAME_CONFIG.survival.hungerDrainPerSecond * delta);
    this.thirst = Math.max(0, this.thirst - GAME_CONFIG.survival.thirstDrainPerSecond * delta);
    this.stamina = Math.min(100, this.stamina + delta * 4);
    if (isNight && !protectedFromCold) {
      this.temperature = Math.max(0, this.temperature - delta * 0.8);
      if (this.temperature < 35) this.health = Math.max(0, this.health - GAME_CONFIG.survival.nightExposureDamagePerSecond * delta);
    } else {
      this.temperature = Math.min(100, this.temperature + delta * 1.2);
    }
    if (this.hunger <= 0 || this.thirst <= 0) this.health = Math.max(0, this.health - delta * 0.7);
  }

  consume(item) {
    if (item === "berries") this.hunger = Math.min(100, this.hunger + 18);
    if (item === "water") this.thirst = Math.min(100, this.thirst + 35);
  }
}
