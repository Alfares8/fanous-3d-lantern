import { buildLantern, type LanternConfig } from '@fanous/core';
import { gsap } from 'gsap';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  CanvasTexture,
  Color,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createLanternModel, disposeGeometries } from './lanternModel.ts';
import { GLASS_LOOK, METAL_LOOK } from './looks.ts';
import { createMaterials, type LanternMaterials } from './materials.ts';
import { createRoom } from './room.ts';

export const VIEWS = ['lantern', 'wall', 'detail'] as const;
export type View = (typeof VIEWS)[number];

const LIGHT_POWER = 120;
const GLASS_GLOW = 0.95;
const IDLE_SPEED = 0.07;
/** Below this frame rate the shadows are drawn with a quarter of the pixels. */
const SMOOTH_FPS = 45;
const FRAMES_TO_JUDGE = 60;

/**
 * Owns everything WebGL. React only tells it what to show, never how. All motion goes
 * through GSAP, so it can be shortened to nothing for people who prefer less movement.
 */
export class LanternScene {
  readonly #renderer: WebGLRenderer;
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(40, 1, 0.1, 60);
  readonly #controls: OrbitControls;
  readonly #light = new PointLight('#ffb25e', 0, 0, 1.7);
  readonly #flame = createFlame();
  readonly #halo = createHalo();
  readonly #turntable = new Group();
  readonly #resize: ResizeObserver;
  readonly #still: boolean;

  #materials: LanternMaterials;
  #model: Group | null = null;
  #config: LanternConfig;
  #lit = true;
  #spin = { boost: 0 };
  #level = { value: 0 };
  #lastFrame = 0;
  #judged = { frames: 0, seconds: 0 };

  constructor(canvas: HTMLCanvasElement, config: LanternConfig, options: { still: boolean }) {
    this.#still = options.still;
    this.#config = config;

    this.#renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.#renderer.toneMapping = ACESFilmicToneMapping;
    this.#renderer.toneMappingExposure = 1.05;
    this.#renderer.shadowMap.enabled = true;

    this.#materials = createMaterials(config.metal, config.glass, this.#createReflections());
    this.#scene.background = new Color('#141b3d');
    this.#scene.add(createRoom(), new HemisphereLight('#5468c0', '#2a3470', 1.15), this.#turntable);

    const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.#light.castShadow = true;
    this.#light.shadow.mapSize.setScalar(smallScreen ? 1024 : 2048);
    this.#light.shadow.camera.near = 0.08;
    this.#light.shadow.bias = -0.0008;
    this.#light.shadow.radius = 3.2;
    this.#scene.add(this.#light, this.#flame, this.#halo);

    this.#controls = new OrbitControls(this.#camera, canvas);
    this.#controls.enableDamping = true;
    this.#controls.enablePan = false;
    this.#controls.enableZoom = false;
    this.#controls.minPolarAngle = Math.PI * 0.32;
    this.#controls.maxPolarAngle = Math.PI * 0.6;
    this.#controls.minAzimuthAngle = -0.7;
    this.#controls.maxAzimuthAngle = 0.7;
    // One finger must still scroll the page on a phone; sideways drags turn the lantern.
    canvas.style.touchAction = 'pan-y';

    this.#rebuild();
    this.setView('lantern', true);
    this.#tintLight();
    this.#applyLight();
    this.#ignite();

    this.#resize = new ResizeObserver(() => this.#fit());
    this.#resize.observe(canvas);
    this.#fit();
    this.#renderer.setAnimationLoop((time) => this.#frame(time));
  }

  setConfig(next: LanternConfig): void {
    const previous = this.#config;
    this.#config = next;
    if (next.metal !== previous.metal) this.#fadeMetal();
    if (next.glass !== previous.glass) this.#fadeGlass();
    const reshaped = next.sides !== previous.sides || next.pattern !== previous.pattern || next.size !== previous.size;
    if (reshaped) this.#reshape();
  }

