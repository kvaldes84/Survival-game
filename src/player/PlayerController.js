import * as THREE from "three";
import { GAME_CONFIG } from "../config.js";

export class PlayerController {
  constructor(input, scene) {
    this.input = input;
    this.object = scene.children.find((child) => child.isMesh && child.geometry?.type === "CapsuleGeometry");
    this.speed = GAME_CONFIG.player.moveSpeed;
    this.direction = new THREE.Vector3();
  }
  update(delta) {
    if (!this.object) return;
    const x = Number(this.input.isDown("d") || this.input.isDown("arrowright")) -
      Number(this.input.isDown("a") || this.input.isDown("arrowleft"));
    const z = Number(this.input.isDown("s") || this.input.isDown("arrowdown")) -
      Number(this.input.isDown("w") || this.input.isDown("arrowup"));
    this.direction.set(x, 0, z);
    if (this.direction.lengthSq() > 0) {
      this.direction.normalize();
      const sprint = this.input.isDown("shift") ? GAME_CONFIG.player.sprintMultiplier : 1;
      this.object.position.addScaledVector(this.direction, this.speed * sprint * delta);
    }
  }
  dispose() {}
}
