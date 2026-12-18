import * as THREE from "three";
import { GAME_CONFIG } from "../config.js";

function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class WorldGenerator {
  constructor(scene) {
    this.scene = scene;
    this.resources = [];
    this.generatedObjects = [];
    this.seed = 1;
    this.isNight = false;
  }

  heightAt(x, z) {
    const wave = Math.sin((x + this.seed % 31) * 0.19) * 1.2 +
      Math.cos((z - this.seed % 23) * 0.16) * 1.1;
    const ridge = Math.sin((x + z) * 0.075) * 1.4;
    return Math.max(1, Math.min(4, Math.floor(2 + wave * 0.35 + ridge * 0.25)));
  }

  generate(seed = Math.floor(Math.random() * GAME_CONFIG.world.seedRange)) {
    this.clear();
    this.seed = seed >>> 0;
    const random = mulberry32(this.seed);
    this.isNight = random() < 0.78;
    const size = GAME_CONFIG.world.size;
    const half = size / 2;
    const cube = new THREE.BoxGeometry(1, 1, 1);
    const terrainMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    const terrain = new THREE.InstancedMesh(cube, terrainMaterial, size * size * 4);
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    let count = 0;
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        const height = this.heightAt(x - half, z - half);
        for (let y = 0; y < height; y++) {
          matrix.makeTranslation(x - half, y - 0.5, z - half);
          terrain.setMatrixAt(count, matrix);
          const variation = random() * 0.12;
          color.setRGB(0.20 + variation, 0.31 + variation, 0.16 + variation * 0.5);
          terrain.setColorAt(count, color);
          count++;
        }
      }
    }
    terrain.count = count;
    terrain.instanceMatrix.needsUpdate = true;
    if (terrain.instanceColor) terrain.instanceColor.needsUpdate = true;
    terrain.receiveShadow = true;
    this.scene.add(terrain);
    this.generatedObjects.push(terrain);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x59402b, roughness: 1 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: 0x244b35, roughness: 1 }),
      new THREE.MeshStandardMaterial({ color: 0x31583b, roughness: 1 }),
      new THREE.MeshStandardMaterial({ color: 0x3d6545, roughness: 1 })
    ];
    const trunkGeo = new THREE.BoxGeometry(0.8, 3.4, 0.8);
    const crownGeo = new THREE.BoxGeometry(3.4, 3.2, 3.4);
    for (let i = 0; i < 95; i++) {
      const x = Math.floor(random() * (size - 8)) - half + 4;
      const z = Math.floor(random() * (size - 8)) - half + 4;
      if (Math.hypot(x, z) < 7) continue;
      const groundY = this.heightAt(x, z) - 0.5;
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(x, groundY + 1.7, z);
      trunk.castShadow = true;
      this.scene.add(trunk);
      this.generatedObjects.push(trunk);
      const crown = new THREE.Mesh(crownGeo, leafMats[Math.floor(random() * leafMats.length)]);
      crown.position.set(x, groundY + 4, z);
      crown.scale.set(0.8 + random() * 0.35, 0.9 + random() * 0.4, 0.8 + random() * 0.35);
      crown.castShadow = true;
      this.scene.add(crown);
      this.generatedObjects.push(crown);
      this.resources.push({ type: "tree", item: "wood", amount: 4, object: trunk, label: "wood" });
    }

    const resourceDefs = [
      { type: "berry", count: 24, color: 0x8b2948, item: "berries", amount: 2 },
      { type: "stone", count: 28, color: 0x777d7c, item: "stone", amount: 2 },
      { type: "wood", count: 24, color: 0x8a613b, item: "wood", amount: 2 }
    ];
    for (const def of resourceDefs) {
      for (let i = 0; i < def.count; i++) {
        const x = Math.floor(random() * (size - 12)) - half + 6;
        const z = Math.floor(random() * (size - 12)) - half + 6;
        if (Math.hypot(x, z) < 6) continue;
        const geo = new THREE.BoxGeometry(def.type === "stone" ? 1.15 : 0.9, def.type === "berry" ? 0.8 : 0.7, 0.9);
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: def.color, roughness: 1 }));
        mesh.position.set(x, this.heightAt(x, z) - 0.05, z);
        mesh.castShadow = true;
        this.scene.add(mesh);
        this.generatedObjects.push(mesh);
        this.resources.push({ type: def.type, item: def.item, amount: def.amount, object: mesh, label: def.item });
      }
    }

    const water = new THREE.Mesh(
      new THREE.BoxGeometry(13, 0.18, 9),
      new THREE.MeshStandardMaterial({ color: 0x315e68, roughness: 0.3, metalness: 0.05 })
    );
    const waterX = half * 0.55;
    const waterZ = -half * 0.48;
    water.position.set(waterX, this.heightAt(waterX, waterZ) - 1.09, waterZ);
    this.scene.add(water);
    this.generatedObjects.push(water);
    this.water = water;
    return { seed: this.seed, isNight: this.isNight, resources: this.resources };
  }

  clear() {
    for (const object of this.generatedObjects) {
      this.scene.remove(object);
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    }
    this.generatedObjects = [];
    this.resources = [];
    this.water = null;
  }
}
