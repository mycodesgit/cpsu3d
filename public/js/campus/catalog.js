/*
 * Everything that can be put on the campus map, and how it looks in 3D.
 *
 * To add a new kind: add an entry to PRESETS with a draw(kit, object) function. It then shows up in the editor by
 * itself. Sizes are metres. A model stands on y = 0 around (0, 0): its length runs along x, its front faces +z.
 * People and vehicles face +x.
 */
import * as THREE from '../../uilibs/plugins/three/three.module.min.js';
import { mergeGeometries } from '../../uilibs/plugins/three/BufferGeometryUtils.js';

// ---------- Kit: collects coloured shapes and merges them into one geometry (= one draw call per object) ----------
const GLASS = '#4a6678', DOOR = '#5a4030', TRIM = '#f7f4ec', METAL = '#9aa3a8', WOOD = '#8a6238', DARK = '#2b2f33', CONCRETE = '#bdb8ac';

export class Kit {
    constructor() { this.parts = []; }

    add(geometry, color) {
        const g = geometry.index ? geometry.toNonIndexed() : geometry;
        g.deleteAttribute('uv');
        const c = new THREE.Color(color), n = g.attributes.position.count, colors = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.parts.push(g);
        return this;
    }

    /** y is the bottom of the box */
    box(w, h, d, x, y, z, color) { return this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color); }

    /** y is the bottom of the cylinder */
    cyl(r, h, x, y, z, color, top = r, sides = 12) { return this.add(new THREE.CylinderGeometry(top, r, h, sides).translate(x, y + h / 2, z), color); }

    /** A wheel standing on the ground, rolling along x */
    wheel(r, t, x, z) { return this.add(new THREE.CylinderGeometry(r, r, t, 12).rotateX(Math.PI / 2).translate(x, r, z), DARK); }

    ball(r, x, y, z, color, sy = 1, detail = 1) { return this.add(new THREE.IcosahedronGeometry(r, detail).scale(1, sy, 1).translate(x, y, z), color); }

    /** Flat faces, each a list of corners (3 or 4) */
    faces(list, color) {
        const p = [];
        list.forEach(f => { for (let i = 1; i < f.length - 1; i++) p.push(...f[0], ...f[i], ...f[i + 1]); });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.computeVertexNormals();
        return this.add(g, color);
    }

    /** Triangular roof; the ridge follows the longer side (or axis 'x' / 'z'). wall colours the gable ends. */
    gable(w, h, d, y, color, wall = color, axis = d > w ? 'z' : 'x', x = 0, z = 0) {
        const a = (axis === 'x' ? w : d) / 2, b = (axis === 'x' ? d : w) / 2;
        const at = (along, up, across) => axis === 'x' ? [x + along, y + up, z + across] : [x + across, y + up, z + along];
        this.faces([[at(-a, 0, b), at(a, 0, b), at(a, h, 0), at(-a, h, 0)], [at(-a, 0, -b), at(a, 0, -b), at(a, h, 0), at(-a, h, 0)]], color);
        const i = a - .4;
        return this.faces([[at(i, 0, b), at(i, 0, -b), at(i, h, 0)], [at(-i, 0, b), at(-i, 0, -b), at(-i, h, 0)]], wall);
    }

    /** Roof sloping on all four sides */
    hip(w, h, d, y, color) {
        const a = w / 2, b = d / 2, rx = Math.max(0, a - b), rz = Math.max(0, b - a);
        const A = [-a, y, b], B = [a, y, b], C = [a, y, -b], D = [-a, y, -b];
        const P = [-rx, y + h, rz], Q = [rx, y + h, rz], R = [rx, y + h, -rz], S = [-rx, y + h, -rz];
        return this.faces([[A, B, Q, P], [B, C, R, Q], [C, D, S, R], [D, A, P, S]], color);
    }

    /** Curved roof along x, or along the longer side */
    arch(w, h, d, y, color, wall = color) {
        const along = w >= d, a = (along ? w : d) / 2, b = (along ? d : w) / 2, n = 12, roof = [], ends = [];
        const at = (p, up, q) => along ? [p, y + up, q] : [q, y + up, p];
        const c = i => [Math.sin(i / n * Math.PI) * h, Math.cos(i / n * Math.PI) * b];
        for (let i = 0; i < n; i++) {
            const [u0, q0] = c(i), [u1, q1] = c(i + 1);
            roof.push([at(-a, u0, q0), at(a, u0, q0), at(a, u1, q1), at(-a, u1, q1)]);
            if (wall) [-a + .3, a - .3].forEach(p => ends.push([at(p, 0, 0), at(p, u0, q0), at(p, u1, q1)]));
        }
        this.faces(roof, color);
        return wall ? this.faces(ends, wall) : this;
    }

    /** Rows of windows on all four walls of a w x d block whose walls go from y to y + h */
    windows(w, h, d, y = 0, { floors = Math.max(1, Math.round(h / 3.6)), gap = 4, color = GLASS, size = .5 } = {}) {
        const fh = h / floors, quads = [];
        for (let f = 0; f < floors; f++) {
            const y0 = y + fh * (f + .32), y1 = y0 + fh * .42;
            for (const [len, off, onX] of [[w, d / 2, true], [d, w / 2, false]]) {
                const n = Math.max(1, Math.floor(len / gap)), step = len / n, hw = step * size / 2;
                for (let i = 0; i < n; i++) {
                    const c = -len / 2 + step * (i + .5);
                    for (const s of [-1, 1]) {
                        const q = s * (off + .06);
                        quads.push(onX ? [[c - hw, y0, q], [c + hw, y0, q], [c + hw, y1, q], [c - hw, y1, q]] : [[q, y0, c - hw], [q, y0, c + hw], [q, y1, c + hw], [q, y1, c - hw]]);
                    }
                }
            }
        }
        return this.faces(quads, color);
    }

    door(w, h, z, x = 0, color = DOOR) { return this.box(w, h, .24, x, 0, z, color); }

    /** Posts around the edge of a w x d floor */
    posts(w, h, d, gap, color, r = .2) {
        const nx = Math.max(1, Math.round(w / gap)), nz = Math.max(1, Math.round(d / gap));
        for (let i = 0; i <= nx; i++) [-d / 2, d / 2].forEach(z => this.cyl(r, h, -w / 2 + w * i / nx, 0, z, color, r, 6));
        for (let i = 1; i < nz; i++) [-w / 2, w / 2].forEach(x => this.cyl(r, h, x, 0, -d / 2 + d * i / nz, color, r, 6));
        return this;
    }

    /** Thin painted lines on a floor: [x, z, length along x, length along z] */
    lines(list, y, color = '#ffffff') { return this.faces(list.map(([x, z, w, d]) => [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]]), color); }

    merge() {
        const g = mergeGeometries(this.parts);
        this.parts.forEach(p => p.dispose());
        g.computeBoundingBox();
        return g;
    }
}

const flatRoof = (k, w, h, d, color) => k.box(w + 1, .5, d + 1, 0, h, 0, color).box(w - .6, .35, d - .6, 0, h + .5, 0, '#cfcabd');

// ---------- Buildings: draw(kit, { w, d, h, wall, roof }) ----------
// paint: what the two colours are called in the editor
const B = (label, w, d, h, wall, roof, draw, paint = ['Walls', 'Roof']) => ({ label, size: { width: w, depth: d, height: h }, color: wall, roof, draw, paint });

