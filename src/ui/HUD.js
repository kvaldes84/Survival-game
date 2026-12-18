export class HUD {
  constructor(stats, inventory, instance) {
    this.stats = stats;
    this.inventory = inventory;
    this.instance = instance;
    this.elements = {
      health: document.querySelector("#health-value"),
      hunger: document.querySelector("#hunger-value"),
      thirst: document.querySelector("#thirst-value"),
      stamina: document.querySelector("#stamina-value"),
      temperature: document.querySelector("#temperature-value"),
      timer: document.querySelector("#instance-timer"),
      environment: document.querySelector("#environment-label"),
      inventory: document.querySelector("#inventory-summary"),
      prompt: document.querySelector("#interaction-prompt")
    };
  }

  update() {
    for (const key of ["health", "hunger", "thirst", "stamina", "temperature"]) {
      const element = this.elements[key];
      if (element) element.textContent = Math.round(this.stats[key]);
    }
    if (this.elements.timer) {
      const remaining = Math.max(0, Math.ceil(this.instance.remaining));
      this.elements.timer.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
    }
    if (this.elements.environment) this.elements.environment.textContent = this.instance.isNight ? "NIGHT" : "DAY";
    if (this.elements.inventory) {
      this.elements.inventory.textContent = this.inventory.slots.filter(Boolean)
        .map((item) => item.id + " ×" + item.quantity).join("   ") || "Empty";
    }
  }

  prompt(message = "") {
    if (this.elements.prompt) this.elements.prompt.textContent = message;
  }
}
