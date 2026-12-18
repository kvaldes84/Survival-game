export class InputManager {
  constructor() {
    this.keys = new Set();
    this.justPressed = new Set();
    this.previousKeys = new Set();
    this.onKeyDown = (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
      this.keys.add(event.key.toLowerCase());
    };
    this.onKeyUp = (event) => this.keys.delete(event.key.toLowerCase());
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.clear);
  }
  clear = () => { this.keys.clear(); this.previousKeys.clear(); this.justPressed.clear(); };
  update() {
    this.justPressed.clear();
    for (const key of this.keys) if (!this.previousKeys.has(key)) this.justPressed.add(key);
    this.previousKeys = new Set(this.keys);
  }
  isDown(key) { return this.keys.has(key.toLowerCase()); }
  wasPressed(key) { return this.justPressed.has(key.toLowerCase()); }
  dispose() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.clear);
  }
}