const building = {
    academic: B('Academic building', 48, 16, 10, '#efe8d8', '#a3362c', (k, { w, d, h, wall, roof }) => {
        const floors = Math.max(1, Math.round(h / 3.8));
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d, 0, { floors });
        for (let f = 1; f < floors; f++) k.box(w + 1, .3, d + 1, 0, h / floors * f, 0, TRIM);
        k.door(3, 2.8, d / 2).hip(w + 2, Math.min(5, d * .25), d + 2, h, roof);
    }),
    admin: B('Administration', 46, 22, 11, '#f3eee2', '#8a3b2e', (k, { w, d, h, wall, roof }) => {
        const pw = Math.min(w * .4, 18), pd = Math.min(6, d * .35), front = d / 2 + pd;
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d).hip(w + 2, Math.min(5, d * .22), d + 2, h, roof);
        k.box(pw + 1, .5, pd, 0, 0, d / 2 + pd / 2, CONCRETE).box(pw, .6, pd, 0, h * .78, d / 2 + pd / 2, TRIM);
        for (let i = 0; i < 4; i++) k.cyl(.5, h * .78, -pw / 2 + .8 + (pw - 1.6) * i / 3, 0, front - .7, TRIM);
        k.gable(pw + 1, h * .28, pd + 2, h * .78 + .6, roof, TRIM, 'z', 0, d / 2 + pd / 2 - .5).door(3.4, 3.2, d / 2);
    }),
    gymnasium: B('Gymnasium', 52, 30, 13, '#e9e4d6', '#4f78a8', (k, { w, d, h, wall, roof }) => {
        const hb = h * .62, long = w >= d;
        k.box(w, hb, d, 0, 0, 0, wall).arch(w + 1.6, h - hb, d + 1.6, hb, roof, wall);
        k.windows(w, hb * .4, d, hb * .55, { floors: 1, gap: 6, size: .75 }).box(w + .3, hb * .12, d + .3, 0, hb * .4, 0, roof);
        if (long) [-1, 1].forEach(s => k.box(.3, 4, 6, s * w / 2, 0, 0, DOOR)); else k.door(6, 4, d / 2);
        k.door(4, 3.2, d / 2);
    }),
    covered_court: B('Covered court', 36, 22, 10, '#c9583f', '#3f8a63', (k, { w, d, h, wall, roof }) => {
        k.box(w, .3, d, 0, 0, 0, wall).posts(w - 1, h * .65, d - 1, 8, METAL, .3).arch(w + 2, h * .35, d + 2, h * .65, roof, null);
        court(k, w - 4, d - 4, .34);
    }, ['Floor', 'Roof']),
    library: B('Library', 44, 26, 9, '#f0e9da', '#9a3f30', (k, { w, d, h, wall, roof }) => {
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d, 0, { gap: 3, size: .68 });
        flatRoof(k, w, h, d, roof);
        const n = Math.max(4, Math.round(w / 6));
        for (let i = 0; i <= n; i++) k.box(.7, h, .9, -w / 2 + w * i / n, 0, d / 2 + .5, TRIM);
        k.box(10, .4, 5, 0, 3.6, d / 2 + 2.5, roof).door(4, 3.2, d / 2 + .1, 0, GLASS);
        k.hip(w * .5, h * .25, d * .5, h + .8, roof);
    }),
    laboratory: B('Laboratory', 28, 14, 7, '#e6eaea', '#7a8a96', (k, { w, d, h, wall, roof }) => {
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d, 0, { size: .7 });
        flatRoof(k, w, h, d, roof);
        for (let i = -1; i <= 1; i++) k.box(1.8, 1.4, 1.8, i * w * .28, h + .8, 0, METAL).cyl(.35, 2.6, i * w * .28 + 2, h + .8, -d * .2, METAL);
        k.door(2.4, 2.6, d / 2, -w * .3);
    }),
    dormitory: B('Dormitory / hotel', 30, 14, 14, '#f1e6d2', '#4f78a8', (k, { w, d, h, wall, roof }) => {
        const floors = Math.max(2, Math.round(h / 3.4)), n = Math.max(2, Math.round(w / 5));
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d, 0, { floors, gap: 3 });
        for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) {
            const x = -w / 2 + w * (i + .5) / n, y = h / floors * f;
            k.box(w / n * .7, .2, 1.4, x, y, d / 2 + .7, TRIM).box(w / n * .7, .9, .12, x, y, d / 2 + 1.4, roof);
        }
        flatRoof(k, w, h, d, roof);
        k.door(3, 2.6, d / 2);
    }),
    chapel: B('Chapel', 14, 26, 9, '#f7f3ea', '#8a3b2e', (k, { w, d, h, wall, roof }) => {
        const tower = Math.min(w, d) * .3, f = d / 2 + tower * .3;
        k.box(w, h * .6, d, 0, 0, 0, wall).gable(w + 1.4, h * .55, d + 1.2, h * .6, roof, wall, 'z').windows(w, h * .6, d, 0, { floors: 1, gap: 4, size: .3, color: '#c79a3b' });
        k.box(tower, h * 1.35, tower, 0, 0, f, wall).add(new THREE.ConeGeometry(tower * .8, h * .5, 4).rotateY(Math.PI / 4).translate(0, h * 1.6, f), roof);
        k.box(.25, 2, .25, 0, h * 1.83, f, '#d8b04a').box(1.2, .25, .25, 0, h * 1.83 + 1.2, f, '#d8b04a').door(tower * .55, 3, f + tower / 2);
    }),
    canteen: B('Canteen / modern cafe', 26, 18, 6, '#f5f2ea', '#2f3437', (k, { w, d, h, wall, roof }) => {
        // A glass-fronted cafe at the back, and a wooden terrace with tables in front
        const wood = '#a8743f', glass = '#7fa3b3', cd = d * .56, cz = -d / 2 + cd / 2, face = -d / 2 + cd, td = d - cd, tz = face + td / 2, top = h * .86;
        k.box(w, .3, d, 0, 0, 0, CONCRETE).box(w - .3, .08, td - .2, 0, .3, tz, wood);
        for (let z = face + .6; z < d / 2 - .3; z += .6) k.box(w - .3, .02, .05, 0, .37, z, '#7d5429'); // gaps between the planks
        k.box(w, top - .3, cd, 0, .3, cz, wall);

        // Front: glass with thin dark frames, next to a panel of wooden slats
        const slats = w * .24, gw = w - slats - 1.2, gx = -w / 2 + .6 + gw / 2, gh = top - 1.3, n = Math.max(3, Math.round(gw / 2.2));
        k.box(gw, gh, .12, gx, .4, face + .04, glass);
        for (let c = 0; c <= n; c++) k.box(.12, gh, .22, gx - gw / 2 + gw * c / n, .4, face + .06, DARK);
        [.4, .4 + gh * .72, .4 + gh - .12].forEach(y => k.box(gw, .12, .22, gx, y, face + .06, DARK));
        const door = gx - gw / 2 + gw / n * (Math.floor(n / 2) + .5);
        k.box(gw / n - .3, gh * .7, .1, door, .45, face + .14, '#a9c5d1').box(.08, 1.1, .12, door + gw / n * .28, 1.2, face + .24, '#f2b705');
        for (let x = w / 2 - slats; x < w / 2 - .15; x += .42) k.box(.24, top - .5, .2, x + .1, .35, face + .1, wood);
        // Large windows at the sides
        [-1, 1].forEach(s => k.box(.12, gh * .6, cd * .6, s * w / 2, .3 + gh * .25, cz, glass).box(.2, .12, cd * .6 + .2, s * w / 2, .3 + gh * .25 - .1, cz, DARK).box(.2, .12, cd * .6 + .2, s * w / 2, .3 + gh * .85, cz, DARK));

        // Flat roof that reaches over a part of the terrace, with a wooden edge
        const over = Math.min(2.6, td * .45);
        k.box(w + 1, h - top - .1, cd + over + .6, 0, top, cz + over / 2, roof).box(w + .8, .14, cd + over + .4, 0, top - .14, cz + over / 2, wood);
        [-1, 1].forEach(s => k.box(.16, top - .3, .16, s * (w / 2 - .4), .3, face + over - .3, DARK));
        k.box(2.2, .9, 1.6, -w * .25, h - .1, cz - cd * .15, METAL);
        // Sign: a board with a coffee cup
        const sx = w / 2 - slats / 2, sy = top - 2.1, sz = face + .32;
        k.box(Math.min(3, slats * .75), 1.5, .14, sx, sy, sz, roof).box(.7, .55, .1, sx - .1, sy + .4, sz + .1, '#ffffff').box(.22, .3, .1, sx + .34, sy + .52, sz + .1, '#ffffff').box(.16, .16, .12, sx + .31, sy + .59, sz + .11, roof).box(1.1, .08, .1, sx - .05, sy + .26, sz + .1, '#ffffff');
        // Lamps hanging from the edge of the roof
        const lamps = Math.max(2, Math.round(w / 4));
        for (let l = 0; l < lamps; l++) { const x = -w / 2 + w * (l + .5) / lamps; k.box(.04, .7, .04, x, top - .84, face + over * .6, DARK).ball(.2, x, top - .95, face + over * .6, '#ffe9a8'); }

        // Terrace: round tables with four stools each, under umbrellas
        const tables = Math.max(1, Math.floor((w - 2) / 4.6)), gap = (w - 1.6) / tables, row = d / 2 - Math.min(2.3, td * .45);
        for (let t = 0; t < tables; t++) {
            const x = -w / 2 + .8 + gap * (t + .5);
            k.cyl(.07, 3, x, .38, row, DARK, .07, 8).cyl(.65, .08, x, 1.1, row, wood, .65, 18).add(new THREE.ConeGeometry(1.75, .7, 8).translate(x, 3.4, row), t % 2 ? '#f5f2ea' : roof);
            for (let c = 0; c < 4; c++) { const a = Math.PI / 4 + c * Math.PI / 2; k.cyl(.24, .5, x + Math.cos(a) * 1.15, .38, row + Math.sin(a) * 1.15, DARK, .24, 10).cyl(.27, .08, x + Math.cos(a) * 1.15, .88, row + Math.sin(a) * 1.15, wood, .27, 10); }
        }
        // Planters at the corners of the terrace
        [-1, 1].forEach(s => { const x = s * (w / 2 - .5); k.box(.7, .7, 1.8, x, .3, d / 2 - 1.2, roof); [-.5, 0, .5].forEach(z => k.ball(.42, x, 1.2, d / 2 - 1.2 + z, '#5a9a48', 1.1, 1)); });
    }),
    market: B('Market', 26, 16, 5, '#d9c9a5', '#7a8a96', (k, { w, d, h, wall, roof }) => {
        const tones = ['#c94f3d', '#e0a93a', '#4f9a5b', '#4f78a8'];
        k.box(w, .2, d, 0, 0, 0, wall).posts(w - .6, h, d - .6, 5, METAL).gable(w + 2, h * .45, d + 2, h, roof, roof);
        for (let i = 0; i < Math.floor(w / 4); i++) [-1, 1].forEach(s => k.box(2.8, 1, 1.8, -w / 2 + 2.2 + i * 4, .2, s * d * .25, tones[(i + (s > 0 ? 1 : 0)) % 4]));
    }, ['Floor', 'Roof']),
    clinic: B('Clinic', 20, 12, 6, '#ffffff', '#3f8a63', (k, { w, d, h, wall, roof }) => {
        k.box(w, h, d, 0, 0, 0, wall).windows(w, h, d);
        flatRoof(k, w, h, d, roof);
        k.door(2.6, 2.6, d / 2, 0, GLASS).box(2.6, .8, .3, 0, h - 1.7, d / 2, '#2f9e5b').box(.8, 2.6, .3, 0, h - 2.6, d / 2, '#2f9e5b');
    }),
    house: B('House', 10, 8, 5, '#e4ddcf', '#9c3b2c', (k, { w, d, h, wall, roof }) => {
        k.box(w, h * .65, d, 0, 0, 0, wall).gable(w + 1.2, h * .45, d + 1.2, h * .65, roof, wall).windows(w, h * .65, d, 0, { floors: 1, size: .4 }).door(1.3, h * .45, d / 2);
    }),
    warehouse: B('Warehouse / farm shed', 30, 12, 6, '#c9cdd0', '#9aa3a8', (k, { w, d, h, wall, roof }) => {
        k.box(w, h * .7, d, 0, 0, 0, wall).gable(w + 1, h * .4, d + 1.4, h * .7, roof, wall).windows(w, h * .7, d, 0, { floors: 1, gap: 3, size: .7, color: '#6d7a80' });
        if (w >= d) k.box(.3, h * .6, d * .4, w / 2, 0, 0, DARK); else k.door(w * .4, h * .6, d / 2, 0, DARK);
    }),
    greenhouse: B('Greenhouse', 18, 10, 5, '#d6ece4', '#b9ddd2', (k, { w, d, h, wall, roof }) => {
        const long = w >= d, a = long ? w : d;
        k.box(w, h * .35, d, 0, 0, 0, wall).arch(w, h * .65, d, h * .35, roof, wall);
        for (let i = 0; i <= Math.round(a / 3); i++) { const p = -a / 2 + i * a / Math.round(a / 3); k.box(long ? .15 : w + .1, h * .36, long ? d + .1 : .15, long ? p : 0, 0, long ? 0 : p, TRIM); }
        k.door(1.6, h * .5, d / 2, 0, TRIM);
    }),
    guardhouse: B('Guard house', 4, 4, 4, '#efe8d8', '#1f5a39', (k, { w, d, h, wall, roof }) => {
        k.box(w, h * .75, d, 0, 0, 0, wall).hip(w + 1.4, h * .3, d + 1.4, h * .75, roof).windows(w, h * .75, d, .3, { floors: 1, size: .6 });
    }),
    water_tank: B('Water tank', 6, 6, 14, '#9fb6c4', '#4f78a8', (k, { w, d, h, wall, roof }) => {
        const r = Math.min(w, d) / 2;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, z]) => k.box(.4, h * .65, .4, x * r * .6, 0, z * r * .6, METAL));
        k.box(r * 1.6, .3, r * 1.6, 0, h * .62, 0, METAL).cyl(r, h * .3, 0, h * .65, 0, wall, r, 18).cyl(r * 1.05, h * .08, 0, h * .95, 0, roof, .2, 18);
    }),
};

