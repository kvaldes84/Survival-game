import * as THREE from "three";
import { GAME_CONFIG } from "../config.js";

export class PlayerController {
  constructor(input, object, world) {
    this.input = input;
    this.object = object;
    this.world = world;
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
      this.object.rotation.y = Math.atan2(this.direction.x, this.direction.z);
    }
    const edge = GAME_CONFIG.world.size / 2 - 2;
    this.object.position.x = THREE.MathUtils.clamp(this.object.position.x, -edge, edge);
    this.object.position.z = THREE.MathUtils.clamp(this.object.position.z, -edge, edge);
    this.object.position.y = this.world.heightAt(this.object.position.x, this.object.position.z) + 0.55;
  }
  dispose() {}
}
