import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import * as THREE from 'three';

/**
 * AssetLoader — loads the museum model and its HDR environment with
 * real progress reporting. If Museum.glb / background.exr aren't
 * present yet (no scan has been uploaded), this resolves with
 * `gltf: null` / `envTexture: null` instead of throwing — Museum.js
 * then falls back to the built-in procedural gallery so the
 * experience always runs.
 *
 * Swap-in point: drop real files in as public/models/Museum.glb,
 * public/models/Collision.glb, public/models/background.exr —
 * nothing else in the project needs to change.
 */
const MODEL_PATH = '../../public/models/Museum.glb';
const COLLISION_PATH = '../../public/models/Collision.glb';
const ENV_PATH = '../../public/models/background.exr';

export class MuseumAssetLoader {
    constructor() {
        this.manager = new THREE.LoadingManager();

        this.dracoLoader = new DRACOLoader();
        this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

        this.gltfLoader = new GLTFLoader(this.manager);
        this.gltfLoader.setDRACOLoader(this.dracoLoader);

        this.exrLoader = new EXRLoader(this.manager);
    }

    /**
     * @param {(fraction: number, label: string) => void} onProgress
     *   fraction is 0..1 across the model and the environment map.
     */
    async loadAll(onProgress = () => {}) {
        const weights = { model: 0.65, collision: 0.15, env: 0.2 };
        let modelProgress = 0;
        let collisionProgress = 0;
        let envProgress = 0;

        const report = () => {
            const total = modelProgress * weights.model + collisionProgress * weights.collision + envProgress * weights.env;
            onProgress(total);
        };

        const model = await new Promise((resolve) => {
            this.gltfLoader.load(
                MODEL_PATH,
                (gltf) => { modelProgress = 1; report(); resolve(gltf); },
                (xhr) => {
                    if (xhr.total) modelProgress = xhr.loaded / xhr.total;
                    report();
                },
                () => { modelProgress = 1; report(); resolve(null); }
            );
        });

        // Collision.glb is optional — if it's not there, Museum.js
        // falls back to using the visible model's own meshes.
        const collisionGltf = model
            ? await new Promise((resolve) => {
                this.gltfLoader.load(
                    COLLISION_PATH,
                    (gltf) => { collisionProgress = 1; report(); resolve(gltf); },
                    (xhr) => {
                        if (xhr.total) collisionProgress = xhr.loaded / xhr.total;
                        report();
                    },
                    () => { collisionProgress = 1; report(); resolve(null); }
                );
            })
            : (collisionProgress = 1, report(), null);

        const envTexture = await new Promise((resolve) => {
            this.exrLoader.load(
                ENV_PATH,
                (texture) => { envProgress = 1; report(); resolve(texture); },
                (xhr) => {
                    if (xhr.total) envProgress = xhr.loaded / xhr.total;
                    report();
                },
                () => { envProgress = 1; report(); resolve(null); }
            );
        });

        if (envTexture) envTexture.mapping = THREE.EquirectangularReflectionMapping;

        return { gltf: model, collisionGltf, envTexture };
    }

    dispose() {
        this.dracoLoader.dispose();
    }
}