  setLit(lit: boolean): void {
    if (lit === this.#lit) return;
    this.#lit = lit;
    gsap.killTweensOf(this.#level);
    if (lit) this.#ignite();
    else gsap.to(this.#level, { value: 0, duration: this.#seconds(0.7), ease: 'power2.out', onUpdate: () => this.#applyLight() });
  }

  setView(view: View, immediately = false): void {
    const { position, target } = this.#shot(view);
    const duration = immediately ? 0 : this.#seconds(1.8);
    this.#controls.enabled = false;
    const motion = { duration, ease: 'power3.inOut', overwrite: true };
    gsap.to(this.#camera.position, { ...position, ...motion });
    gsap.to(this.#controls.target, { ...target, ...motion, onComplete: () => void (this.#controls.enabled = true) });
  }

  dispose(): void {
    this.#renderer.setAnimationLoop(null);
    gsap.killTweensOf([this.#level, this.#spin, this.#camera.position, this.#controls.target]);
    this.#resize.disconnect();
    this.#controls.dispose();
    if (this.#model) disposeGeometries(this.#model);
    this.#renderer.dispose();
  }

  #seconds = (duration: number): number => (this.#still ? 0 : duration);

  /** Camera position for each view; portrait screens need more distance. */
  #shot(view: View): { position: Vector3; target: Vector3 } {
    const portrait = this.#camera.aspect < 0.95;
    switch (view) {
      case 'lantern':
        return { position: new Vector3(1.6, 0.5, portrait ? 11.2 : 10.2), target: new Vector3(0, 0.72, 0) };
      case 'wall':
        return { position: new Vector3(4.6, 0.9, portrait ? 11.4 : 9.8), target: new Vector3(-3.1, 0.5, -4) };
      case 'detail':
        return { position: new Vector3(0.9, 0.25, portrait ? 5.2 : 4.3), target: new Vector3(0, 0, 0) };
    }
  }

  #rebuild(): void {
    if (this.#model) {
      this.#turntable.remove(this.#model);
      disposeGeometries(this.#model);
    }
    const lantern = buildLantern(this.#config);
    this.#model = createLanternModel(lantern, this.#config.sides, this.#materials);
    this.#turntable.add(this.#model);
  }

  /** Dims the flame, swaps the metal during the fastest part of a turn, then recovers. */
  #reshape(): void {
    if (this.#still) return this.#rebuild();
    const level = this.#lit ? 1 : 0;
    gsap.killTweensOf([this.#spin, this.#level]);
    gsap
      .timeline({ onUpdate: () => this.#applyLight() })
      .to(this.#spin, { boost: 9, duration: 0.34, ease: 'power2.in' }, 0)
      .to(this.#level, { value: level * 0.12, duration: 0.34, ease: 'power2.in' }, 0)
      .call(() => this.#rebuild())
      .to(this.#spin, { boost: 0, duration: 1.1, ease: 'power3.out' })
      .to(this.#level, { value: level, duration: 0.8, ease: 'power2.out' }, '<');
  }

  #ignite(): void {
    if (this.#still) {
      this.#level.value = 1;
      return this.#applyLight();
    }
    gsap
      .timeline({ onUpdate: () => this.#applyLight() })
      .to(this.#level, { value: 0.5, duration: 0.1, ease: 'power4.out' })
      .to(this.#level, { value: 0.14, duration: 0.16 })
      .to(this.#level, { value: 0.72, duration: 0.12 })
      .to(this.#level, { value: 0.4, duration: 0.2 })
      .to(this.#level, { value: 1, duration: 1.3, ease: 'power2.out' });
  }

  #applyLight(): void {
    const level = this.#level.value;
    this.#light.intensity = LIGHT_POWER * level;
    this.#materials.glass.emissiveIntensity = GLASS_GLOW * level;
    this.#flame.scale.setScalar(Math.max(level, 0.001));
    this.#halo.material.opacity = 0.5 * level;
  }

  #tintLight(): void {
    const { light } = GLASS_LOOK[this.#config.glass];
    this.#light.color.set(light);
    this.#halo.material.color.set(light);
  }

  #fadeGlass(): void {
    const look = GLASS_LOOK[this.#config.glass];
    const pane = new Color(look.color);
    const light = new Color(look.light);
    const motion = { duration: this.#seconds(0.8), ease: 'power1.inOut' };
    const { glass } = this.#materials;
    gsap.to(glass.color, { r: pane.r, g: pane.g, b: pane.b, ...motion });
    gsap.to(glass.emissive, { r: pane.r, g: pane.g, b: pane.b, ...motion });
    for (const target of [this.#light.color, this.#halo.material.color]) {
      gsap.to(target, { r: light.r, g: light.g, b: light.b, ...motion });
    }
  }

  #fadeMetal(): void {
    const look = METAL_LOOK[this.#config.metal];
    const color = new Color(look.color);
    const motion = { duration: this.#seconds(0.8), ease: 'power1.inOut' };
    const { metal } = this.#materials;
    gsap.to(metal.color, { r: color.r, g: color.g, b: color.b, ...motion });
    gsap.to(metal, { roughness: look.roughness, ...motion });
  }

  #createReflections() {
    const generator = new PMREMGenerator(this.#renderer);
    const { texture } = generator.fromScene(new RoomEnvironment(), 0.04);
    generator.dispose();
    return texture;
  }

  #fit(): void {
    const { clientWidth: width, clientHeight: height } = this.#renderer.domElement;
    if (width === 0 || height === 0) return;
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 600 ? 1.75 : 2));
    this.#renderer.setSize(width, height, false);
    this.#camera.aspect = width / height;
    this.#camera.updateProjectionMatrix();
  }

  /** Six shadow views per frame are the expensive part, so slow devices get smaller ones. */
  #adaptQuality(seconds: number): void {
    const { shadow } = this.#light;
    if (shadow.mapSize.x <= 1024 || this.#judged.frames >= FRAMES_TO_JUDGE) return;
    this.#judged.frames += 1;
    this.#judged.seconds += seconds;
    if (this.#judged.frames < FRAMES_TO_JUDGE || FRAMES_TO_JUDGE / this.#judged.seconds >= SMOOTH_FPS) return;
    shadow.mapSize.setScalar(1024);
    shadow.map?.dispose();
    shadow.map = null;
  }

  #frame(time: number): void {
    const seconds = Math.min((time - this.#lastFrame) / 1000, 0.05);
    this.#lastFrame = time;
    this.#adaptQuality(seconds);
    if (!this.#still) {
      this.#turntable.rotation.y += (IDLE_SPEED + this.#spin.boost) * seconds;
      // A candle is never quite steady.
      const flicker = 1 + Math.sin(time * 0.011) * 0.012 + Math.sin(time * 0.027) * 0.009;
      this.#light.intensity = LIGHT_POWER * this.#level.value * flicker;
    }
    if (this.#controls.enabled) this.#controls.update();
    else this.#camera.lookAt(this.#controls.target);
    this.#renderer.render(this.#scene, this.#camera);
  }
}

function createFlame(): Mesh<SphereGeometry, MeshBasicMaterial> {
  const flame = new Mesh(new SphereGeometry(0.13, 20, 16).scale(1, 1.9, 1), new MeshBasicMaterial({ color: '#fff3d6' }));
  flame.renderOrder = 0;
  return flame;
}

/** Glow around the flame, cheaper than a full bloom pass and just as soft. */
function createHalo(): Sprite {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.16)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const halo = new Sprite(new SpriteMaterial({ map: new CanvasTexture(canvas), blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }));
  halo.scale.setScalar(5.4);
  halo.renderOrder = 2;
  return halo;
}
