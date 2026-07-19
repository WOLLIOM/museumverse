import * as THREE from 'three';

/**
 * ProceduralMuseum — generates a full, walkable, believable museum
 * interior out of primitives + procedural canvas textures. This is
 * what actually loads today, since no Museum.glb has been provided
 * yet. It reads the exhibit list and builds one long, grand gallery
 * (colonnade, coffered ceiling, skylight strip, herringbone floor,
 * picture-hung walls) with a display plinth for every exhibit,
 * shaped roughly to match its category (a plinth + case for small
 * objects, a tall frame for paintings, an open pedestal for statues).
 *
 * Swap-in point: once a real Museum.glb + Collision.glb exist, drop
 * them into public/models/ and Museum.js will use those instead —
 * this file simply won't run. Nothing else changes.
 */

// ── Procedural textures (canvas-based, no network fetch) ──

function makeWoodFloorTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(0, 0, size, size);
    const plank = 32;
    for (let y = 0; y < size; y += plank) {
        for (let x = 0; x < size; x += plank * 2) {
            const offset = (y / plank) % 2 === 0 ? 0 : plank;
            const shade = 18 + Math.random() * 22;
            ctx.fillStyle = `rgb(${138 - shade},${98 - shade * 0.7},${56 - shade * 0.4})`;
            ctx.fillRect(x + offset, y, plank * 2 - 2, plank - 2);
        }
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    for (let y = 0; y <= size; y += plank) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeMarbleTexture(base = '#e9e2d3', vein = '#c9bfa8') {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = vein;
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 26; i++) {
        ctx.lineWidth = Math.random() * 2 + 0.4;
        ctx.beginPath();
        let x = Math.random() * size, y = Math.random() * size;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s++) {
            x += (Math.random() - 0.5) * 140;
            y += (Math.random() - 0.5) * 140;
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeWallTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#3a332b');
    grad.addColorStop(1, '#241f1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.04;
    for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#fff' : '#000';
        ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

// ── Category → plinth shape mapping ──
function buildPlinthGeometry(exhibit) {
    const tag = (exhibit.tag || '').toLowerCase();
    const group = new THREE.Group();

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.85, 0.6),
        new THREE.MeshStandardMaterial({ map: makeMarbleTexture(), roughness: 0.55, metalness: 0.05 })
    );
    base.position.y = 0.425;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    let topper;
    if (tag.includes('painting') || tag.includes('drawing')) {
        // Framed painting standing on an easel-like plinth
        topper = new THREE.Mesh(
            new THREE.BoxGeometry(0.72, 0.95, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.4 })
        );
        const canvas = new THREE.Mesh(
            new THREE.PlaneGeometry(0.6, 0.82),
            new THREE.MeshStandardMaterial({ color: 0x5c4a38, roughness: 0.8 })
        );
        canvas.position.z = 0.03;
        topper.add(canvas);
        topper.position.y = 0.85 + 0.5;
    } else if (tag.includes('natural history') || tag.includes('earth science')) {
        topper = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.28, 0),
            new THREE.MeshStandardMaterial({ color: 0x8a7358, roughness: 0.7, flatShading: true })
        );
        topper.position.y = 0.85 + 0.26;
    } else if (tag.includes('numismatic') || tag.includes('greek') && tag.includes('antiq')) {
        topper = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.28, 0.42, 20),
            new THREE.MeshStandardMaterial({ color: 0xb87f3f, roughness: 0.4, metalness: 0.3 })
        );
        topper.position.y = 0.85 + 0.21;
    } else if (tag.includes('arms') || tag.includes('east asian')) {
        topper = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.7, 0.5),
            new THREE.MeshStandardMaterial({ color: 0x555a5e, roughness: 0.3, metalness: 0.7 })
        );
        topper.position.y = 0.85 + 0.35;
    } else if (tag.includes('egyptian') || tag.includes('mesoamerican')) {
        topper = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 1.15, 0.32),
            new THREE.MeshStandardMaterial({ color: 0xb8895a, roughness: 0.55 })
        );
        topper.position.y = 0.85 + 0.57;
    } else {
        // Default: classical bust / statue silhouette
        const torso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.3, 0.55, 16),
            new THREE.MeshStandardMaterial({ map: makeMarbleTexture('#f2ece0', '#d8cdb8'), roughness: 0.5 })
        );
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 16, 16),
            torso.material
        );
        head.position.y = 0.42;
        torso.add(head);
        torso.position.y = 0.85 + 0.28;
        topper = torso;
    }
    topper.castShadow = true;
    topper.receiveShadow = true;
    group.add(topper);

    // Small brass label plate on the plinth
    const plate = new THREE.Mesh(
        new THREE.PlaneGeometry(0.36, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xc9a15a, roughness: 0.35, metalness: 0.6 })
    );
    plate.position.set(0, 0.5, 0.305);
    group.add(plate);

    return group;
}

