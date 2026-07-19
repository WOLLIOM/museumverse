/**
 * ExhibitPanel — the glass info panel that slides in when the visitor
 * is near an exhibit marker. Renders the full rich content shape from
 * src/data/exhibits.js: tag, period/origin/material meta row,
 * overview, expandable sections, quick facts, and related pieces.
 */
export class ExhibitPanel {
    constructor(rootEl) {
        this.root = rootEl;
        this.current = null;
        this.closeCallback = null;
        this._build();
    }

    _build() {
        this.root.innerHTML = `
            <button id="exhibit-close" type="button" aria-label="Close">&times;</button>
            <p id="exhibit-tag"></p>
            <h2 id="exhibit-title"></h2>
            <div id="exhibit-meta"></div>
            <p id="exhibit-overview"></p>
            <div id="exhibit-sections"></div>
            <div id="exhibit-facts"></div>
            <div id="exhibit-related"></div>
        `;
        this.tagEl = this.root.querySelector('#exhibit-tag');
        this.titleEl = this.root.querySelector('#exhibit-title');
        this.metaEl = this.root.querySelector('#exhibit-meta');
        this.overviewEl = this.root.querySelector('#exhibit-overview');
        this.sectionsEl = this.root.querySelector('#exhibit-sections');
        this.factsEl = this.root.querySelector('#exhibit-facts');
        this.relatedEl = this.root.querySelector('#exhibit-related');
        this.root.querySelector('#exhibit-close').addEventListener('click', () => {
            this.hide();
            if (this.closeCallback) this.closeCallback();
        });
    }

    onClose(cb) { this.closeCallback = cb; }

    show(exhibit) {
        if (!exhibit) { this.hide(); return; }
        if (this.current?.id === exhibit.id) return;
        this.current = exhibit;

        this.tagEl.textContent = exhibit.tag || '';
        this.titleEl.textContent = exhibit.title || '';

        this.metaEl.innerHTML = ['period', 'origin', 'material']
            .filter((k) => exhibit[k])
            .map((k) => `<span><em>${k}</em>${exhibit[k]}</span>`)
            .join('');

        this.overviewEl.textContent = exhibit.overview || exhibit.description || '';

        this.sectionsEl.innerHTML = (exhibit.sections || [])
            .map((s) => `<div class="exhibit-section"><h3>${s.heading}</h3><p>${s.body}</p></div>`)
            .join('');

        this.factsEl.innerHTML = exhibit.facts?.length
            ? `<h3>Did You Know?</h3><ul>${exhibit.facts.map((f) => `<li>${f}</li>`).join('')}</ul>`
            : '';

        this.relatedEl.innerHTML = exhibit.related?.length
            ? `<h3>Related Exhibits</h3><div class="related-chips">${exhibit.related.map((r) => `<span>${r}</span>`).join('')}</div>`
            : '';

        this.root.scrollTop = 0;
        this.root.classList.add('exhibit-panel-visible');
    }

    hide() {
        this.current = null;
        this.root.classList.remove('exhibit-panel-visible');
    }
}