// floor: how high people stand on it, when that is not just above the ground.
// ---------- Facilities: paint = { name: colour } of one or two parts, which draw() gets as wall and roof ----------
const F = (label, w, d, h, paint, draw) => ({ label, size: { width: w, depth: d, height: h }, color: Object.values(paint)[0], roof: Object.values(paint)[1], paint: Object.keys(paint), draw });

function court(k, w, d, y) {
    const t = .18;
    k.lines([[0, -d / 2, w, t], [0, d / 2, w, t], [-w / 2, 0, t, d], [w / 2, 0, t, d], [0, 0, t, d]], y);
    [-1, 1].forEach(s => {
        k.lines([[s * (w / 2 - 2.9), -d * .16, 5.8, t], [s * (w / 2 - 2.9), d * .16, 5.8, t], [s * (w / 2 - 5.8), 0, t, d * .32]], y);
        k.cyl(.15, 3.4, s * w / 2, 0, 0, METAL, .15, 6).box(.15, 1.2, 2, s * (w / 2 - .5), 2.9, 0, '#ffffff').box(.6, .1, .6, s * (w / 2 - .9), 3, 0, '#d9572b');
    });
}

/** The Philippine flag, w long (and w / 2 high), flying along +x from a pole at x. y is its bottom edge. */
function philippineFlag(k, w, x, y, z) {
    const h = w / 2, t = .05, gold = '#fcd116';
    k.box(w, h / 2, t * 2, x + w / 2, y + h / 2, z, '#0038a8').box(w, h / 2, t * 2, x + w / 2, y, z, '#ce1126');
    // White triangle at the pole, with the sun in its middle and a star in each corner, on both sides of the flag
    const tip = x + h * .866, sx = x + h * .866 / 3, sy = y + h / 2, sun = h * .09, list = [], white = [];
    const star = (cx, cy, r, q) => {
        const p = i => { const a = Math.PI / 2 + i * Math.PI / 5, l = i % 2 ? r * .4 : r; return [cx + Math.cos(a) * l, cy + Math.sin(a) * l]; };
        for (let i = 0; i < 10; i++) list.push([q(cx, cy), q(...p(i)), q(...p(i + 1))]);
    };
    [-1, 1].forEach(s => {
        const q = (a, b, off = 2) => [a, b, z + s * (t + .01 * off)];
        white.push([q(x, y + h, 1), q(x, y, 1), q(tip, sy, 1)]);
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2; list.push([q(sx, sy), q(sx + Math.cos(a) * sun, sy + Math.sin(a) * sun), q(sx + Math.cos(b) * sun, sy + Math.sin(b) * sun)]); }
        for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2 + Math.PI / 8, n = .16;
            list.push([q(sx + Math.cos(a - n) * sun, sy + Math.sin(a - n) * sun), q(sx + Math.cos(a + n) * sun, sy + Math.sin(a + n) * sun), q(sx + Math.cos(a) * sun * 2.1, sy + Math.sin(a) * sun * 2.1)]);
        }
        const r = h * .045;
        star(x + r * 2.2, y + h - r * 3, r, q); star(x + r * 2.2, y + r * 3, r, q); star(tip - r * 3.4, sy, r, q);
    });
    k.faces(white, '#ffffff').faces(list, gold);
}

const STAGE_FLOOR = 1.3;

/** draw() for a tree (one of the kinds in `tree`) in a box with seats */
const treeBox = kind => (k, { w, d, h, wall, roof }) => {
    // A tree in a planter box, with a wide seat all the way around it
    const seat = Math.min(.9, w / 4, d / 4), bw = w - seat * 2, bd = d - seat * 2, top = .6;
    k.box(w - .3, top - .12, d - .3, 0, 0, 0, roof).box(bw, top + .3, bd, 0, 0, 0, roof).box(bw - .3, top + .34, bd - .3, 0, 0, 0, '#6f9a4f');
    // Three planks on each side, with small gaps between them
    const plank = seat / 3;
    for (let i = 0; i < 3; i++) {
        const out = plank * (i + .5), t = plank * .84;
        [-1, 1].forEach(s => k.box(w - out * 2 + t, .12, t, 0, top - .12, s * (d / 2 - out), wall).box(t, .12, d - out * 2 - t, s * (w / 2 - out), top - .12, 0, wall));
    }
    const leaves = new Kit(), size = Math.max(.1, (h - top) / 10);
    tree[kind].draw(leaves);
    leaves.parts.forEach(g => k.parts.push(g.scale(size, size, size).translate(0, top + .2, 0)));
};

