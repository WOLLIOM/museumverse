import * as THREE from 'three';

/**
 * First-person controller: WASD + mouse look on desktop, joystick +
 * touch-drag look on mobile. Movement is never gated behind pointer
 * lock — only look direction needs it — so a keyboard-only visitor can
 * walk immediately without clicking into the canvas first.
 */
export class PlayerController {
    constructor(camera, domElement, groundHeight = 0, isMobile = false) {
        this.camera = camera;
        this.domElement = domElement;
        this.groundHeight = groundHeight;
        this.isMobile = isMobile;

        this.velocity = new THREE.Vector3();
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.sprinting = false;
        this.jumping = false;
        this.isOnGround = false;

        this.walkSpeed = 3.2;
        this.sprintSpeed = 5.2;
        this.jumpHeight = 0.3;
        this.gravity = -13;
        this.damping = 0.85;

        this.playerHeight = 1.7;
        this.playerRadius = 0.32;
        this.camera.position.y = this.playerHeight + this.groundHeight;

        this.isLocked = false;
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.pitchMin = -Math.PI / 2 + 0.1;
        this.pitchMax = Math.PI / 2 - 0.1;

        this.collisionMeshes = [];
        this.raycaster = new THREE.Raycaster();

        this.stuckCounter = 0;
        this.lastPosition = new THREE.Vector3();

        // Mobile joystick state (vector magnitude 0..1 in each axis)
        this.joystick = { x: 0, y: 0 };
        this.isLookTouching = false;
        this.lookTouchId = null;
        this.lastLookX = 0;
        this.lastLookY = 0;

        this.onMouseMove = this.onMouseMove.bind(this);
        this.onKeyDown = this.onKeyDown.bind(this);
        this.onKeyUp = this.onKeyUp.bind(this);
        this.onLockChange = this.onLockChange.bind(this);
        this.onClick = this.onClick.bind(this);
        this.onLookTouchStart = this.onLookTouchStart.bind(this);
        this.onLookTouchMove = this.onLookTouchMove.bind(this);
        this.onLookTouchEnd = this.onLookTouchEnd.bind(this);
    }

    setCollisionMeshes(meshes) {
        this.collisionMeshes = meshes;
    }

    enable() {
        document.addEventListener('keydown', this.onKeyDown);
        document.addEventListener('keyup', this.onKeyUp);
        document.addEventListener('mousemove', this.onMouseMove);
        document.addEventListener('pointerlockchange', this.onLockChange);
        this.domElement.addEventListener('click', this.onClick);

        if (this.isMobile) {
            this.domElement.addEventListener('touchstart', this.onLookTouchStart, { passive: false });
            this.domElement.addEventListener('touchmove', this.onLookTouchMove, { passive: false });
            this.domElement.addEventListener('touchend', this.onLookTouchEnd, { passive: false });
            this.domElement.addEventListener('touchcancel', this.onLookTouchEnd, { passive: false });
        }
    }

    disable() {
        document.removeEventListener('keydown', this.onKeyDown);
        document.removeEventListener('keyup', this.onKeyUp);
        document.removeEventListener('mousemove', this.onMouseMove);
        document.removeEventListener('pointerlockchange', this.onLockChange);
        this.domElement.removeEventListener('click', this.onClick);
        this.domElement.removeEventListener('touchstart', this.onLookTouchStart);
        this.domElement.removeEventListener('touchmove', this.onLookTouchMove);
        this.domElement.removeEventListener('touchend', this.onLookTouchEnd);
        this.domElement.removeEventListener('touchcancel', this.onLookTouchEnd);
        if (document.pointerLockElement) document.exitPointerLock();
    }

    // ── Called by the joystick UI widget (main.js wires this up) ──
    setJoystick(x, y) {
        this.joystick.x = x;
        this.joystick.y = y;
    }

    onClick() {
        if (!this.isMobile && !this.isLocked) this.domElement.requestPointerLock();
    }

    onLockChange() {
        this.isLocked = document.pointerLockElement === this.domElement;
    }

    onMouseMove(e) {
        if (!this.isLocked) return;
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= (e.movementX || 0) * 0.002;
        this.euler.x -= (e.movementY || 0) * 0.002;
        this.euler.x = Math.max(this.pitchMin, Math.min(this.pitchMax, this.euler.x));
        this.camera.quaternion.setFromEuler(this.euler);
    }

    // Touch-drag look — separate from the joystick, which only moves.
    onLookTouchStart(e) {
        // Ignore touches that start on UI (joystick, buttons, panels) —
        // main.js should stopPropagation on those, this is the fallback.
        const touch = e.changedTouches[0];
        if (!touch) return;
        this.isLookTouching = true;
        this.lookTouchId = touch.identifier;
        this.lastLookX = touch.clientX;
        this.lastLookY = touch.clientY;
    }

    onLookTouchMove(e) {
        if (!this.isLookTouching) return;
        const touch = Array.from(e.changedTouches).find(t => t.identifier === this.lookTouchId);
        if (!touch) return;
        e.preventDefault();
        const dx = touch.clientX - this.lastLookX;
        const dy = touch.clientY - this.lastLookY;
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= dx * 0.0045;
        this.euler.x -= dy * 0.0045;
        this.euler.x = Math.max(this.pitchMin, Math.min(this.pitchMax, this.euler.x));
        this.camera.quaternion.setFromEuler(this.euler);
        this.lastLookX = touch.clientX;
        this.lastLookY = touch.clientY;
    }

