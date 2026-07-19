import * as THREE from 'three';

/**
 * Gallery lighting: one dramatic key light (like light through tall
 * windows), a few warm accent spotlights (like exhibit spotlighting),
 * and just enough ambient/hemisphere fill that unlit corners read as
 * "dim gallery" rather than "pure black void".
 *
 * @param {THREE.Scene} scene
 * @param {{center:{x:number,z:number}, size:{width:number,depth:number}}} bounds
 * @param {boolean} isMobile
 */
export function setupLighting(scene, bounds, isMobile = false) {
    const center = bounds?.center ?? { x: 0, z: 0 };
    const size = bounds?.size ?? { width: 20, depth: 20 };
    const halfW = size.width / 2 + 2;
    const halfD = size.depth / 2 + 2;

    const hemi = new THREE.HemisphereLight(0x2a2620, 0x0a0806, 0.5);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff2df, 1.1);
    key.position.set(center.x + 10, 16, center.z + 8);
    key.target.position.set(center.x, 0, center.z);
    scene.add(key.target);
    key.castShadow = true;
    const shadowRes = isMobile ? 1024 : 2048;
    key.shadow.mapSize.set(shadowRes, shadowRes);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 60;
    key.shadow.camera.left = -halfW;
    key.shadow.camera.right = halfW;
    key.shadow.camera.top = halfD;
    key.shadow.camera.bottom = -halfD;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    scene.add(key);

    const ambient = new THREE.AmbientLight(0xfff4e6, 0.28);
    scene.add(ambient);

    // Warm bronze accent spots — the "exhibit lighting" feel. Positions
    // are relative to the building center; Museum.js can add more of
    // these per real exhibit once exhibit data exists.
    const accentSpots = [];
    const spotPositions = [
        [center.x - halfW * 0.4, center.z - halfD * 0.2],
        [center.x + halfW * 0.3, center.z + halfD * 0.3],
        [center.x, center.z - halfD * 0.5],
    ];
    spotPositions.forEach(([x, z]) => {
        const spot = new THREE.SpotLight(0xffcf9e, isMobile ? 6 : 10, 14, Math.PI / 6, 0.4, 1.5);
        spot.position.set(x, 6, z);
        spot.target.position.set(x, 0, z);
        scene.add(spot.target);
        scene.add(spot);
        accentSpots.push(spot);
    });

    return { hemi, key, ambient, accentSpots };
}
