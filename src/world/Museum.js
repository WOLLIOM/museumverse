import * as THREE from 'three';
import { MuseumAssetLoader } from '../core/AssetLoader.js';
import { EXHIBITS } from '../data/exhibits.js';
import { buildProceduralMuseum, buildProceduralEnvTexture } from './ProceduralMuseum.js';

/**
 * Museum — loads Museum.glb if present; otherwise generates the
 * built-in procedural gallery (ProceduralMuseum.js) so the experience
 * always runs, even before a real 3D scan exists. Exposes everything
 * main.js needs: the model, collision meshes, ground height,
 * footprint bounds, and the exhibit hotspot system.
 *
 * ── Swapping in your real museum later ──
 * 1. Replace models/Museum.glb with your model — the procedural
 *    fallback stops being used automatically.
 * 2. Drop your real Collision.glb in as models/Collision.glb.
 * 3. Edit the collection in src/data/exhibits.js with real pieces.
 */
export class Museum {
    constructor(scene, renderer, isMobile = false) {
        this.scene = scene;
        this.renderer = renderer;
        this.isMobile = isMobile;
        this.loader = new MuseumAssetLoader();

        this.model = null;
        this.collisionModel = null;
        this.groundY = 0;
        this.collisionMeshes = [];
        this.bounds = { center: { x: 0, z: 0 }, size: { width: 20, depth: 20 } };

        this.exhibits = [];
        this.exhibitMarkers = [];
        this.proximityDistance = 2.6;
        this.activeExhibit = null;
        this.onExhibitChange = null; // set by main.js
        this.usingProcedural = false;
    }

    async load(onProgress) {
        const { gltf, collisionGltf, envTexture } = await this.loader.loadAll(onProgress);

        if (gltf) {
            this.model = gltf.scene;
            this.model.traverse((child) => {
                if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; }
            });
            this.scene.add(this.model);

            if (collisionGltf) {
                this.collisionModel = collisionGltf.scene;
                this.collisionModel.visible = false;
                this.scene.add(this.collisionModel);
            }

            this.computeBoundsFromModel();
            this.computeCollisionMeshes();
        } else {
            // ── No Museum.glb yet: build the procedural gallery ──
            this.usingProcedural = true;
            const built = buildProceduralMuseum(EXHIBITS);
            this.model = built.model;
            this.scene.add(this.model);
            this.groundY = built.groundY;
            this.bounds = built.bounds;
            this.collisionMeshes = built.collisionMeshes;
            this.exhibits = EXHIBITS.map((ex, i) => ({ ...ex, position: built.exhibitPositions[i].position }));
        }

        this.createExhibitMarkers();

        const finalEnv = envTexture || buildProceduralEnvTexture();
        return { model: this.model, envTexture: finalEnv };
    }

    computeBoundsFromModel() {
        const box = new THREE.Box3().setFromObject(this.model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        this.groundY = box.min.y;
        this.bounds = {
            center: { x: center.x, z: center.z },
            size: { width: size.x, depth: size.z },
        };
        this.exhibits = layoutExhibitsOnFootprint(EXHIBITS, this.bounds);
    }

    computeCollisionMeshes() {
        const meshes = [];
        const source = this.collisionModel || this.model;
        source.traverse((child) => { if (child.isMesh) meshes.push(child); });
        let minY = Infinity;
        meshes.forEach((m) => {
            const box = new THREE.Box3().setFromObject(m);
            if (box.min.y < minY) minY = box.min.y;
        });
        meshes.forEach((m) => {
            const box = new THREE.Box3().setFromObject(m);
            if (Math.abs(box.min.y - minY) < 0.3 && (box.max.y - box.min.y) < 1) {
                m.userData.isGround = true;
            }
        });
        this.collisionMeshes = meshes;
    }

    createExhibitMarkers() {
        this.exhibits.forEach((exhibit) => {
            const ring = new THREE.Mesh(
                new THREE.RingGeometry(0.22, 0.3, 32),
                new THREE.MeshStandardMaterial({
                    color: 0xc9a15a, emissive: 0xc9a15a, emissiveIntensity: 0.6,
                    transparent: true, opacity: 0.85, side: THREE.DoubleSide,
                })
            );
            ring.position.copy(exhibit.position);
            ring.position.y = this.groundY + 1.35;
            ring.rotation.x = -Math.PI / 2;
            ring.userData = { exhibitId: exhibit.id };
            this.scene.add(ring);
            this.exhibitMarkers.push(ring);
        });
    }

    checkProximity(playerPosition) {
        let closest = null;
        let closestDist = Infinity;
        this.exhibits.forEach((exhibit) => {
            const d = playerPosition.distanceTo(exhibit.position);
            if (d < this.proximityDistance && d < closestDist) { closestDist = d; closest = exhibit; }
        });

        this.exhibitMarkers.forEach((marker) => {
            const isActive = closest && marker.userData.exhibitId === closest.id;
            marker.material.emissiveIntensity = isActive ? 1.2 : 0.6;
            marker.rotation.z += 0.006;
            marker.scale.setScalar(isActive ? 1.25 : 1);
        });

        const changed = closest?.id !== this.activeExhibit?.id;
        this.activeExhibit = closest;
        if (changed && this.onExhibitChange) this.onExhibitChange(closest);
    }
}

// Used only in the real-GLB path — spreads exhibits across whatever
// footprint the loaded model actually has.
function layoutExhibitsOnFootprint(list, bounds) {
    const margin = 1.6;
    const usableW = Math.max(bounds.size.width - margin * 2, 4);
    const usableD = Math.max(bounds.size.depth - margin * 2, 4);
    const cols = Math.ceil(Math.sqrt(list.length * (usableW / usableD)));
    const rows = Math.ceil(list.length / cols);
    const cellW = usableW / cols;
    const cellD = usableD / rows;

    return list.map((ex, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const jitterX = Math.sin(i * 12.9898) * 0.5 * cellW * 0.15;
        const jitterZ = Math.cos(i * 78.233) * 0.5 * cellD * 0.15;
        const x = bounds.center.x - usableW / 2 + cellW * (col + 0.5) + jitterX;
        const z = bounds.center.z - usableD / 2 + cellD * (row + 0.5) + jitterZ;
        return { ...ex, position: new THREE.Vector3(x, 1, z) };
    });
}