const facility = {
    parking: F('Parking lot', 36, 20, .3, { Floor: '#55585b', Lines: '#ffffff' }, (k, { w, d, wall, roof }) => {
        k.box(w, .25, d, 0, 0, 0, wall);
        // Two rows of slots with a driveway between them (one row when it is too narrow for two)
        const rows = d >= 15 ? [-1, 1] : [-1], slot = 5, n = Math.max(1, Math.floor((w - 1) / 2.8)), step = (w - 1) / n, list = [];
        rows.forEach(s => {
            for (let i = 0; i <= n; i++) list.push([-w / 2 + .5 + i * step, s * (d / 2 - .4 - slot / 2), .15, slot]);
            list.push([0, s * (d / 2 - .4), w - 1, .15]);
        });
        k.lines(list, .3, roof);
    }),
    motor_parking: F('Motorcycle parking', 16, 6, 3, { Floor: '#6a6d70', Roof: '#3f8a63' }, (k, { w, d, h, wall, roof }) => {
        const n = Math.max(1, Math.floor(w / 1.3)), list = [];
        k.box(w, .2, d, 0, 0, 0, wall).posts(w - .4, h, d - .4, 5, METAL, .12).box(w + .8, .2, d + .8, 0, h, 0, roof);
        for (let i = 0; i <= n; i++) list.push([-w / 2 + .2 + i * (w - .4) / n, 0, .1, d * .7]);
        k.lines(list, .24);
    }),
    court: F('Basketball court', 28, 15, .3, { Court: '#c9683f', Border: '#3f7d5c' }, (k, { w, d, wall, roof }) => { k.box(w + 3, .2, d + 3, 0, 0, 0, roof).box(w, .24, d, 0, 0, 0, wall); court(k, w, d, .3); }),
    volleyball_court: F('Volleyball court', 18, 9, .3, { Court: '#dd8a45', Border: '#3a78a8' }, (k, { w, d, wall, roof }) => {
        const t = .12, top = 3.1, low = 2, half = d / 2 + .5;
        k.box(w + 5, .2, d + 4, 0, 0, 0, roof).box(w, .24, d, 0, 0, 0, wall);
        k.lines([[0, -d / 2, w, t], [0, d / 2, w, t], [-w / 2, 0, t, d], [w / 2, 0, t, d], [0, 0, t, d], [-w / 6, 0, t, d], [w / 6, 0, t, d]], .3);
        // The net: posts, white bands at the top and bottom, and thin strings
        [-1, 1].forEach(s => k.cyl(.1, top + .1, 0, 0, s * half, METAL, .1, 8).cyl(.22, .9, 0, .2, s * half, '#f2b705', .22, 10));
        k.box(.06, .12, half * 2, 0, top - .12, 0, '#ffffff').box(.05, .07, half * 2, 0, low, 0, '#ffffff');
        for (let y = low + .25; y < top - .15; y += .25) k.box(.03, .03, half * 2, 0, y, 0, DARK);
        const n = Math.max(2, Math.round(half * 2 / .35));
        for (let i = 1; i < n; i++) k.box(.03, top - low, .03, 0, low, -half + half * 2 * i / n, DARK);
    }),
    field: F('Sports field', 90, 60, .3, { Grass: '#7fae5c', Border: '#c9b48a' }, (k, { w, d, wall, roof }) => {
        const t = .35;
        k.box(w, .3, d, 0, 0, 0, roof).box(w - 8, .34, d - 8, 0, 0, 0, wall);
        k.lines([[0, -d / 2 + 6, w - 12, t], [0, d / 2 - 6, w - 12, t], [-w / 2 + 6, 0, t, d - 12], [w / 2 - 6, 0, t, d - 12], [0, 0, t, d - 12]], .4);
        [-1, 1].forEach(s => k.box(.2, 2.4, .2, s * (w / 2 - 6), .3, -3.5, TRIM).box(.2, 2.4, .2, s * (w / 2 - 6), .3, 3.5, TRIM).box(.2, .2, 7.2, s * (w / 2 - 6), 2.7, 0, TRIM));
    }),
    roundabout: F('Roundabout', 24, 24, 10, { Grass: '#6f9a4f', Pole: '#dddddd' }, (k, { w, d, h, wall, roof }) => {
        const r = Math.min(w, d) / 2;
        k.cyl(r, .95, 0, 0, 0, CONCRETE, r, 36).cyl(r * .5, 1.5, 0, 0, 0, TRIM, r * .5, 28).cyl(r * .46, 1.6, 0, 0, 0, wall, r * .46, 28);
        k.cyl(.15, h, 0, 1, 0, roof).ball(.22, 0, h + 1.1, 0, '#d8b04a');
        philippineFlag(k, 3.6, .15, h - 1, 0);
    }),
    plaza: F('Plaza / pavement', 20, 20, .3, { Floor: '#d2c8b4', Lines: '#b3a78f' }, (k, { w, d, wall, roof }) => {
        const list = [];
        k.box(w, .2, d, 0, 0, 0, wall);
        for (let x = -w / 2 + 2; x < w / 2; x += 2) list.push([x, 0, .08, d]);
        for (let z = -d / 2 + 2; z < d / 2; z += 2) list.push([0, z, w, .08]);
        k.lines(list, .23, roof);
    }),
    grass_plaza: F('Plaza with grass', 24, 24, .3, { Pavement: '#d2c8b4', Grass: '#7fae5c' }, (k, { w, d, wall, roof }) => {
        // Pavement with lawns in it: a path around the edge and between the lawns
        const path = Math.min(2, w / 6, d / 6), nx = Math.max(1, Math.round(w / 12)), nz = Math.max(1, Math.round(d / 12));
        const lw = (w - path * (nx + 1)) / nx, ld = (d - path * (nz + 1)) / nz, joints = [];
        k.box(w, .2, d, 0, 0, 0, wall);
        for (let x = -w / 2 + 1; x < w / 2; x++) joints.push([x, 0, .06, d]);
        for (let z = -d / 2 + 1; z < d / 2; z++) joints.push([0, z, w, .06]);
        k.lines(joints, .23, '#b3a78f');
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
            const x = -w / 2 + path + lw / 2 + i * (lw + path), z = -d / 2 + path + ld / 2 + j * (ld + path);
            k.box(lw, .3, ld, x, 0, z, TRIM).box(Math.max(.1, lw - .4), .36, Math.max(.1, ld - .4), x, 0, z, roof);
        }
    }),
    waiting_shed: F('Waiting shed', 8, 4, 3.4, { Posts: METAL, Roof: '#1f5a39' }, (k, { w, d, h, wall, roof }) => k.box(w, .2, d, 0, 0, 0, CONCRETE).posts(w - .6, h * .8, d - .6, 4, wall, .12).gable(w + 1, h * .3, d + 1, h * .8, roof, roof).box(w - 1.4, .5, .6, 0, .2, -d / 2 + .7, WOOD)),
    gate: F('Campus gate', 18, 3, 8, { Posts: '#efe8d8', Roof: '#1f5a39' }, (k, { w, d, h, wall, roof }) => {
        [-1, 1].forEach(s => k.box(d * .8, h * .8, d * .8, s * (w / 2 - d * .4), 0, 0, wall).box(d, .5, d, s * (w / 2 - d * .4), h * .8, 0, roof));
        k.box(w, h * .16, d * .5, 0, h * .84, 0, roof).box(w * .7, h * .05, d * .55, 0, h * .9, 0, '#f2b705');
    }),
    fountain: F('Fountain', 8, 8, 3, { Stone: CONCRETE, Water: '#5fa8cf' }, (k, { w, d, h, wall, roof }) => { const r = Math.min(w, d) / 2; k.cyl(r, .8, 0, 0, 0, wall, r, 28).cyl(r * .88, .85, 0, 0, 0, roof, r * .88, 28).cyl(.4, h * .7, 0, 0, 0, TRIM).cyl(r * .2, .3, 0, h * .7, 0, TRIM, r * .4, 20).cyl(r * .34, .06, 0, h * .7 + .3, 0, '#8fcbe8', r * .34, 20); }),
    pond: F('Pond', 20, 14, .3, { Water: '#4f93b8', Edge: '#a89b7c' }, (k, { w, d, wall, roof }) => k.add(new THREE.CylinderGeometry(1, 1, .3, 36).scale(w / 2, 1, d / 2).translate(0, .15, 0), roof).add(new THREE.CylinderGeometry(1, 1, .36, 36).scale(w / 2 - .8, 1, d / 2 - .8).translate(0, .18, 0), wall)),
    flagpole: F('Flagpole', 3, 3, 12, { Pole: '#e2e2e2', Base: CONCRETE }, (k, { h, wall, roof }) => philippineFlag(k.cyl(1.4, .4, 0, 0, 0, roof).cyl(.12, h, 0, .4, 0, wall, .08, 8), 3, .1, h - 1.1, 0)),
    lamp: F('Lamp post', 2, 1, 6, { Pole: '#44494d', Lamp: '#ffe9a8' }, (k, { h, wall, roof }) => k.cyl(.12, h, 0, 0, 0, wall, .08, 8).box(1.8, .12, .12, .8, h - .1, 0, wall).box(.8, .15, .4, 1.4, h - .25, 0, roof)),
    bench: F('Bench', 2.4, .8, 1.2, { Seat: WOOD, Legs: DARK }, (k, { w, d, h, wall, roof }) => k.box(w, .12, d, 0, h * .42, 0, wall).box(w, h * .4, .1, 0, h * .55, -d / 2, wall).box(.15, h * .42, d, -w * .4, 0, 0, roof).box(.15, h * .42, d, w * .4, 0, 0, roof)),
    stage: { ...F('Open stage', 26, 13, 10, { Walls: '#f3eee2', Roof: '#1f5a39' }, (k, { w, d, h, wall, roof }) => {
        // Open on three sides: a wall with a backdrop behind the floor, and a roof on posts
        const f = STAGE_FLOOR, front = d / 2, back = -d / 2, eave = Math.max(f + 3, h * .76), tall = eave - f - .7, gold = '#f2b705', n = 5, step = .45;
        k.box(w, f, d, 0, 0, 0, CONCRETE).box(w - .2, .06, d - .2, 0, f, 0, WOOD).box(w + .1, .18, .1, 0, f - .2, front, gold);
        [-1, 1].forEach(s => k.box(.1, .18, d + .1, s * w / 2, f - .2, 0, gold));
        // Wide steps in front, narrow ones on both sides
        const sw = w * .5, side = Math.min(2.4, d * .25);
        for (let i = 0; i < n; i++) {
            const y = f * (i + 1) / (n + 1), out = step * (n - i - .5);
            k.box(sw, y, step, 0, 0, front + out, CONCRETE);
            [-1, 1].forEach(s => k.box(step, y, side, s * (w / 2 + out), 0, back + d * .3, CONCRETE));
        }
        // Back wall: highest in the middle, with a lower part and a column on each side
        const mid = w * .56, low = (w * .86 - mid) / 2, z = back + .5;
        k.box(mid, tall, .5, 0, f, z, wall).box(mid + .4, .25, .8, 0, f + tall, z, TRIM);
        k.box(mid * .86, tall * .7, .12, 0, f + tall * .14, z + .3, roof).box(mid * .86 + .4, .16, .16, 0, f + tall * .84, z + .3, gold).box(mid * .86 + .4, .16, .16, 0, f + tall * .14 - .16, z + .3, gold);
        [-1, 1].forEach(s => {
            const x = s * (mid + low) / 2, edge = s * (mid / 2 + low);
            k.box(low, tall * .6, .4, x, f, z, wall).box(low, .2, .6, x, f + tall * .6, z, TRIM);
            k.box(.9, tall * .72, .9, edge, f, z, wall).box(1.2, .3, 1.2, edge, f + tall * .72, z, TRIM);
            k.box(1, 1.8, .9, s * (w / 2 - 1.8), f, front - 1, DARK); // loudspeakers
        });
        // Roof on two posts in front and two at the back, which stand beside the wall
        [-1, 1].forEach(s => [front - .5, back + .5].forEach(z => k.cyl(.28, eave - f, s * (w / 2 - .4), f, z, TRIM, .28, 14).box(.9, .3, .9, s * (w / 2 - .4), f, z, TRIM)));
        k.box(w + .2, .5, .4, 0, eave - .5, front - .5, TRIM).box(w + .2, .5, .4, 0, eave - .5, back + .5, TRIM);
        [-1, 1].forEach(s => k.box(.4, .5, d - 1, s * (w / 2 - .4), eave - .5, 0, TRIM));
        k.box(w + 1.4, .2, d + 1.4, 0, eave, 0, TRIM).box(w + 1.5, .14, .1, 0, eave + .03, front + .72, gold).gable(w + 1.8, Math.max(.8, h - eave - .2), d + 1.8, eave + .2, roof, wall, 'x');
        // Podium
        k.box(.9, 1.3, .6, -w * .18, f, front - 2, WOOD).box(1.1, .12, .8, -w * .18, f + 1.3, front - 2, DARK);
    }), floor: STAGE_FLOOR + .06 },
    tree_bench: F('Tree box with seats', 5, 5, 8, { Seat: WOOD, Box: CONCRETE }, treeBox('broadleaf')),
    acacia_bench: F('Acacia box with seats', 6, 6, 10, { Seat: WOOD, Box: CONCRETE }, treeBox('acacia')),
    fence: F('Fence', 20, .4, 1.8, { Posts: TRIM, Rails: '#1f5a39' }, (k, { w, h, wall, roof }) => {
        const n = Math.max(1, Math.round(w / 2.5));
        for (let i = 0; i <= n; i++) k.box(.2, h, .2, -w / 2 + w * i / n, 0, 0, wall);
        k.box(w, .12, .1, 0, h * .85, 0, roof).box(w, .12, .1, 0, h * .5, 0, roof).box(w, .12, .1, 0, h * .15, 0, roof);
    }),
    pool: F('Swimming pool', 25, 12, .3, { Water: '#4fb3d9', Deck: '#e6e1d3' }, (k, { w, d, wall, roof }) => {
        const ww = Math.max(1, w - 3), wd = Math.max(1, d - 3), lanes = Math.max(1, Math.round(wd / 2.5)), list = [];
        k.box(w, .3, d, 0, 0, 0, roof).box(ww, .32, wd, 0, 0, 0, wall);
        for (let i = 1; i < lanes; i++) list.push([0, -wd / 2 + wd * i / lanes, ww - 1, .12]);
        k.lines(list, .33);
    }),
    // Farmland: big, so drawn with few parts. People can walk on them.
    rice_field: F('Rice field', 60, 40, .4, { Paddy: '#a9cf5e', Dikes: '#8c7b52' }, (k, { w, d, h, wall, roof }) => {
        // Paddies of about 15 m, with dikes between them, and rows of rice across the whole field
        const gap = .9, nx = Math.max(1, Math.round(w / 15)), nz = Math.max(1, Math.round(d / 15));
        const pw = (w - gap * (nx + 1)) / nx, pd = (d - gap * (nz + 1)) / nz, rows = [];
        k.box(w, h * .5, d, 0, 0, 0, roof);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.box(pw, h * .8, pd, -w / 2 + gap + pw / 2 + i * (pw + gap), 0, -d / 2 + gap + pd / 2 + j * (pd + gap), wall);
        for (let z = -d / 2 + 1.5; z < d / 2 - 1; z += 1.5) rows.push([0, z, w - 2, .35]);
        k.lines(rows, h * .8 + .02, '#8fbf4a');
    }),
    sugarcane: F('Sugarcane field', 50, 30, 3.2, { Cane: '#7fae4a', Soil: '#8a6e4b' }, (k, { w, d, h, wall, roof }) => {
        k.box(w, .2, d, 0, 0, 0, roof);
        for (let z = -d / 2 + 1.2; z < d / 2 - .8; z += 2.2) k.box(w - 1.5, h * .8, 1, 0, .2, z, wall).box(w - 1.5, h * .2, 1.6, 0, h * .8, z, '#9cc25a');
    }),
    farm_plot: F('Farm plot', 30, 20, .5, { Soil: '#8a6e4b', Crops: '#5f9a3f' }, (k, { w, d, h, wall, roof }) => {
        k.box(w, .2, d, 0, 0, 0, wall);
        for (let z = -d / 2 + 1; z < d / 2 - .5; z += 1.6) k.box(w - 1.4, Math.max(.1, h - .2), .7, 0, .2, z, roof);
    }),
    firing_range: F('Firing range', 60, 50, 3, { Ground: '#d8cfae', Berm: '#7a6a48' }, (k, { w, d, h, wall, roof }) => {
        // An earth wall with targets at the back, lanes, and a shed to shoot from at the front
        const back = -d / 2, front = d / 2, lanes = Math.max(1, Math.floor(w / 5)), lines = [];
        k.box(w, .2, d, 0, 0, 0, wall).box(w, h, 3, 0, 0, back + 1.5, roof);
        for (let i = 0; i < lanes; i++) {
            const x = -w / 2 + w * (i + .5) / lanes;
            k.box(.1, 1.2, .1, x, .2, back + 4.5, WOOD).box(1.2, 1.4, .12, x, 1.4, back + 4.5, '#ffffff').box(.5, .5, .14, x, 1.85, back + 4.5, '#c94f3d');
        }
        for (let i = 0; i <= lanes; i++) lines.push([-w / 2 + w * i / lanes, 0, .15, d - 8]);
        k.lines(lines, .22, '#ffffff');
        const sw = Math.min(w - 2, 24), sz = front - 3;
        k.box(sw, .3, 5, 0, 0, sz, CONCRETE).posts(sw - .6, 2.8, 4.4, 4, METAL, .12).box(sw + 1, .25, 6, 0, 2.8, sz, '#1f5a39').box(sw - 1, 1, .2, 0, .3, sz - 2, WOOD);
    }),
};

