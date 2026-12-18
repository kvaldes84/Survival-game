import { SceneManager } from "./SceneManager.js";
import { InputManager } from "./InputManager.js";
import { PlayerController } from "../player/PlayerController.js";
import { PlayerStats } from "../player/PlayerStats.js";
import { HUD } from "../ui/HUD.js";

export class Game {
  constructor({ mount, onReady }) {
    if (!mount) throw new Error("Game canvas mount element was not found.");
    this.mount = mount;
    this.onReady = onReady;
    this.running = false;
    this.lastTime = 0;
    this.input = new InputManager();
    this.sceneManager = new SceneManager(mount);
    this.player = new PlayerController(this.input, this.sceneManager.scene);
    this.stats = new PlayerStats();
    this.hud = new HUD(this.stats);
    this.frame = this.frame.bind(this);
  }

  async start() {
    await this.sceneManager.initialize();
    this.sceneManager.resize();
    window.addEventListener("resize", this.handleResize);
    this.running = true;
    this.lastTime = performance.now();
    this.onReady?.();
    this.frame(this.lastTime);
  }

  handleResize = () => this.sceneManager.resize();

  frame(now) {
    if (!this.running) return;
    const delta = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.input.update();
    this.player.update(delta);
    this.stats.update(delta);
    this.hud.update();
    this.sceneManager.render();
    requestAnimationFrame(this.frame);
  }

  dispose() {
    this.running = false;
    window.removeEventListener("resize", this.handleResize);
    this.input.dispose();
    this.player.dispose();
    this.sceneManager.dispose();
  }
}
