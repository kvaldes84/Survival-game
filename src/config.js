export const GAME_CONFIG = Object.freeze({
  title: "Survival",
  instance: { durationSeconds: 600 },
  renderer: { antialias: true, pixelRatioLimit: 1.5 },
  world: { size: 72, voxelSize: 1, seedRange: 2147483647 },
  player: { moveSpeed: 5.2, sprintMultiplier: 1.55, interactionRange: 3.2 },
  survival: {
    maxStat: 100,
    hungerDrainPerSecond: 0.012,
    thirstDrainPerSecond: 0.02,
    nightExposureDamagePerSecond: 0.22,
    shelterProtectionRadius: 5,
    fireProtectionRadius: 7
  }
});