// ---------- Trees: drawn 10 m tall, then scaled to the height of each tree ----------
const T = (label, height, draw) => ({ label, size: { height }, draw });
const TRUNK = '#5b4330';

const tree = {
    broadleaf: T('Leafy tree', 10, k => k.cyl(.55, 4.5, 0, 0, 0, TRUNK, .35, 6).ball(3.6, 0, 6, 0, '#4f8a3c', 1.1, 0)),
    mango: T('Mango tree', 11, k => k.cyl(.8, 4, 0, 0, 0, TRUNK, .5, 6).ball(3.4, -1.6, 6, .6, '#3f7a33', .95, 0).ball(3.2, 1.8, 6.2, -.5, '#4a8739', .95, 0).ball(2.8, 0, 7.4, .4, '#5a9545', .9, 0)),
    acacia: T('Acacia', 12, k => k.cyl(.6, 6.5, 0, 0, 0, TRUNK, .4, 6).ball(5.4, 0, 8, 0, '#5d9440', .34, 1)),
    coconut: T('Coconut palm', 13, k => {
        k.cyl(.4, 8.6, 0, 0, 0, '#8d7355', .25, 7);
        for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2, p = (r, y, t = 0) => [Math.cos(a + t) * r, y, Math.sin(a + t) * r];
            k.faces([[p(0, 8.6), p(2.1, 9.7, -.25), p(2.1, 9.7, .25)], [p(2.1, 9.7, -.25), p(2.1, 9.7, .25), p(4.2, 7.9)]], i % 2 ? '#4c8f3f' : '#5fa34c');
        }
        [0, 2, 4].forEach(a => k.ball(.35, Math.cos(a) * .5, 8.3, Math.sin(a) * .5, '#8a6238', 1, 0));
    }),
    pine: T('Pine tree', 12, k => { k.cyl(.4, 3, 0, 0, 0, TRUNK, .3, 6); [[2.8, 4, 2], [2.2, 3.6, 4.4], [1.5, 3.2, 6.8]].forEach(([r, h, y]) => k.cyl(r, h, 0, y, 0, '#2f6b45', 0, 8)); }),
    banana: T('Banana plant', 4, k => {
        k.cyl(.9, 5, 0, 0, 0, '#8aa35a', .6, 7);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, p = (r, y, t = 0) => [Math.cos(a + t) * r, y, Math.sin(a + t) * r]; k.faces([[p(0, 5), p(2.6, 9.6, -.3), p(2.6, 9.6, .3)], [p(2.6, 9.6, -.3), p(2.6, 9.6, .3), p(5, 7)]], i % 2 ? '#6fb04c' : '#5c9c3f'); }
    }),
    bush: T('Bush', 2.5, k => k.ball(5, -2, 4, 0, '#4c8a3d', .85, 0).ball(4.4, 3, 3.6, 1.5, '#5a9a48', .85, 0).ball(4, 1, 5.4, -2, '#66a552', .85, 0)),
    flowers: T('Flower bed', 1.5, k => { k.cyl(7, 2.5, 0, 0, 0, '#5a9a48', 6, 10); ['#e0568a', '#f2b705', '#ffffff', '#d9432f', '#e0568a', '#f2b705', '#a65bd1'].forEach((c, i) => k.ball(1.7, i ? Math.cos(i) * 4 : 0, 4, i ? Math.sin(i) * 4 : 0, c, 1, 0)); }),
};