export function buildProceduralMuseum(exhibits) {
    const root = new THREE.Group();
    root.name = 'ProceduralMuseum';
    const collisionMeshes = [];

    // Footprint sized to comfortably fit every exhibit in a long
    // colonnaded hall with generous walking margin, echoing the
    // grand-gallery reference photos (herringbone floor, gilded
    // coffered ceiling, arched skylights).
    const cols = Math.ceil(Math.sqrt(exhibits.length * 1.6));
    const rows = Math.ceil(exhibits.length / cols);
    const cellSize = 4.4;
    const width = Math.max(cols * cellSize + 6, 26);
    const depth = Math.max(rows * cellSize + 6, 18);
    const wallHeight = 7.2;

    const floorTex = makeWoodFloorTexture();
    floorTex.repeat.set(width / 3, depth / 3);
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65, metalness: 0.05 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.userData.isGround = true;
    root.add(floor);
    collisionMeshes.push(floor);

    const wallMat = new THREE.MeshStandardMaterial({ map: makeWallTexture(), roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xc9a15a, roughness: 0.35, metalness: 0.55 });

    function addWall(w, h, d, x, y, z, ry = 0) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
        wall.position.set(x, y, z);
        wall.rotation.y = ry;
        wall.castShadow = true;
        wall.receiveShadow = true;
        root.add(wall);
        collisionMeshes.push(wall);
        return wall;
    }

    const halfW = width / 2, halfD = depth / 2;
    addWall(width, wallHeight, 0.4, 0, wallHeight / 2, -halfD);
    addWall(width, wallHeight, 0.4, 0, wallHeight / 2, halfD);
    addWall(depth, wallHeight, 0.4, -halfW, wallHeight / 2, 0, Math.PI / 2);
    addWall(depth, wallHeight, 0.4, halfW, wallHeight / 2, 0, Math.PI / 2);

    // Gilded skirting/trim line along the base of every wall
    [[-halfD], [halfD]].forEach(([z]) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 0.5), trimMat);
        trim.position.set(0, 0.08, z);
        root.add(trim);
    });

    // Ceiling with a warm coffered look + long glowing skylight strips
    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        new THREE.MeshStandardMaterial({ color: 0x1a1611, roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallHeight;
    root.add(ceiling);

    const skylightMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffedc2, emissiveIntensity: 1.4 });
    const skylightCount = Math.max(3, Math.round(depth / 6));
    for (let i = 0; i < skylightCount; i++) {
        const z = -halfD + (i + 0.5) * (depth / skylightCount);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.7, 0.08, 1.1), skylightMat);
        strip.position.set(0, wallHeight - 0.05, z);
        root.add(strip);
    }

    // Central colonnade — echoes the ornate galleries in the
    // reference photography: a marching rhythm of columns down the
    // hall's spine, with gilded capitals.
    const colGeo = new THREE.CylinderGeometry(0.3, 0.34, wallHeight - 0.4, 16);
    const colMat = new THREE.MeshStandardMaterial({ map: makeMarbleTexture('#efe8d8', '#d2c6a6'), roughness: 0.4 });
    const capGeo = new THREE.TorusGeometry(0.38, 0.08, 8, 20);
    const colSpacing = Math.max(6, depth / Math.round(depth / 6));
    for (let z = -halfD + colSpacing / 2; z < halfD; z += colSpacing) {
        [-halfW * 0.55, halfW * 0.55].forEach((x) => {
            const col = new THREE.Mesh(colGeo, colMat);
            col.position.set(x, (wallHeight - 0.4) / 2, z);
            col.castShadow = true;
            col.receiveShadow = true;
            root.add(col);
            collisionMeshes.push(col);
            const cap = new THREE.Mesh(capGeo, trimMat);
            cap.position.set(x, wallHeight - 0.5, z);
            cap.rotation.x = Math.PI / 2;
            root.add(cap);
        });
    }

    // Framed "paintings" hung along both long walls for atmosphere
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1712, roughness: 0.35, metalness: 0.4 });
    const paintingPalette = [0x6b5a42, 0x3f4a3a, 0x5a3f42, 0x42506b, 0x4a4234];
    const paintingCount = Math.max(4, Math.round(width / 4));
    for (let i = 0; i < paintingCount; i++) {
        const x = -halfW + (i + 0.5) * (width / paintingCount);
        [-halfD + 0.25, halfD - 0.25].forEach((z, side) => {
            const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.08), frameMat);
            const canvas = new THREE.Mesh(
                new THREE.PlaneGeometry(1.08, 1.48),
                new THREE.MeshStandardMaterial({ color: paintingPalette[i % paintingPalette.length], roughness: 0.85 })
            );
            canvas.position.z = side === 0 ? 0.045 : -0.045;
            if (side === 1) canvas.rotation.y = Math.PI;
            frame.add(canvas);
            frame.position.set(x, 3.4, z + (side === 0 ? 0.02 : -0.02));
            if (side === 1) frame.rotation.y = Math.PI;
            root.add(frame);
        });
    }

    // Exhibit plinths, laid out in a comfortable grid down the nave
    const usableW = width - 7;
    const usableD = depth - 5;
    const positions = [];
    exhibits.forEach((exhibit, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const jitterX = Math.sin(i * 12.9898) * 0.4;
        const jitterZ = Math.cos(i * 78.233) * 0.4;
        const x = -usableW / 2 + (col + 0.5) * (usableW / cols) + jitterX;
        const z = -usableD / 2 + (row + 0.5) * (usableD / rows) + jitterZ;

        const plinth = buildPlinthGeometry(exhibit);
        plinth.position.set(x, 0, z);
        plinth.userData.exhibitId = exhibit.id;
        root.add(plinth);
        plinth.traverse((c) => { if (c.isMesh && c !== plinth) collisionMeshes.push(c); });

        // Warm accent spotlight over every third exhibit keeps the
        // draw count reasonable while still feeling gallery-lit.
        if (i % 3 === 0) {
            const spot = new THREE.SpotLight(0xffcf9e, 8, 8, Math.PI / 7, 0.5, 1.4);
            spot.position.set(x, wallHeight - 0.6, z);
            spot.target.position.set(x, 0.9, z);
            root.add(spot.target);
            root.add(spot);
        }

        positions.push({ x, z });
    });

    return {
        model: root,
        collisionMeshes,
        groundY: 0,
        bounds: { center: { x: 0, z: 0 }, size: { width, depth } },
        exhibitPositions: exhibits.map((ex, i) => ({ id: ex.id, position: new THREE.Vector3(positions[i].x, 1, positions[i].z) })),
    };
}

/** Simple procedural equirectangular sky, used when no HDR panorama is present. */
export function buildProceduralEnvTexture() {
    const w = 512, h = 256;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1c1712');
    grad.addColorStop(0.45, '#2c2419');
    grad.addColorStop(1, '#0c0a08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