    onLookTouchEnd(e) {
        const touch = Array.from(e.changedTouches).find(t => t.identifier === this.lookTouchId);
        if (touch) this.isLookTouching = false;
    }

    onKeyDown(e) {
        switch (e.code) {
            case 'KeyW': case 'ArrowUp': this.moveForward = true; break;
            case 'KeyS': case 'ArrowDown': this.moveBackward = true; break;
            case 'KeyA': case 'ArrowLeft': this.moveLeft = true; break;
            case 'KeyD': case 'ArrowRight': this.moveRight = true; break;
            case 'ShiftLeft': case 'ShiftRight': this.sprinting = true; break;
            case 'Space':
                if (this.isOnGround) { this.jumping = true; this.isOnGround = false; }
                break;
        }
    }

    onKeyUp(e) {
        switch (e.code) {
            case 'KeyW': case 'ArrowUp': this.moveForward = false; break;
            case 'KeyS': case 'ArrowDown': this.moveBackward = false; break;
            case 'KeyA': case 'ArrowLeft': this.moveLeft = false; break;
            case 'KeyD': case 'ArrowRight': this.moveRight = false; break;
            case 'ShiftLeft': case 'ShiftRight': this.sprinting = false; break;
        }
    }

    canMoveTo(x, y, z) {
        if (this.collisionMeshes.length === 0) return true;
        const r = this.playerRadius;
        const offsets = [
            [0, 0], [r, 0], [-r, 0], [0, r], [0, -r],
            [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7],
        ];
        for (const [ox, oz] of offsets) {
            const origin = new THREE.Vector3(x + ox, y + 3, z + oz);
            this.raycaster.set(origin, new THREE.Vector3(0, -1, 0));
            const hits = this.raycaster.intersectObjects(this.collisionMeshes, true);
            if (hits.length > 0) {
                const hit = hits[0];
                if (hit.object.userData?.isGround) continue;
                if (hit.distance < 4 && hit.distance > 0.2) return false;
            }
        }
        return true;
    }

    update(delta = 1 / 60) {
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
        forward.y = 0; forward.normalize();
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
        right.y = 0; right.normalize();

        const speed = this.sprinting ? this.sprintSpeed : this.walkSpeed;
        const dir = new THREE.Vector3();

        if (this.isMobile) {
            // Joystick: y is forward/back (-1 = up/forward), x is strafe
            dir.addScaledVector(forward, -this.joystick.y);
            dir.addScaledVector(right, this.joystick.x);
        } else {
            if (this.moveForward) dir.add(forward);
            if (this.moveBackward) dir.sub(forward);
            if (this.moveLeft) dir.sub(right);
            if (this.moveRight) dir.add(right);
        }
        if (dir.length() > 0) dir.normalize().multiplyScalar(speed);

        this.velocity.x += (dir.x - this.velocity.x) * (1 - this.damping);
        this.velocity.z += (dir.z - this.velocity.z) * (1 - this.damping);
        this.velocity.y += this.gravity * delta;

        if (this.jumping && this.isOnGround) {
            this.velocity.y = Math.sqrt(2 * this.jumpHeight * Math.abs(this.gravity));
            this.jumping = false;
        }

        const groundY = this.groundHeight + this.playerHeight;
        const newY = this.camera.position.y + this.velocity.y * delta;
        if (newY <= groundY) {
            this.camera.position.y = groundY;
            this.velocity.y = 0;
            this.isOnGround = true;
        } else {
            this.camera.position.y = newY;
            this.isOnGround = false;
        }

        const newX = this.camera.position.x + this.velocity.x * delta;
        const newZ = this.camera.position.z + this.velocity.z * delta;

        if (this.canMoveTo(newX, this.camera.position.y, newZ)) {
            this.camera.position.x = newX;
            this.camera.position.z = newZ;
        } else {
            if (this.canMoveTo(newX, this.camera.position.y, this.camera.position.z)) {
                this.camera.position.x = newX;
            } else {
                this.velocity.x = 0;
            }
            if (this.canMoveTo(this.camera.position.x, this.camera.position.y, newZ)) {
                this.camera.position.z = newZ;
            } else {
                this.velocity.z = 0;
            }
        }

        // Stuck detection — only fires while a direction is actively
        // held/pushed but position hasn't moved (wedged on geometry),
        // never while standing still on purpose.
        const trying = this.isMobile
            ? (Math.abs(this.joystick.x) > 0.05 || Math.abs(this.joystick.y) > 0.05)
            : (this.moveForward || this.moveBackward || this.moveLeft || this.moveRight);
        if (trying && this.camera.position.distanceTo(this.lastPosition) < 0.001) {
            this.stuckCounter++;
            if (this.stuckCounter > 30) {
                const testY = this.camera.position.y + 0.5;
                if (this.canMoveTo(this.camera.position.x, testY, this.camera.position.z)) {
                    this.camera.position.y = testY;
                }
                this.stuckCounter = 0;
            }
        } else {
            this.stuckCounter = 0;
        }
        this.lastPosition.copy(this.camera.position);
    }

    setGroundHeight(height) {
        this.groundHeight = height;
        this.camera.position.y = height + this.playerHeight;
    }
}
