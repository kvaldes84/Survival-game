import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { GAME_CONFIG } from "../config.js";

export class SceneManager {
  constructor(mount) {
    this.mount = mount;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9eafaa);
    this.scene.fog = new THREE.Fog(0x9eafaa, 55, 190);
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
    this.renderer = new WebGPURenderer({ antialias: GAME_CONFIG.renderer.antialias, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GAME_CONFIG.renderer.pixelRatioLimit));
    this.renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    this.mount.appendChild(this.renderer.domElement);
    this.createEnvironment();
  }

  createEnvironment() {
    this.hemi = new THREE.HemisphereLight(0xdce9e4, 0x59614a, 1.8);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffedcf, 2.2);
    this.sun.position.set(-40, 80, 25);
    this.sun.castShadow = true;
    this.scene.add(this.sun);
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.15));

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(GAME_CONFIG.world.size, GAME_CONFIG.world.size),
      new THREE.MeshStandardMaterial({ color: 0x53634a, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.53;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const marker = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.42, 0.95, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b9d76, roughness: 0.82 })
    );
    marker.position.set(0, 1.05, 0);
    marker.castShadow = true;
    this.scene.add(marker);
    this.player = marker;
  }

  setEnvironment(isNight) {
    if (isNight) {
      this.scene.background.set(0x101a2b);
      this.scene.fog.color.set(0x182333);
      this.scene.fog.near = 24;
      this.scene.fog.far = 105;
      this.hemi.intensity = 0.42;
      this.sun.intensity = 0.12;
      this.sun.color.set(0x9bb5d6);
    } else {
      this.scene.background.set(0x9eafaa);
      this.scene.fog.color.set(0x9eafaa);
      this.scene.fog.near = 55;
      this.scene.fog.far = 190;
      this.hemi.intensity = 1.8;
      this.sun.intensity = 2.2;
      this.sun.color.set(0xffedcf);
    }
  }

  followPlayer() {
    const target = this.player.position;
    const desired = new THREE.Vector3(target.x + 7, target.y + 5, target.z + 9);
    this.camera.position.lerp(desired, 0.08);
    this.camera.lookAt(target.x, target.y + 0.8, target.z);
  }

  async initialize() { await this.renderer.init(); }
  resize() {
    const width = this.mount.clientWidth || window.innerWidth;
    const height = this.mount.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
  render() { this.renderer.render(this.scene, this.camera); }
  dispose() {
    this.renderer.dispose();
    this.mount.replaceChildren();
  }
}
