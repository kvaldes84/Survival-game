export class HUD {
  constructor(stats) {
    this.stats = stats;
    this.elements = {
      health: document.querySelector("#health-value"),
      hunger: document.querySelector("#hunger-value"),
      thirst: document.querySelector("#thirst-value"),
      stamina: document.querySelector("#stamina-value")
    };
  }
  update() {
    for (const [key, element] of Object.entries(this.elements)) {
      if (element) element.textContent = Math.round(this.stats[key]);
    }
  }
}
