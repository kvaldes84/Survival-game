import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import { GAME_CONFIG } from "../config.js";

export class SceneManager {
  constructor(mount) {
    this.mount = mount;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9eafaa);
    this.scene.fog = new THREE.Fog(0x9eafaa, 70, 260);
    this.camera = new THREE.PerspectiveCamera(65, 1, 0.1, 1000);
    this.camera.position.set(0, 5, 10);
    this.renderer = new WebGPURenderer({
      antialias: GAME_CONFIG.renderer.antialias,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, GAME_CONFIG.renderer.pixelRatioLimit));
    this.renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    this.mount.appendChild(this.renderer.domElement);
    this.createEnvironment();
  }

  createEnvironment() {
    const hemi = new THREE.HemisphereLight(0xdce9e4, 0x59614a, 2.0);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffedcf, 2.5);
    sun.position.set(-40, 80, 25);
    this.scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(GAME_CONFIG.world.groundSize, GAME_CONFIG.world.groundSize),
      new THREE.MeshStandardMaterial({ color: 0x53634a, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const marker = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 1.0, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b9d76, roughness: 0.82 })
    );
    marker.position.set(0, 1.15, 0);
    marker.castShadow = true;
    this.scene.add(marker);
    this.playerPlaceholder = marker;
  }

  async initialize() {
    await this.renderer.init();
  }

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
