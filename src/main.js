import * as THREE from 'three';
import { Engine } from './core/Engine.js';
import { setupLighting } from './core/Lighting.js';
import { Museum } from './world/Museum.js';
import { PlayerController } from './player/PlayerController.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { ExhibitPanel } from './ui/ExhibitPanel.js';
import { Joystick } from './ui/Joystick.js';

const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const appEl = document.getElementById('app');
const loadingScreenEl = document.getElementById('loading-screen');
const exhibitPanelEl = document.getElementById('exhibit-panel');
const hudEl = document.getElementById('hud');
const mobileControlsEl = document.getElementById('mobile-controls');

const engine = new Engine(appEl, isMobile);
const museum = new Museum(engine.scene, engine.renderer, isMobile);
const loadingScreen = new LoadingScreen(loadingScreenEl);
const exhibitPanel = new ExhibitPanel(exhibitPanelEl);

let player;
let joystick;

async function init() {
    const { envTexture } = await museum.load((fraction) => loadingScreen.setProgress(fraction));

    engine.setEnvironment(envTexture);
    setupLighting(engine.scene, museum.bounds, isMobile);
    engine.enableFrustumCulling(museum.model);

    player = new PlayerController(engine.camera, engine.renderer.domElement, museum.groundY, isMobile);
    player.setCollisionMeshes(museum.collisionMeshes);
    player.enable();

    // Reasonable spawn: just inside the building, along its footprint
    // center — good enough for the church demo. Once real exhibit data
    // exists, spawn near the entrance exhibit instead.
    engine.camera.position.set(museum.bounds.center.x, player.playerHeight + museum.groundY, museum.bounds.center.z + 4);

    museum.onExhibitChange = (exhibit) => exhibitPanel.show(exhibit);

    if (isMobile && mobileControlsEl) {
        mobileControlsEl.hidden = false;
        const base = mobileControlsEl.querySelector('#joystick-base');
        const knob = mobileControlsEl.querySelector('#joystick-knob');
        joystick = new Joystick(base, knob, (x, y) => player.setJoystick(x, y));
    }

    await engine.precompile();
    await loadingScreen.finish();

    hudEl.textContent = isMobile
        ? 'Joystick to move · drag to look · walk near markers'
        : 'Click to look around · WASD to move · walk near markers';

    animate();
}

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.1);
    player.update(delta);
    museum.checkProximity(engine.camera.position);
    engine.render();
}

window.addEventListener('resize', () => engine.resize());

// Custom cursor is handled globally by landing.js (works across both
// the marketing site and this 3D experience) — nothing to do here.

init().catch((err) => {
    console.error('MuseumVerse failed to load:', err);
    if (loadingScreenEl) {
        const msg = loadingScreenEl.querySelector('#loader-message');
        if (msg) msg.textContent = 'Something went wrong loading the museum.';
    }
});
