import * as THREE from "three";
import { GAME_CONFIG } from "../config.js";
import { SceneManager } from "./SceneManager.js";
import { InputManager } from "./InputManager.js";
import { PlayerController } from "../player/PlayerController.js";
import { PlayerStats } from "../player/PlayerStats.js";
import { Inventory } from "../player/Inventory.js";
import { WorldGenerator } from "../world/WorldGenerator.js";
import { HUD } from "../ui/HUD.js";

export class Game {
  constructor({ mount, onReady }) {
    if (!mount) throw new Error("Game canvas mount element was not found.");
    this.mount = mount;
    this.onReady = onReady;
    this.running = false;
    this.lastTime = 0;
    this.remaining = GAME_CONFIG.instance.durationSeconds;
    this.input = new InputManager();
    this.sceneManager = new SceneManager(mount);
    this.player = new PlayerController(this.input, this.sceneManager.player, this.world);
    this.stats = new PlayerStats();
    this.inventory = new Inventory(24);
    this.world = new WorldGenerator(this.sceneManager.scene);
    this.hud = new HUD(this.stats, this.inventory, this);
    this.structures = [];
    this.completed = Number(localStorage.getItem("survival-completed-instances") || 0);
    this.ended = false;
    this.seed = Math.floor(Math.random() * GAME_CONFIG.world.seedRange);
    this.frame = this.frame.bind(this);
  }

  async start() {
    const world = this.world.generate(this.seed);
    this.isNight = world.isNight;
    this.sceneManager.setEnvironment(this.isNight);
    await this.sceneManager.initialize();
    this.sceneManager.resize();
    window.addEventListener("resize", this.handleResize);
    this.running = true;
    this.lastTime = performance.now();
    this.onReady?.();
    this.hud.prompt("WASD move · Shift sprint · E gather · 1 eat · 2 drink · Q campfire · T shelter");
    this.frame(this.lastTime);
  }

  handleResize = () => this.sceneManager.resize();

  nearestResource() {
    let nearest = null;
    let distance = GAME_CONFIG.player.interactionRange;
    for (const resource of this.world.resources) {
      if (resource.harvested) continue;
      const d = this.player.object.position.distanceTo(resource.object.position);
      if (d < distance) { nearest = resource; distance = d; }
    }
    return nearest;
  }

  interact() {
    const resource = this.nearestResource();
    if (!resource) { this.hud.prompt("Nothing nearby to gather."); return; }
    const item = resource.item;
    if (this.inventory.add({ id: item, stackLimit: 30 }, resource.amount)) {
      resource.harvested = true;
      resource.object.visible = false;
      this.hud.prompt("Gathered " + resource.amount + " " + item + ".");
    } else this.hud.prompt("Inventory full.");
  }

  build(kind) {
    const recipes = kind === "fire" ? { wood: 4 } : { wood: 10 };
    const slots = this.inventory.slots;
    const woodIndex = slots.findIndex((slot) => slot?.id === "wood" && slot.quantity >= recipes.wood);
    if (woodIndex < 0) { this.hud.prompt("Need " + recipes.wood + " wood to build " + kind + "."); return; }
    this.inventory.remove(woodIndex, recipes.wood);
    const p = this.player.object.position;
    const group = new THREE.Group();
    if (kind === "fire") {
      const logs = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.22), new THREE.MeshStandardMaterial({ color: 0x68452b }));
      logs.position.y = 0.1;
      const glow = new THREE.PointLight(0xff8b32, 3.2, 13);
      glow.position.y = 1.2;
      group.add(logs, glow);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 5), new THREE.MeshBasicMaterial({ color: 0xff9b36 }));
      flame.position.y = 0.65;
      group.add(flame);
      group.userData.kind = "fire";
    } else {
      const material = new THREE.MeshStandardMaterial({ color: 0x765638, roughness: 1 });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 4), material);
      floor.position.y = 0.05;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 4.5), material);
      roof.position.y = 2.5;
      const back = new THREE.Mesh(new THREE.BoxGeometry(4, 2.5, 0.2), material);
      back.position.set(0, 1.25, -2);
      const sideA = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 4), material);
      sideA.position.set(-2, 1.25, 0);
      const sideB = sideA.clone();
      sideB.position.x = 2;
      group.add(floor, roof, back, sideA, sideB);
      group.userData.kind = "shelter";
    }
    group.position.set(Math.round(p.x + 2), 0, Math.round(p.z));
    this.sceneManager.scene.add(group);
    this.structures.push(group);
    this.hud.prompt(kind === "fire" ? "Campfire built. Stay close for warmth." : "Shelter built. Take cover inside.");
  }

  useItem(id) {
    const index = this.inventory.slots.findIndex((slot) => slot?.id === id);
    if (index < 0) { this.hud.prompt("No " + id + " available."); return; }
    this.inventory.remove(index, 1);
    this.stats.consume(id);
    this.hud.prompt(id === "berries" ? "Ate berries." : "Drank water.");
  }

  isProtected() {
    const p = this.player.object.position;
    return this.structures.some((structure) => {
      const d = p.distanceTo(structure.position);
      const radius = structure.userData.kind === "fire"
        ? GAME_CONFIG.survival.fireProtectionRadius
        : GAME_CONFIG.survival.shelterProtectionRadius;
      return d < radius;
    });
  }

  finish(success, reason) {
    if (this.ended) return;
    this.ended = true;
    this.running = false;
    if (success) {
      this.completed += 1;
      localStorage.setItem("survival-completed-instances", String(this.completed));
    }
    const screen = document.querySelector("#end-screen");
    document.querySelector("#end-title").textContent = success ? "Instance survived" : "Run ended";
    document.querySelector("#end-message").textContent =
      reason + " Completed instances: " + this.completed + ". Seed: " + this.seed + ".";
    screen.hidden = false;
  }

  frame(now) {
    if (!this.running) return;
    const elapsed = Math.max(0, (now - this.lastTime) / 1000);
    const delta = Math.min(elapsed, 0.05);
    this.lastTime = now;
    this.remaining = Math.max(0, this.remaining - elapsed);
    this.input.update();
    this.player.update(delta);

    if (this.input.wasPressed("e")) this.interact();
    if (this.input.wasPressed("q")) this.build("fire");
    if (this.input.wasPressed("t")) this.build("shelter");
    if (this.input.wasPressed("1")) this.useItem("berries");
    if (this.input.wasPressed("2")) this.useItem("water");

    const p = this.player.object.position;
    const nearWater = Math.abs(p.x - this.world.water.position.x) < 7 &&
      Math.abs(p.z - this.world.water.position.z) < 5;
    if (this.input.wasPressed("r") && nearWater) {
      this.inventory.add({ id: "water", stackLimit: 10 }, 1);
      this.hud.prompt("Collected fresh water.");
    }
    this.stats.update(delta, { isNight: this.isNight, protectedFromCold: this.isProtected() });
    this.sceneManager.followPlayer();
    this.hud.update();

    if (this.stats.health <= 0) this.finish(false, "You did not survive the conditions.");
    else if (this.remaining <= 0) this.finish(true, "You survived the 10-minute instance.");
    else this.sceneManager.render();

    if (this.running) requestAnimationFrame(this.frame);
  }

  dispose() {
    this.running = false;
    window.removeEventListener("resize", this.handleResize);
    this.input.dispose();
    this.player.dispose();
    this.sceneManager.dispose();
  }
}