// ---------- Vehicles ----------
const V = (label, width, depth, height, color, draw) => ({ label, size: { width, depth, height }, color, draw });

const vehicle = {
    car: V('Car', 5.4, 2.3, 1.9, '#c0392b', (k, { color }) => { k.box(5.4, .8, 2.2, 0, .45, 0, color).box(2.9, .75, 1.95, -.3, 1.25, 0, GLASS).box(2.5, .1, 1.9, -.3, 2, 0, color).box(.1, .25, 1.8, 2.72, .8, 0, '#fff3c4').box(.1, .25, 1.8, -2.72, .8, 0, '#8e1c12'); wheels(k, 1.7, 1, .5); }),
    van: V('Van / SUV', 6, 2.5, 2.6, '#e8ebee', (k, { color }) => { k.box(6, 1, 2.4, 0, .5, 0, color).box(4.6, .85, 2.25, -.6, 1.5, 0, GLASS).box(4.8, .2, 2.4, -.6, 2.35, 0, color).box(.1, .3, 2, 3.02, .9, 0, '#fff3c4'); wheels(k, 1.9, 1.1, .55); }),
    motorcycle: V('Motorcycle', 2.6, .9, 1.6, '#1f5fa8', (k, { color }) => k.wheel(.45, .2, .95, 0).wheel(.45, .2, -.95, 0).box(1.4, .4, .35, 0, .55, 0, DARK).box(.7, .35, .45, .3, .9, 0, color).box(.9, .15, .4, -.5, .95, 0, DARK).box(.12, .7, .12, .8, .7, 0, METAL).box(.12, .1, 1, .7, 1.4, 0, DARK)),
    tricycle: V('Tricycle', 3.2, 2.4, 2.3, '#e0a93a', (k, { color }) => k.wheel(.45, .2, 1.1, -.5).wheel(.45, .2, -.9, -.5).wheel(.45, .2, -.5, 1.1).box(1.7, .5, .4, 0, .6, -.5, DARK).box(.1, .8, .9, .9, .8, -.5, METAL).box(2, .9, 1.3, 0, .5, .5, color).box(1.6, .6, 1.2, .1, 1.4, .5, GLASS).box(2.7, .15, 2.3, 0, 2.1, 0, color)),
    jeepney: V('Jeepney', 8, 2.6, 2.9, '#c94f3d', (k, { color }) => { k.box(6, 1, 2.5, -1, .6, 0, color).box(5.8, .8, 2.3, -1, 1.6, 0, '#33424c').box(6.4, .25, 2.7, -.9, 2.4, 0, '#d9dde0').box(1.9, 1, 1.8, 2.9, .6, 0, '#d9dde0').box(6.02, .25, 2.54, -1, 1, 0, '#f2b705'); wheels(k, 2.7, 1.1, .6); }),
    bus: V('School bus', 11, 3, 3.6, '#1f7a4c', (k, { color }) => { k.box(11, 1.4, 2.9, 0, .6, 0, color).box(10.6, 1, 2.8, 0, 2, 0, GLASS).box(11, .4, 2.9, 0, 3, 0, color).box(11.04, .25, 2.94, 0, 1.4, 0, '#f2b705'); wheels(k, 3.6, 1.3, .65); }),
};

function wheels(k, x, z, r) { [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => k.wheel(r, .35, a * x, b * z)); }

// ---------- People: draw() is the body; the two legs are separate so they can swing ----------
const N = (label, color, legs, draw) => ({ label, size: { height: 2.4 }, color, legs, draw });
const SKIN = '#c68d63', HAIR = '#2a1d16';
const trunk = (k, color) => k.box(.4, .85, .65, 0, 1, 0, color).ball(.27, 0, 2.12, 0, SKIN).ball(.29, -.05, 2.2, 0, HAIR, .85);
const torso = (k, color) => trunk(k, color).box(.2, .75, .18, 0, 1.05, .43, color).box(.2, .75, .18, 0, 1.05, -.43, color);
// A bare arm with a short sleeve, hanging down on side s (1 or -1)
const arm = (k, color, s) => k.box(.2, .28, .18, 0, 1.52, s * .43, color).box(.15, .5, .15, 0, 1.02, s * .43, SKIN);

// Sports: every player has a ball. ball = { radius, colours (mixed over its faces) }, and play(parts, t, going) moves
// it: t is the time in seconds, parts = { ball, lift(y) }, where lift() makes the player jump.
const S = (label, color, shorts, ball, extra, play, draw) => ({ ...N(label, color, SKIN, draw), shorts, ball, play, speed: 3.6, ...extra });

