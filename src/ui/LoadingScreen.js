const STAGE_MESSAGES = [
    'Preparing exhibits…',
    'Lighting galleries…',
    'Scanning history…',
    'Opening doors…',
];

/**
 * LoadingScreen — real percentage (driven by actual asset progress,
 * not a fake timer), staged messages, and a doors-open transition into
 * the museum when loading completes.
 */
export class LoadingScreen {
    constructor(rootEl) {
        this.root = rootEl;
        this.percentEl = rootEl.querySelector('#loader-percent');
        this.messageEl = rootEl.querySelector('#loader-message');
        this.barEl = rootEl.querySelector('#loader-bar-fill');
        this.doorLeftEl = rootEl.querySelector('#loader-door-left');
        this.doorRightEl = rootEl.querySelector('#loader-door-right');
        this._lastStage = -1;
    }

    setProgress(fraction) {
        const pct = Math.round(Math.min(fraction, 1) * 100);
        if (this.percentEl) this.percentEl.textContent = String(pct);
        if (this.barEl) this.barEl.style.width = `${pct}%`;

        const stage = Math.min(
            STAGE_MESSAGES.length - 1,
            Math.floor(fraction * STAGE_MESSAGES.length)
        );
        if (stage !== this._lastStage && this.messageEl) {
            this._lastStage = stage;
            this.messageEl.textContent = STAGE_MESSAGES[stage];
        }
    }

    /** Plays the doors-open reveal, then removes itself from the DOM. */
    finish() {
        return new Promise((resolve) => {
            if (this.messageEl) this.messageEl.textContent = 'Welcome.';
            this.root.classList.add('loader-doors-open');
            const cleanup = () => {
                this.root.remove();
                resolve();
            };
            // Fallback in case transitionend doesn't fire (reduced motion etc.)
            const fallback = setTimeout(cleanup, 1600);
            this.root.addEventListener('transitionend', (e) => {
                if (e.propertyName === 'transform') {
                    clearTimeout(fallback);
                    cleanup();
                }
            }, { once: true });
        });
    }
}
