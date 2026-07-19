import * as THREE from 'three';

/**
 * Engine — owns the scene, camera, and renderer. No world content lives
 * here; Museum.js (in world/) is responsible for what's actually in
 * the scene. Keeping this split means swapping Museum.glb for a
 * completely different building never touches this file.
 */
export class Engine {
    constructor(container, isMobile) {
        this.container = container;
        this.isMobile = isMobile;

        this.scene = new THREE.Scene();
        // Deep charcoal — matches the museum brand and is what shows
        // through before the environment map / fog take over.
        this.scene.background = new THREE.Color(0x0b0a09);
        this.scene.fog = new THREE.FogExp2(0x0b0a09, isMobile ? 0.035 : 0.022);

        const aspect = container.clientWidth / container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(62, aspect, 0.1, 120);
        this.camera.position.set(0, 1.7, 6);

        this.renderer = new THREE.WebGLRenderer({
            antialias: !isMobile,
            powerPreference: 'high-performance',
            alpha: false,
        });

        const maxPixelRatio = isMobile ? 1 : 1.75;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
        this.renderer.setSize(container.clientWidth, container.clientHeight);

        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        // Shadows are computed once (see main.js: autoUpdate = false)
        // after the model loads, not every frame — a static building
        // doesn't need per-frame shadow recomputation, and skipping it
        // is the single biggest frame-time win available here.
        this.renderer.shadowMap.autoUpdate = false;

        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = isMobile ? 1.0 : 1.15;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        container.appendChild(this.renderer.domElement);
    }

    setEnvironment(envTexture) {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const envMap = pmrem.fromEquirectangular(envTexture).texture;
        this.scene.environment = envMap;
        this.scene.background = envMap;
        pmrem.dispose();
        envTexture.dispose();
    }

    async precompile() {
        if (typeof this.renderer.compileAsync === 'function') {
            await this.renderer.compileAsync(this.scene, this.camera);
        } else {
            this.renderer.compile(this.scene, this.camera);
        }
        // One real frame so the shadow map actually gets computed once,
        // matching shadowMap.autoUpdate = false above.
        this.renderer.shadowMap.needsUpdate = true;
        this.renderer.render(this.scene, this.camera);
    }

    enableFrustumCulling(root) {
        let count = 0;
        root.traverse((child) => {
            if (child.isMesh) {
                child.frustumCulled = true;
                count++;
            }
        });
        return count;
    }

    resize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }
}