const person = {
    student: N('Student', '#ffffff', '#1f5a39', (k, { color }) => torso(k, color).box(.28, .6, .5, -.34, 1.15, 0, '#2f6fb5')),
    // Blouse, a green skirt over bare legs, long hair down the back, and a bag on the shoulder
    student_female: N('Student (female)', '#ffffff', SKIN, (k, { color }) => torso(k, color)
        .cyl(.44, .55, 0, .5, 0, '#1f5a39', .3, 12)
        .box(.16, .6, .5, -.2, 1.65, 0, HAIR)
        .box(.08, .64, .06, .05, 1.22, .54, '#7a3b5a').box(.32, .3, .12, .05, .95, .6, '#c0587e')),
    employee: N('Employee', '#2f7a55', '#3a3f45', (k, { color }) => torso(k, color).box(.05, .3, .2, .22, 1.3, .12, '#ffffff')),
    faculty: N('Faculty', '#8c2f39', '#22262b', (k, { color }) => torso(k, color).box(.05, .55, .12, .22, 1.2, 0, '#f2b705').box(.5, .4, .12, .1, .75, .6, WOOD)),
    basketball: S('Basketball player', '#e0782f', '#26303a', { radius: .21, colours: ['#d9702b', '#d9702b', '#d9702b', '#8a3f14'] }, { roam: 7 }, ({ ball }, t) => {
        ball.position.set(.62, .21 + Math.abs(Math.cos(t * 5.5)) * .95, .43); ball.rotation.z = -t * 4;
    }, (k, { color }) => arm(trunk(k, color).box(.2, .28, .18, 0, 1.52, .43, color).box(.65, .14, .14, .35, 1.42, .43, SKIN), color, -1)),
    soccer: S('Soccer player', '#1f7a4c', '#ffffff', { radius: .19, colours: ['#ffffff', '#ffffff', '#ffffff', '#22262b'] }, { roam: 15 }, ({ ball }, t, going) => {
        ball.position.set(going ? .75 + Math.abs(Math.sin(t * 4)) * .55 : .6, .19, .12); if (going) ball.rotation.z = -t * 12;
    }, (k, { color }) => arm(arm(trunk(k, color), color, 1), color, -1)),
    volleyball: S('Volleyball player', '#2f6fb5', '#22262b', { radius: .2, colours: ['#f6d64a', '#f6d64a', '#ffffff', '#2f6fb5'] }, { move: 'still', roam: 4 }, ({ ball, lift }, t) => {
        // Plays the ball straight up: it flies for most of the time and the player jumps to meet it
        const beat = t / 1.7 % 1, near = Math.min(beat, 1 - beat);
        lift(near < .14 ? Math.cos(near / .14 * Math.PI / 2) * .45 : 0);
        ball.position.set(.3, 3.2 + 4 * beat * (1 - beat) * 2.4, 0); ball.rotation.z = t * 3;
    }, (k, { color }) => [-1, 1].forEach(s => k.box(.2, .3, .18, .03, 1.65, s * .4, color).box(.15, .75, .15, .15, 1.9, s * .3, SKIN)) ?? trunk(k, color)),
};

// walk: no vehicles. water: nobody walks or drives on it. cover: posts and a roof along it. paint: names of the colours that can be changed.
const road = {
    asphalt: { label: 'Asphalt road', width: 8, color: '#5f6163', line: '#f1e9c8' },
    concrete: { label: 'Concrete road', width: 6, color: '#bdb8ac' },
    avenue: { label: 'Avenue with island', width: 14, color: '#bdb8ac', median: '#7fa35f' },
    dirt: { label: 'Dirt road', width: 5, color: '#a98a5f' },
    footpath: { label: 'Footpath', width: 2.5, color: '#d8ccb4', walk: true },
    covered_walk: { label: 'Footwalk with roof', width: 3, color: '#cfc9bc', roof: '#1f7a4c', paint: ['Floor', 'Roof'], posts: '#e8e6df', cover: true, walk: true },
    creek: { label: 'Creek / river', width: 7, color: '#5d9fc4', water: true },
};

export const PRESETS = { building, road, tree, person, vehicle, facility };

export const TYPES = {
    building: { label: 'Buildings', one: 'building', icon: 'ti ti-building' },
    road: { label: 'Roads', one: 'road', icon: 'ti ti-road' },
    tree: { label: 'Trees', one: 'tree', icon: 'ti ti-tree' },
    person: { label: 'People', one: 'person', icon: 'ti ti-users' },
    vehicle: { label: 'Vehicles', one: 'vehicle', icon: 'ti ti-car' },
    facility: { label: 'Facilities', one: 'facility', icon: 'ti ti-parking' },
};

export const presetOf = o => PRESETS[o.type][o.preset] ?? Object.values(PRESETS[o.type])[0];

/** A new object of this kind, with its usual size and colours */
export function create(type, preset, x, z) {
    const p = PRESETS[type][preset], o = { type, preset, x, z, rotation: 0, ...p.size };
    if (type === 'road') o.width = p.width; else if (p.color) o.color = p.color;
    if (p.roof) o.roof_color = p.roof;
    if (type === 'person') Object.assign(o, { move: p.move ?? 'wander', roam: p.roam ?? 20 });
    if (type === 'vehicle') o.move = 'still';
    return o;
}

// ---------- 3D models ----------
export const MATERIAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
const PICK = new THREE.MeshBasicMaterial({ visible: false });
const shared = new Map(); // trees, people and vehicles look the same, so they share geometry
const cached = (key, make) => { if (!shared.has(key)) shared.set(key, make()); return shared.get(key); };

export const treeGeometry = preset => cached('tree:' + preset, () => { const k = new Kit(); (tree[preset] ?? tree.broadleaf).draw(k); return k.merge(); });

function legGeometry({ legs, shorts }) {
    return cached(`leg:${legs}:${shorts}`, () => {
        const k = new Kit().box(.24, .95, .24, 0, -.95, 0, legs).box(.4, .12, .26, .07, -1, 0, shorts ? '#f4f4f4' : DARK);
        return (shorts ? k.box(.31, .5, .31, 0, -.48, 0, shorts) : k).merge();
    });
}

function ballGeometry({ radius, colours }) {
    return cached(`ball:${radius}:${colours}`, () => {
        const g = new Kit().ball(radius, 0, 0, 0, '#ffffff', 1, 2).merge(), c = new THREE.Color(), list = g.attributes.color;
        // The faces of the 20 large triangles of the ball are coloured group by group
        for (let i = 0; i < list.count; i++) { c.set(colours[Math.floor(i / 3 / 4) % colours.length]); list.setXYZ(i, c.r, c.g, c.b); }
        return g;
    });
}

const paths = new WeakMap(); // object => its path

/**
 * The line a road really follows, as a list of [x, z]. Straight roads: its points. Curved roads: a smooth line through
 * all its points; `curve` (1 to 100) is how round the bends are. path.knots[i] is where point i of the road is in it.
 */
export function pathOf(o) {
    if (!paths.has(o)) paths.set(o, makePath(o.points, (o.curve ?? 0) / 100));
    return paths.get(o);
}

function makePath(points, curve) {
    const pts = points.filter((p, i) => !i || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > .01);
    if (!curve || pts.length < 3 || pts.length < points.length) return Object.assign([...points], { knots: points.map((p, i) => i) });

    const n = pts.length, legs = pts.slice(1).map((p, i) => { const x = p[0] - pts[i][0], z = p[1] - pts[i][1], len = Math.hypot(x, z); return { x: x / len, z: z / len, len }; });
    const norm = (x, z) => { const l = Math.hypot(x, z); return l > 1e-6 ? [x / l, z / l] : null; };
    // Direction of the road in each point: between the directions before and after it, closest to the shorter side
    const dir = pts.map((p, i) => {
        const a = legs[i - 1], b = legs[i];
        return a && b ? norm(a.x * b.len + b.x * a.len, a.z * b.len + b.z * a.len) ?? [-a.z, a.x] : null;
    });
    // At the two ends: mirrored, so that a road with one bend becomes a round arc
    const mirror = (d, leg) => { const k = 2 * (d[0] * leg.x + d[1] * leg.z); return [k * leg.x - d[0], k * leg.z - d[1]]; };
    dir[0] = mirror(dir[1], legs[0]); dir[n - 1] = mirror(dir[n - 2], legs[n - 2]);

    const path = [[...pts[0]]], knots = [0];
    legs.forEach((leg, i) => {
        const a = pts[i], b = pts[i + 1], reach = curve * leg.len * .36, steps = Math.max(8, Math.min(40, Math.ceil(leg.len / 2.5)));
        const c = [a[0] + dir[i][0] * reach, a[1] + dir[i][1] * reach], d = [b[0] - dir[i + 1][0] * reach, b[1] - dir[i + 1][1] * reach];
        for (let s = 1; s <= steps; s++) {
            const t = s / steps, u = 1 - t, f = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
            path.push([0, 1].map(k => f[0] * a[k] + f[1] * c[k] + f[2] * d[k] + f[3] * b[k]));
        }
        knots.push(path.length - 1);
    });
    return Object.assign(path, { knots });
}

