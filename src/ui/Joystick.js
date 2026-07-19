/**
 * Joystick — thumb-drag movement control for mobile. Reports a
 * normalized {x, y} vector (each in -1..1) via onMove. Deliberately
 * separate from PlayerController's look-touch handling so movement
 * and camera-look never fight over the same touch.
 */
export class Joystick {
    constructor(baseEl, knobEl, onMove) {
        this.base = baseEl;
        this.knob = knobEl;
        this.onMove = onMove;
        this.active = false;
        this.touchId = null;
        this.maxRadius = 42;

        this.onStart = this.onStart.bind(this);
        this.onMoveEvt = this.onMoveEvt.bind(this);
        this.onEnd = this.onEnd.bind(this);

        this.base.addEventListener('touchstart', this.onStart, { passive: false });
        document.addEventListener('touchmove', this.onMoveEvt, { passive: false });
        document.addEventListener('touchend', this.onEnd);
        document.addEventListener('touchcancel', this.onEnd);
    }

    onStart(e) {
        e.preventDefault();
        e.stopPropagation();
        const touch = e.changedTouches[0];
        this.active = true;
        this.touchId = touch.identifier;
    }

    onMoveEvt(e) {
        if (!this.active) return;
        const touch = Array.from(e.changedTouches).find(t => t.identifier === this.touchId);
        if (!touch) return;
        e.preventDefault();

        const rect = this.base.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = touch.clientX - cx;
        let dy = touch.clientY - cy;
        const dist = Math.min(Math.hypot(dx, dy), this.maxRadius);
        const angle = Math.atan2(dy, dx);
        dx = Math.cos(angle) * dist;
        dy = Math.sin(angle) * dist;

        this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.onMove(dx / this.maxRadius, dy / this.maxRadius);
    }

    onEnd(e) {
        const touch = Array.from(e.changedTouches).find(t => t.identifier === this.touchId);
        if (!touch && this.active) return; // some other touch ended
        if (touch) {
            this.active = false;
            this.knob.style.transform = 'translate(0, 0)';
            this.onMove(0, 0);
        }
    }

    dispose() {
        this.base.removeEventListener('touchstart', this.onStart);
        document.removeEventListener('touchmove', this.onMoveEvt);
        document.removeEventListener('touchend', this.onEnd);
        document.removeEventListener('touchcancel', this.onEnd);
    }
}
