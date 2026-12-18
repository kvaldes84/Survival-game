export const GAME_CONFIG = Object.freeze({
  title: "Survival",
  renderer: { antialias: true, pixelRatioLimit: 1.75 },
  world: { size: 500, groundSize: 500 },
  player: { moveSpeed: 5, sprintMultiplier: 1.65 },
  survival: { maxStat: 100, hungerDrainPerSecond: 0.015, thirstDrainPerSecond: 0.025 }
});