/** Posts and a gable roof all along a path of width w */
function cover(k, path, w, posts, roof) {
    const high = 3.2, ridge = high + Math.min(1.6, w * .24), eave = w / 2 + .45, pts = path.filter((q, i) => !i || Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) > .01);
    if (pts.length < 2) return;
    const legs = pts.slice(1).map((q, i) => { const x = q[0] - pts[i][0], z = q[1] - pts[i][1], len = Math.hypot(x, z); return { x: x / len, z: z / len, len }; });
    // Sideways direction in each point; longer in a corner, so that the roof keeps its width there
    const side = pts.map((q, i) => {
        const a = legs[i - 1] ?? legs[i], b = legs[i] ?? a, x = -(a.z + b.z), z = a.x + b.x, len = Math.hypot(x, z) || 1, reach = Math.min(2, 2 / len);
        return [x / len * reach, z / len * reach];
    });
    const at = (i, off, y) => [pts[i][0] + side[i][0] * off, y, pts[i][1] + side[i][1] * off], faces = [], edge = [];
    legs.forEach((leg, i) => [-1, 1].forEach(s => {
        faces.push([at(i, s * eave, high), at(i + 1, s * eave, high), at(i + 1, 0, ridge), at(i, 0, ridge)]);
        edge.push([at(i, s * eave, high), at(i + 1, s * eave, high), at(i + 1, s * eave, high - .2), at(i, s * eave, high - .2)]);
    }));
    k.faces(faces, roof).faces(edge, TRIM);
    [0, pts.length - 1].forEach(i => k.faces([[at(i, -eave, high), at(i, eave, high), at(i, 0, ridge)]], roof));
    // A pair of posts about every 4 m, with a beam between them
    const total = legs.reduce((sum, l) => sum + l.len, 0), inset = Math.min(.3, total / 4), n = Math.max(1, Math.round((total - inset * 2) / 4)), off = Math.max(.3, w / 2 - .15);
    let i = 0, before = 0;
    for (let c = 0; c <= n; c++) {
        const d = inset + (total - inset * 2) * c / n;
        while (i < legs.length - 1 && before + legs[i].len < d) before += legs[i++].len;
        const leg = legs[i], x = pts[i][0] + leg.x * (d - before), z = pts[i][1] + leg.z * (d - before);
        [-1, 1].forEach(s => k.cyl(.1, high, x - leg.z * off * s, 0, z + leg.x * off * s, posts, .1, 8));
        k.add(new THREE.BoxGeometry(.12, .14, off * 2).rotateY(-Math.atan2(leg.z, leg.x)).translate(x, high - .1, z), posts);
    }
}

function roadGeometry(o) {
    const p = presetOf(o), k = new Kit(), pts = pathOf(o), w = o.width, curved = pts.length > o.points.length, color = (p.paint && o.color) || p.color;
    if (p.cover) cover(k, pts, w, p.posts, o.roof_color ?? p.roof);
    const strip = (a, b, width, y, tint, from = 0, to = 1) => {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1, nx = -dz / len * width / 2, nz = dx / len * width / 2;
        const s = [a[0] + dx * from, a[1] + dz * from], e = [a[0] + dx * to, a[1] + dz * to];
        k.faces([[[s[0] - nx, y, s[1] - nz], [s[0] + nx, y, s[1] + nz], [e[0] + nx, y, e[1] + nz], [e[0] - nx, y, e[1] - nz]]], tint);
    };
    const disc = ([x, z], r, y, tint) => k.add(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2).translate(x, y, z), tint);
    if (curved) {
        // One band whose pieces share their edges, so that the sides of the road are smooth
        const side = pts.map((q, i) => {
            const a = pts[i - 1] ?? q, b = pts[i + 1] ?? q, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
            return [-dz / len, dx / len];
        });
        const band = (width, y, tint) => k.faces(pts.slice(1).map((b, i) => {
            const a = pts[i], m = side[i], n = side[i + 1], h = width / 2;
            return [[a[0] - m[0] * h, y, a[1] - m[1] * h], [a[0] + m[0] * h, y, a[1] + m[1] * h], [b[0] + n[0] * h, y, b[1] + n[1] * h], [b[0] - n[0] * h, y, b[1] - n[1] * h]];
        }), tint);
        band(w, 0, color);
        pts.knots.forEach(i => disc(pts[i], w / 2, 0, color));
        if (p.median) { band(w * .1, .15, p.median); [pts[0], pts.at(-1)].forEach(q => disc(q, w * .05, .15, p.median)); }
        if (p.line) {
            let s = 0; // distance from the start: 3 m of line, 4 m without
            pts.slice(1).forEach((b, i) => {
                const a = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
                for (let d = Math.floor((s - 5) / 7) * 7 + 2; d < s + len; d += 7) {
                    const from = Math.max(0, (d - s) / len), to = Math.min(1, (d + 3 - s) / len);
                    if (to > from) strip(a, b, .3, .12, p.line, from, to);
                }
                s += len;
            });
        }
        return k.merge();
    }
    pts.forEach((b, i) => {
        disc(b, w / 2, 0, color);
        if (p.median) disc(b, w * .05, .15, p.median);
        if (!i) return;
        const a = pts[i - 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        strip(a, b, w, 0, color);
        if (p.median) strip(a, b, w * .1, .15, p.median);
        if (p.line) for (let s = 2; s + 3 < len; s += 7) strip(a, b, .3, .12, p.line, s / len, (s + 3) / len);
    });
    return k.merge();
}

/** The 3D model of an object. Roads use map coordinates; everything else must be placed with position / rotation. */
export function buildModel(o) {
    const p = presetOf(o);
    if (o.type === 'tree') return new THREE.Mesh(treeGeometry(o.preset), MATERIAL);
    if (o.type === 'road') { const m = new THREE.Mesh(roadGeometry(o), MATERIAL); m.userData.own = true; return m; }
    if (o.type === 'person') {
        const g = new THREE.Group(), color = o.color ?? p.color;
        const body = new THREE.Mesh(cached(`person:${o.preset}:${color}`, () => { const k = new Kit(); p.draw(k, { color }); return k.merge(); }), MATERIAL);
        const legs = [-.17, .17].map(z => { const l = new THREE.Mesh(legGeometry(p), MATERIAL); l.position.set(0, 1, z); return l; });
        // People are small, so a bigger invisible box makes them easy to click
        const pick = new THREE.Mesh(cached('pick', () => new THREE.BoxGeometry(1.6, 2.8, 1.6).translate(0, 1.4, 0)), PICK);
        g.add(body, ...legs, pick); g.userData.legs = legs;
        if (p.play) {
            const ball = new THREE.Mesh(ballGeometry(p.ball), MATERIAL), lift = y => { body.position.y = y; legs.forEach(l => { l.position.y = 1 + y; }); };
            g.add(ball);
            const start = Math.random() * 10; // so that a team does not move as one
            g.userData.play = (t, going) => p.play({ ball, lift }, t + start, going);
            p.play({ ball, lift }, .05, true); // the pose in the palette
        }
        return g;
    }
    if (o.type === 'vehicle') {
        const color = o.color ?? p.color;
        return new THREE.Mesh(cached(`vehicle:${o.preset}:${color}`, () => { const k = new Kit(); p.draw(k, { color }); return k.merge(); }), MATERIAL);
    }
    const k = new Kit();
    p.draw(k, { w: o.width, d: o.depth, h: o.height, wall: o.color ?? p.color, roof: o.roof_color ?? p.roof });
    const m = new THREE.Mesh(k.merge(), MATERIAL);
    m.userData.own = true; // not shared: dispose it with the object
    return m;
}

/** How much a model is scaled to reach the object's height (trees and people are drawn at one size) */
export const scaleOf = o => o.type === 'tree' ? (o.height ?? 10) / 10 : o.type === 'person' ? (o.height ?? 2.4) / 2.4 : 1;

/** A small picture of every preset, for the palette: { 'building:gymnasium': dataURL, ... }. Roads also have 'road:asphalt:curved'. */
export function renderThumbnails(size = 112) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(size, size * .75, false);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 4 / 3, .1, 2000), out = {};
    const sun = new THREE.DirectionalLight('#ffffff', 2.2);
    sun.position.set(1, 2, 2);
    scene.add(new THREE.HemisphereLight('#ffffff', '#8a9a80', 1.6), sun);
    const all = Object.entries(PRESETS).flatMap(([type, list]) => Object.keys(list).flatMap(preset => type === 'road' ? [[type, preset], [type, preset, 'curved']] : [[type, preset]]));
    for (const [type, preset, curved] of all) {
        const o = create(type, preset, 0, 0);
        if (curved) Object.assign(o, { points: [[-15, 8], [-3, -8], [15, -2]], curve: 100 });
        else if (type === 'road') o.points = [[-14, 8], [-2, -3], [14, -6]];
        const model = buildModel(o), sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());
        scene.add(model);
        const dist = sphere.radius / Math.sin(Math.PI / 12) * .86;
        camera.position.copy(sphere.center).add(new THREE.Vector3(.55, .5, .75).normalize().multiplyScalar(dist));
        camera.lookAt(sphere.center);
        renderer.render(scene, camera);
        out[[type, preset, curved].filter(Boolean).join(':')] = renderer.domElement.toDataURL('image/png');
        scene.remove(model);
        if (model.userData.own) model.geometry.dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
    return out;
}
