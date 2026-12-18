/*
 * The 3D campus editor (resources/views/pages/admin/campus/index.blade.php). What can be placed is in catalog.js.
 *
 * Every object is a plain record, the same as a row of campus_objects. All changes go through commit(), which keeps
 * the undo history and marks what must be saved; "Save" then sends only those objects to the server.
 *
 * With `viewer` ({ top, names, moving, wheel }) it only shows the map: no tools, nothing can be changed. That is the page
 * for visitors and other websites (pages/campus-shared.blade.php), which has only a few of the editor's elements.
 */
import * as THREE from '../../uilibs/plugins/three/three.module.min.js';
import { OrbitControls } from '../../uilibs/plugins/three/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from '../../uilibs/plugins/three/CSS2DRenderer.js';

// Traced from the site development plan (July 8, 2025): the open land of the campus, and its forests: [outline, ...holes]
const CAMPUS_AREA = [[-807,-477],[591.1,-477],[591.1,679.5],[-807,679.5]];
const FOREST = [
    [[[-385.5,623],[-407.6,623],[-412.7,634.8],[-436.4,634.8],[-455.9,656.4],[-462.6,669.2],[-462.6,681.6],[-397.3,681.6],[-397.3,668.7],[-386,655.4]]],
    [[[-565.9,431.8],[-589,431.2],[-615.8,408.1],[-629.6,408.1],[-739.1,465.2],[-753.5,509.9],[-759.7,560.3],[-732.5,599.8],[-733.5,635.3],[-753.5,669.2],[-753.5,681.6],[-507.8,681.6],[-507.8,669.2],[-538.2,642.5],[-538.2,635.3],[-498.1,587.5],[-488.8,583.9],[-488.8,571.1],[-498.6,569],[-515.5,535.6],[-565.4,515.5],[-555.6,455.9],[-565.4,448.2]]],
    [[[-320.7,-118.2],[-333.1,-118.2],[-358.3,-78.6],[-358.3,-66.3],[-343.9,-46.8],[-343.4,-38],[-415.8,56],[-415.8,76.1],[-429.2,86.9],[-426.1,109.5],[-591.6,289.4],[-604.5,289.9],[-601.9,306.9],[-589.6,306.9],[-577.2,299.1],[-570,299.1],[-569.5,315.1],[-561.8,315.1],[-559.2,320.2],[-546.9,320.2],[-546.4,315.6],[-540.2,313.5],[-538.7,307.9],[-503.7,276],[-505.3,252.4],[-518.1,251.9],[-526.9,268.3],[-541.2,280.1],[-549,279.6],[-547.9,269.9],[-542.3,269.3],[-525.8,249.3],[-520.2,249.3],[-520.2,243.1],[-440.5,154.7],[-431.2,152.7],[-429.2,141.3],[-416.9,133.1],[-416.9,124.9],[-406.6,119.8],[-406.1,113.6],[-398.9,113.6],[-398.4,121.3],[-403.5,121.8],[-403.5,127.5],[-412.7,134.2],[-415.3,144.9],[-427.6,154.7],[-427.6,160.4],[-490.4,230.8],[-490.9,244.2],[-412.7,294.5],[-413.3,302.2],[-421,302.2],[-442,288.4],[-454.9,288.4],[-461.6,323.3],[-401.4,374.2],[-369.6,393.7],[-356.2,393.7],[-356.2,385],[-344.4,365.5],[-344.4,352.6],[-390.6,323.3],[-390.6,307.9],[-395.8,302.7],[-392.2,274],[-321.8,255.5],[-254.9,209.2],[-226.7,179.9],[-218.5,180.4],[-208.7,193.8],[-189.7,193.8],[-183.5,182.5],[-165.5,180.9],[-165.5,165],[-157.3,162.4],[-157.3,149.1],[-164,140.8],[-164,133.6],[-153.2,131.1],[-153.2,116.7],[-184,115.7],[-213.3,97.7],[-213.3,90],[-205.6,77.1],[-197.4,76.1],[-197.4,63.2],[-190.2,50.9],[-168.1,47.3],[-169.6,32.4],[-221,5.1],[-221.5,-9.8],[-234.9,-29.8],[-249.3,-35.5],[-245.7,-61.2],[-266.3,-67.8],[-270.4,-83.3],[-290.4,-94.6],[-291.4,-102.8],[-305.8,-103.3],[-320.2,-111.5]],[[-295,35.5],[-287.3,41.6],[-287.3,48.8],[-302.7,69.9],[-310.5,69.9],[-323.8,58.6],[-322.8,42.7],[-308.4,42.1],[-305.3,35.5]]],
    [[[-277,-234.9],[-307.4,-184.5],[-307.4,-171.7],[-267.3,-146],[-254.9,-146],[-246.7,-161.4],[-239.5,-166],[-233.4,-180.4],[-233.4,-192.8],[-246.2,-201],[-248.8,-227.2],[-264.7,-234.9]]],
    [[[-220,-324.8],[-251.3,-300.2],[-264.7,-263.7],[-264.7,-250.3],[-235.9,-233.9],[-216.9,-234.9],[-208.7,-243.1],[-199.4,-242.6],[-193.8,-238],[-195.8,-207.7],[-177.3,-193.8],[-157.3,-192.8],[-149.6,-214.3],[-135.7,-214.3],[-125.9,-229.8],[-117.2,-229.8],[-94.1,-219],[-85.8,-208.7],[-78.6,-208.7],[-36.5,-183.5],[-36,-168.6],[-9.8,-169.6],[-9.8,-185],[-1.5,-196.3],[6.2,-196.3],[21.6,-184.5],[36,-184.5],[41.1,-174.8],[54,-166],[66.3,-166],[66.8,-192.8],[54.5,-208.2],[45.7,-210.7],[46.3,-231.3],[42.1,-234.4],[44.7,-248.3],[55,-248.8],[55.5,-258],[72.5,-258],[72.5,-275.5],[82.2,-278.1],[90.5,-272.9],[90.5,-265.2],[79.2,-262.7],[79.2,-250.3],[88.4,-245.2],[88.4,-240],[103.8,-238],[103.8,-230.3],[97.1,-229.2],[97.1,-223.6],[71.4,-197.4],[71.4,-182.5],[76.1,-182.5],[77.1,-177.8],[76.1,-142.4],[49.3,-143.4],[49.9,-127],[73,-126.4],[68.9,-91],[73,-90.5],[77.6,-76.6],[83.3,-75.6],[78.6,-61.2],[54,-61.7],[54.5,-35],[72,-25.2],[73.5,-18.5],[84.3,-18],[79.2,28.8],[62.2,30.8],[60.7,56.5],[22.6,72.5],[-8.7,69.9],[-10.3,85.3],[8.2,87.4],[8.7,95.6],[-5.7,123.9],[-23.6,126.4],[-20.6,149.1],[-25.2,159.9],[-50.4,163.5],[-50.4,175.8],[-40.6,177.8],[-41.1,188.6],[-57.6,206.1],[-67.3,209.7],[-72.5,222],[-110.5,269.9],[-109,308.9],[-96.6,308.9],[-68.4,263.2],[-57.6,262.1],[-57.1,244.7],[-37.5,214.9],[-10.8,224.1],[31.4,252.9],[32.9,276],[39.1,276],[43.2,281.2],[54.5,323.8],[20.6,401.4],[20.6,414.3],[104.3,448.7],[105.4,456.9],[81.2,563.9],[-8.7,638.4],[-7.7,681.6],[105.4,681.6],[106.9,666.7],[143.4,637.4],[187.1,555.6],[197.9,375.2],[154.7,263.2],[155.2,251.9],[166.5,223.6],[164.5,158.8],[175.3,119.8],[235.9,72],[233.9,32.4],[226.7,24.2],[226.7,17],[230.8,15.9],[234.4,6.7],[234.4,-7.2],[228.7,-20],[231.3,-35],[275.5,-26.2],[313.5,-76.1],[323.8,-105.9],[316.6,-170.6],[290.4,-189.2],[237,-189.2],[229.2,-184.5],[222,-184.5],[221.5,-189.2],[205.6,-189.2],[204.6,-243.6],[173.2,-263.7],[116.2,-282.7],[113.1,-294.5],[85.3,-292],[12.3,-309.9],[-106.4,-323.3]],[[143.9,-132.6],[155.2,-132.1],[167.1,-123.4],[162.9,-111],[150.1,-111],[150.1,-98.7],[157.8,-94.1],[157.8,-88.9],[169.1,-87.9],[174.8,-83.3],[174.8,-64.8],[184,-61.7],[188.6,-45.7],[188.6,-19],[200.5,-14.4],[201.5,-8.2],[210.7,-6.7],[213.3,6.2],[198.9,1.5],[198.4,-5.1],[187.6,-10.3],[186.6,-16.4],[167.1,-19.5],[170.1,-46.3],[144.9,-51.4],[133.1,-62.2],[133.1,-69.9],[127,-69.9],[126.4,-74.5],[112.1,-75.6],[99.2,-84.3],[99.2,-91.5],[109.5,-92],[114.6,-102.3],[118.7,-102.8],[119.2,-110],[140.3,-112.1],[140.3,-127.5]]],
];
const LIMIT = 1100;          // the ground ends here
const ROAD_Y = .5;
const BATCH = 200;           // objects per save request (see SaveCampusRequest)
const DEG = Math.PI / 180;

const clone = o => o && structuredClone(o);
const round = n => Math.round(n * 10) / 10;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const newId = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

/** Nearest point to (x, z) on a road's centre line: { x, z, dist, along } */
function nearestOnRoad(pts, x, z) {
    let best = { dist: Infinity }, along = 0;
    for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, len2 = dx * dx + dz * dz, len = Math.sqrt(len2);
        const t = len2 ? clamp(((x - ax) * dx + (z - az) * dz) / len2, 0, 1) : 0, px = ax + t * dx, pz = az + t * dz, dist = Math.hypot(x - px, z - pz);
        if (dist < best.dist) best = { x: px, z: pz, dist, along: along + t * len };
        along += len;
    }
    return best;
}

/** Is (x, z) inside the object's rectangle, made `pad` metres bigger? (Roads: see covers() in mount) */
function inRectangle(o, x, z, pad) {
    const a = o.rotation * DEG, dx = x - o.x, dz = z - o.z;
    return Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) < o.width / 2 + pad && Math.abs(-dx * Math.sin(a) + dz * Math.cos(a)) < o.depth / 2 + pad;
}

export function mount(root, { catalog, urls, csrf, tab = 'building', viewer = null }) {
    const { PRESETS, TYPES, presetOf, pathOf, create, buildModel, scaleOf, treeGeometry, MATERIAL } = catalog;
    const covers = (o, x, z, pad = 0) => o.type === 'road' ? nearestOnRoad(pathOf(o), x, z).dist < o.width / 2 + pad : inRectangle(o, x, z, pad);
    const spare = {}; // stand-ins for the parts of the editor that the viewer page does not have
    const el = name => root.querySelector(`[data-c3d="${name}"]`) ?? (viewer ? spare[name] ??= document.createElement('input') : null);
    const make = (tag, className = '', text = '') => { const e = document.createElement(tag); e.className = className; e.textContent = text; return e; };
    const view = el('view');
    const listeners = new AbortController();
    const on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { signal: listeners.signal, ...options });
    const toast = (kind, message) => window.toastr?.[kind](message);

    // Back / forward can restore an old copy of this page: start clean
    view.querySelectorAll('canvas, .c3d-labels').forEach(e => e.remove());
    ['tabs', 'presets', 'fields'].forEach(n => el(n).replaceChildren());

    // ---------- Scene ----------
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch (e) {
        el('loading').textContent = 'This browser could not start 3D graphics (WebGL). Try another browser, or turn on hardware acceleration.';
        return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false; // only redrawn when something other than people and cars changes
    const labels = new CSS2DRenderer();
    labels.domElement.className = 'c3d-labels';
    view.prepend(renderer.domElement, labels.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#cfe3ee');
    scene.fog = new THREE.Fog('#cfe3ee', 900, 1900);
    const camera = new THREE.PerspectiveCamera(45, 1, 1, 4000);
    const controls = new OrbitControls(camera, renderer.domElement);
    Object.assign(controls, { enableDamping: true, maxPolarAngle: 1.5, minDistance: 8, maxDistance: 1600, zoomToCursor: true, screenSpacePanning: false });
    let intro = null; // the opening flight of the shared map, while it plays: a function of the time
    const look = (from, at) => {
        intro = null;
        controls.enableDamping = false; controls.update(); // stops a camera that is still gliding
        camera.position.set(...from); controls.target.set(...at); controls.update();
        controls.enableDamping = true;
    };
    // The shared map ends its opening flight over the Plaza and the admin road, seen from the athlete housing in the south-east
    const SHARED_VIEW = [[4.4, 138.2, 338.5], [-24.5, 0, 122]];
    const view3d = () => viewer ? look(...SHARED_VIEW) : look([-260, 360, 520], [40, 0, 0]);
    const viewTop = () => look([controls.target.x, Math.max(120, camera.position.distanceTo(controls.target)), controls.target.z + 1], [controls.target.x, 0, controls.target.z]);
    view3d();

    const sun = new THREE.DirectionalLight('#fff4e0', 1.9);
    sun.position.set(320, 520, 220);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -650, right: 650, top: 650, bottom: -650, near: 10, far: 1500 });
    sun.shadow.bias = -.0006;
    sun.shadow.normalBias = .4;
    scene.add(new THREE.HemisphereLight('#ffffff', '#5d7a4a', 1.2), sun);

    const flat = (geometry, color, y) => {
        const m = new THREE.Mesh(geometry.rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
        m.position.y = y; m.receiveShadow = true; scene.add(m);
    };
    flat(new THREE.PlaneGeometry(LIMIT * 2, LIMIT * 2), '#46703a', -.3);
    const ring = list => list.map(([x, z]) => new THREE.Vector2(x, -z));
    flat(new THREE.ShapeGeometry(new THREE.Shape(ring(CAMPUS_AREA))), '#93b56f', .05);
    flat(new THREE.ShapeGeometry(FOREST.map(([outline, ...holes]) => Object.assign(new THREE.Shape(ring(outline)), { holes: holes.map(h => new THREE.Path(ring(h))) }))), '#3f6634', .1);

    // ---------- Objects ----------
    const objects = new Map();  // id => record
    const models = new Map();   // id => 3D model (everything except trees)
    const walkers = new Map();  // id => movement of a person or vehicle
    let treeMeshes = [], treesChanged = false, shadowsChanged = true, roadCount = 0;

    function dropModel(id) {
        const m = models.get(id);
        if (!m) return;
        m.traverse(c => c.isCSS2DObject && c.element.remove());
        scene.remove(m);
        if (m.userData.own) m.geometry.dispose();
        models.delete(id); walkers.delete(id);
    }

    /** Roads, parking lots and courts are a little above the grass: vehicles and people stand on top of them */
    function surface(x, z) {
        let y = 0;
        objects.forEach(o => {
            if (o.type === 'road' && !presetOf(o).water && covers(o, x, z)) y = Math.max(y, ROAD_Y + .3);
            else if (o.type === 'facility' || o.preset === 'covered_court') { const top = presetOf(o).floor ?? .3; if (y < top && covers(o, x, z)) y = top; }
        });
        return y;
    }

    function position(m, o) {
        if (o.type === 'road') return;
        m.position.set(o.x, o.type === 'vehicle' || o.type === 'person' ? surface(o.x, o.z) : 0, o.z);
        m.rotation.y = -(o.rotation || 0) * DEG;
        m.scale.setScalar(scaleOf(o));
    }

    /** Puts a record on the map, replaces it, or takes it off (o = null) */
    function put(id, o) {
        const old = objects.get(id), type = (o ?? old)?.type;
        if (!type) return;
        if (o) objects.set(id, o); else objects.delete(id);

        if (type === 'tree') { treesChanged = true; return; }
        dropModel(id);
        if (type === 'road') walkers.forEach(w => { w.road = undefined; }); // look for the nearest road again
        const moving = type === 'person' || type === 'vehicle';
        if (!moving) shadowsChanged = true;
        if (!o) return;

        const m = buildModel(o);
        m.userData.id = id;
        position(m, o);
        // Small steps in height keep crossing roads from flickering
        if (type === 'road') m.position.y = ROAD_Y + (roadCount++ % 15) * .02;
        m.castShadow = type === 'building' || type === 'facility' || !!presetOf(o).cover;
        m.receiveShadow = !moving;
        if (o.name) {
            const label = new CSS2DObject(make('div', `c3d-label c3d-label-${type}`, o.name));
            if (type === 'road') { const path = pathOf(o), p = path[Math.floor(path.length / 2)]; label.position.set(p[0], 6, p[1]); }
            else label.position.y = (m.geometry ? m.geometry.boundingBox.max.y : 2.6) + (moving ? 1 : 4);
            m.add(label);
        }
        scene.add(m); models.set(id, m);
        if (moving && o.move && o.move !== 'still') walkers.set(id, { x: o.x, z: o.z, wait: Math.random() * 2, dir: 1, step: Math.random() * 6 });
    }

    const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), tint = new THREE.Color();
    const noise = o => Math.abs(Math.sin(o.x * 12.9898 + o.z * 78.233) * 43758.5453) % 1; // the same tree always looks the same

    function rebuildTrees() {
        treesChanged = false; shadowsChanged = true;
        treeMeshes.forEach(m => { scene.remove(m); m.dispose(); });
        const groups = {};
        objects.forEach((o, id) => { if (o.type === 'tree') (groups[o.preset] ??= []).push(id); });
        treeMeshes = Object.entries(groups).map(([preset, ids]) => {
            const m = new THREE.InstancedMesh(treeGeometry(preset), MATERIAL, ids.length);
            ids.forEach((id, i) => {
                const o = objects.get(id), s = scaleOf(o), n = noise(o), [dx, dz] = group.has(id) ? groupOffset : [0, 0];
                m.setMatrixAt(i, matrix.compose(new THREE.Vector3(o.x + dx, 0, o.z + dz), quat.setFromAxisAngle(UP, n * 6.28), new THREE.Vector3(s, s, s)));
                m.setColorAt(i, tint.setScalar(.72 + n * .5));
            });
            m.userData.ids = ids; m.castShadow = true;
            scene.add(m);
            return m;
        });
    }

    // ---------- Changes, undo and saving ----------
    let undo = [], redo = [];
    const dirty = new Map(); // id => number of the last change
    let changeNo = 0, saving = false, database = true;

    function apply(changes, side) {
        changes.forEach(c => { put(c.id, clone(c[side])); dirty.set(c.id, ++changeNo); });
        if (selected && changes.some(c => c.id === selected)) select(objects.has(selected) ? selected : null);
        if (group.size && changes.some(c => group.has(c.id))) selectMany([...group].filter(id => objects.has(id)));
        refresh();
    }
    /** changes: [{ id, before, after }]; before / after is null when the object did not / does not exist */
    function commit(changes, done = false) {
        if (!changes.length) return;
        undo.push(changes); redo = [];
        if (undo.length > 200) undo.shift();
        if (done) { changes.forEach(c => dirty.set(c.id, ++changeNo)); refresh(); } else apply(changes, 'after');
    }
    const added = o => ({ id: o.id, before: null, after: o });
    const removed = id => ({ id, before: clone(objects.get(id)), after: null });
    function step(from, to, side) {
        finishEdit();
        const changes = from.pop();
        if (!changes) return;
        to.push(changes); apply(changes, side);
    }

    function refresh() {
        el('undo').disabled = !undo.length;
        el('redo').disabled = !redo.length;
        el('save').disabled = saving || !dirty.size;
        el('saveText').textContent = saving ? 'Saving…' : 'Save';
        el('status').textContent = !database ? 'No database: changes cannot be saved' : dirty.size ? `${dirty.size} unsaved ${dirty.size === 1 ? 'change' : 'changes'}` : 'All changes saved';
        el('status').classList.toggle('text-danger', !database || dirty.size > 0);
        const n = {};
        objects.forEach(o => { n[o.type] = (n[o.type] || 0) + 1; });
        el('tabs').querySelectorAll('[data-count]').forEach(b => { b.textContent = n[b.dataset.count] || 0; });
    }

    async function request(url, options = {}) {
        const response = await fetch(url, { ...options, headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf } });
        const body = await response.json().catch(() => ({}));
        if (response.ok) return body;
        throw new Error(response.status === 419 ? 'This page was open too long. Copy anything you need, then reload the page.' : body.message || `The server answered with error ${response.status}.`);
    }

    async function save() {
        finishEdit();
        if (saving || !dirty.size) return;
        saving = true; refresh();
        try {
            const all = [...dirty], gone = all.filter(([id]) => !objects.has(id)), kept = all.filter(([id]) => objects.has(id));
            while (gone.length || kept.length) {
                const part = [...gone.splice(0, 1000)], some = kept.splice(0, BATCH);
                await request(urls.save, { method: 'POST', body: JSON.stringify({ objects: some.map(([id]) => objects.get(id)).filter(Boolean), deleted: part.map(([id]) => id) }) });
                // Keep what was changed again while it was being sent
                [...part, ...some].forEach(([id, no]) => { if (dirty.get(id) === no) dirty.delete(id); });
            }
            database = true;
            toast('success', 'Campus saved');
        } catch (e) {
            toast('error', e.message);
        }
        saving = false; refresh();
    }

    async function load() {
        const data = await request(urls.objects);
        if (listeners.signal.aborted) return;
        select(null);
        [...objects.keys()].forEach(id => put(id, null));
        const last = o => o.type === 'vehicle' || o.type === 'person'; // after the roads and courts they stand on
        data.objects.sort((a, b) => last(a) - last(b)).forEach(o => put(o.id, { rotation: 0, ...o }));
        undo = []; redo = []; dirty.clear();
        database = data.database;
        el('warning').hidden = database;
        el('warningText').textContent = data.message ?? '';
        refresh();
    }

    async function restore() {
        const answer = await window.Swal.fire({
            title: 'Restore the original map?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Restore', confirmButtonColor: '#b3261e',
            text: 'This deletes everything you added and brings back the default buildings, roads and trees. It cannot be undone. Type the restore password (see Settings) to continue.',
            input: 'password', inputPlaceholder: 'Restore password', inputAttributes: { autocomplete: 'off', 'aria-label': 'Restore password' },
            inputValidator: value => value ? undefined : 'Type the password.',
        });
        if (!answer.isConfirmed) return;
        try { await request(urls.restore, { method: 'POST', body: JSON.stringify({ password: answer.value }) }); await load(); toast('success', 'Original map restored'); } catch (e) { toast('error', e.message); }
    }

    // ---------- Selecting and editing ----------
    let selected = null, editing = null;         // one object: shown in the panel, can be changed
    let group = new Set(), groupOffset = [0, 0]; // or several: can be moved, copied and removed together
    const lineMaterial = new THREE.LineBasicMaterial({ color: '#ffb300', depthTest: false, transparent: true });
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const box = new THREE.LineSegments(edges, lineMaterial), groupBoxes = new THREE.LineSegments(new THREE.BufferGeometry(), lineMaterial);
    [box, groupBoxes].forEach(b => { b.renderOrder = 5; b.visible = false; b.frustumCulled = false; scene.add(b); });
    const handleGeometry = new THREE.SphereGeometry(1, 16, 12);
    const handleMaterial = color => new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true });
    const HANDLE = { start: handleMaterial('#1fa34a'), end: handleMaterial('#d93025'), point: handleMaterial('#ffb300'), middle: handleMaterial('#ffffff') };
    let handles = [];

    const addHandle = (kind, x, z, index, size = 1) => {
        const h = new THREE.Mesh(handleGeometry, HANDLE[kind]);
        h.position.set(x, 1.5, z); h.renderOrder = 6; h.userData = { index, middle: kind === 'middle', size };
        scene.add(h); handles.push(h);
    };
    const clearHandles = () => { handles.forEach(h => scene.remove(h)); handles = []; };

    function showHandles(road, middles) {
        const pts = road.points, path = pathOf(road);
        clearHandles();
        pts.forEach(([x, z], i) => {
            if (middles && i) {
                const a = path.knots[i - 1], b = path.knots[i], m = b - a > 1 ? path[Math.round((a + b) / 2)] : [(x + pts[i - 1][0]) / 2, (z + pts[i - 1][1]) / 2];
                addHandle('middle', ...m, i, .65);
            }
            addHandle(i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'point', x, z, i);
        });
    }

    /** Puts a 1 x 1 x 1 box exactly around an object */
    function surround(target, id) {
        const o = objects.get(id), m = models.get(id), s = scaleOf(o), road = o.type === 'road';
        const b = o.type === 'tree' ? treeGeometry(o.preset).boundingBox : (m.geometry ?? m.children[0].geometry).boundingBox;
        const c = b.getCenter(new THREE.Vector3()).multiplyScalar(s);
        target.scale.copy(b.getSize(new THREE.Vector3()).multiplyScalar(s).addScalar(.6));
        target.rotation.y = road ? 0 : -(o.rotation || 0) * DEG;
        target.position.copy(c.applyAxisAngle(UP, target.rotation.y)).add(road ? new THREE.Vector3(0, ROAD_Y, 0) : new THREE.Vector3(o.x, 0, o.z));
    }

    function outline() {
        const o = objects.get(selected);
        clearHandles();
        box.visible = !!o && o.type !== 'road';
        if (o?.type === 'road') showHandles(o, true); else if (o) surround(box, selected);
    }

    function outlineGroup() {
        groupBoxes.visible = group.size > 0;
        groupBoxes.position.set(0, 0, 0);
        groupBoxes.geometry.dispose();
        const corners = edges.attributes.position, out = new Float32Array(group.size * corners.count * 3), one = new THREE.Object3D(), v = new THREE.Vector3();
        let n = 0;
        group.forEach(id => {
            surround(one, id); one.updateMatrix();
            for (let i = 0; i < corners.count; i++, n += 3) v.fromBufferAttribute(corners, i).applyMatrix4(one.matrix).toArray(out, n);
        });
        groupBoxes.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(out, 3));
    }

    /** A selected person or car waits at its own spot, so it can be edited there */
    function sendHome(id) {
        const o = objects.get(id), m = models.get(id), w = walkers.get(id);
        if (o && m && w) { position(m, o); Object.assign(w, { x: o.x, z: o.z, to: null, road: undefined }); }
    }

    function select(id) {
        if (id !== selected) finishEdit();
        const previous = selected;
        selected = id; group = new Set(); outlineGroup();
        [previous, id].forEach(sendHome);
        outline(); inspector();
    }

    function selectMany(ids) {
        if (ids.length < 2) return select(ids[0] ?? null);
        select(null);
        group = new Set(ids);
        ids.forEach(sendHome);
        outlineGroup(); inspector();
    }
    const selection = () => selected ? [selected] : [...group];
    /** Shift + click: adds to the selection, or takes out what was already in it */
    const toggle = id => { const ids = selection(); selectMany(ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]); };

    /** Shows the group somewhere else while it is dragged; moveGroup() makes it final */
    function previewGroup(dx, dz) {
        const x = dx - groupOffset[0], z = dz - groupOffset[1];
        groupOffset = [dx, dz];
        groupBoxes.position.set(dx, 0, dz);
        group.forEach(id => { const m = models.get(id); if (m) { m.position.x += x; m.position.z += z; } else treesChanged = true; });
        shadowsChanged = true;
    }
    function moveGroup(dx, dz) {
        groupOffset = [0, 0];
        const changes = [...group].map(id => { const before = clone(objects.get(id)); return { id, before, after: { ...before, ...moved(before, dx, dz) } }; });
        if (changes.every(c => inMap(c.after))) return commit(changes);
        changes.forEach(c => put(c.id, c.before)); // off the map: everything goes back
        outlineGroup();
    }

    /** Changes the selected object while a slider moves or it is dragged; finishEdit() makes it one undo step */
    function edit(patch) {
        const o = objects.get(selected);
        if (!o) return;
        if (!editing) editing = { id: selected, before: clone(o) };
        put(selected, { ...o, ...patch });
        outline();
    }
    function finishEdit() {
        if (!editing) return;
        const { id, before } = editing, after = clone(objects.get(id));
        editing = null;
        if (after && JSON.stringify(before) !== JSON.stringify(after)) commit([{ id, before, after }], true);
    }
    const moved = (o, dx, dz) => ({ x: o.x + dx, z: o.z + dz, ...(o.points && { points: o.points.map(([x, z]) => [x + dx, z + dz]) }) });
    const inMap = patch => [[patch.x, patch.z], ...(patch.points ?? [])].every(([x, z]) => Math.abs(x) < LIMIT && Math.abs(z) < LIMIT);
    const nudge = patch => { if (inMap({ ...objects.get(selected), ...patch })) { edit(patch); finishEdit(); inspector(); } };

    const turn = o => { const a = ((o.rotation || 0) + 15) % 360; return a > 180 ? a - 360 : a; };
    const removeSelected = () => { finishEdit(); const ids = selection(); select(null); commit(ids.map(removed)); };
    function duplicate() {
        finishEdit();
        if (group.size) {
            const copies = [...group].map(id => { const o = clone(objects.get(id)); return { ...o, ...moved(o, 8, 8), id: newId() }; }).filter(inMap);
            commit(copies.map(added));
            return selectMany(copies.map(o => o.id));
        }
        const o = clone(objects.get(selected));
        if (!o) return;
        const gap = Math.max(4, (o.type === 'road' ? o.width : o.width ?? 3) + 3);
        Object.assign(o, { id: newId() }, moved(o, o.x + gap < LIMIT - 60 ? gap : -gap, 0));
        commit([added(o)]); select(o.id);
    }

    // [key, label, min, max, step, unit]
    const SLIDERS = {
        building: [['width', 'Length', 3, 150, .5, 'm'], ['depth', 'Width', 3, 100, .5, 'm'], ['height', 'Height', 3, 50, .5, 'm'], ['rotation', 'Turn', -180, 180, 1, '°']],
        facility: [['width', 'Length', 1, 150, .5, 'm'], ['depth', 'Width', .4, 100, .2, 'm'], ['height', 'Height', .3, 30, .1, 'm'], ['rotation', 'Turn', -180, 180, 1, '°']],
        road: [['width', 'Width', 1.5, 30, .5, 'm']],
        tree: [['height', 'Height', 1, 30, .5, 'm']],
        person: [['height', 'Size', 1.5, 6, .1, 'm'], ['rotation', 'Turn', -180, 180, 1, '°']],
        vehicle: [['rotation', 'Turn', -180, 180, 1, '°']],
    };
    const MOVES = {
        person: [['still', 'Stand still'], ['wander', 'Walk around here'], ['road', 'Walk along the nearest road']],
        vehicle: [['still', 'Parked'], ['road', 'Drive along the nearest road']],
    };

    function inspector() {
        const o = objects.get(selected), fields = el('fields');
        el('inspector').hidden = !o && !group.size;
        fields.replaceChildren();
        if (group.size) {
            const types = {};
            group.forEach(id => { (types[objects.get(id).type] ??= []).push(id); });
            el('inspectorTitle').textContent = `${group.size} selected`;
            el('rotate').hidden = true;
            el('inspectorHint').textContent = 'Drag any of them to move them together, or use the arrow keys. Shift + click adds or takes out one.';
            const kinds = Object.entries(types);
            if (kinds.length > 1) {
                const chips = make('div', 'c3d-kinds');
                chips.append(make('small', '', 'Keep only:'), ...kinds.map(([type, ids]) => {
                    const b = make('button', 'btn btn-outline-success btn-sm', `${TYPES[type].label} (${ids.length})`);
                    b.type = 'button'; b.addEventListener('click', () => selectMany(ids));
                    return b;
                }));
                fields.append(chips);
            }
            return;
        }
        if (!o) return;
        el('inspectorTitle').textContent = presetOf(o).label;

        const row = (label, input, after) => {
            const r = make('label', 'c3d-field');
            r.append(make('span', '', label), input);
            if (after) r.append(after);
            fields.append(r);
        };
        const dropdown = (label, options, value, change) => {
            const s = make('select', 'form-select form-select-sm');
            options.forEach(([v, text]) => s.add(new Option(text, v, false, v === value)));
            s.addEventListener('change', () => { edit(change(s.value)); finishEdit(); inspector(); });
            row(label, s);
        };
        const slider = ([key, label, min, max, stepSize, unit]) => {
            const input = make('input', 'form-range'), out = make('output');
            Object.assign(input, { type: 'range', min: Math.min(min, o[key] ?? min), max: Math.max(max, o[key] ?? min), step: stepSize });
            input.value = o[key] ?? min;
            const show = () => { out.textContent = round(+input.value) + (unit === '°' ? unit : ' ' + unit); };
            show();
            input.addEventListener('input', () => { edit({ [key]: +input.value }); show(); });
            input.addEventListener('change', finishEdit);
            row(label, input, out);
        };
        const colour = (key, label, usual) => {
            const input = make('input', 'form-control form-control-color form-control-sm');
            input.type = 'color'; input.value = o[key] ?? usual;
            input.addEventListener('input', () => edit({ [key]: input.value }));
            input.addEventListener('change', () => { finishEdit(); inspector(); });
            row(label, input);
        };

        if (o.type !== 'tree') {
            const name = make('input', 'form-control form-control-sm');
            Object.assign(name, { type: 'text', maxLength: 120, value: o.name ?? '', placeholder: 'Shown on the map' });
            name.addEventListener('input', () => edit({ name: name.value.trim() || null }));
            name.addEventListener('change', finishEdit);
            row('Name', name);
        }
        const p = presetOf(o);
        if (p.paint) {
            ['color', 'roof_color'].forEach((key, i) => colour(key, p.paint[i], [p.color, p.roof][i]));
            if ((o.color ?? p.color) !== p.color || (o.roof_color ?? p.roof) !== p.roof) {
                const b = make('button', 'btn btn-link btn-sm p-0 c3d-usual', 'Back to the original colours');
                b.type = 'button'; b.addEventListener('click', () => nudge({ color: p.color, roof_color: p.roof }));
                fields.append(b);
            }
        }
        dropdown('Type', Object.entries(PRESETS[o.type]).map(([v, p]) => [v, p.label]), o.preset, preset => {
            const p = PRESETS[o.type][preset];
            return { preset, ...(p.color && (o.type !== 'road' || p.paint) && { color: p.color }), ...(p.roof && { roof_color: p.roof }), ...(o.type === 'vehicle' && p.size) };
        });
        SLIDERS[o.type].forEach(slider);
        if (o.type === 'road') {
            dropdown('Shape', [['straight', 'Straight'], ['curved', 'Curved']], o.curve ? 'curved' : 'straight', v => v === 'curved' ? { curve: 100, points: bent(o.points) } : { curve: null });
            if (o.curve) slider(['curve', 'Roundness', 5, 100, 5, '%']);
        }
        if (MOVES[o.type]) dropdown('Moves', MOVES[o.type], o.move ?? 'still', move => ({ move }));
        if (o.type === 'person' && o.move === 'wander') slider(['roam', 'How far', 3, 200, 1, 'm']);
        if (o.type === 'person') colour('color', 'Shirt', presetOf(o).color);
        if (o.type === 'vehicle') colour('color', 'Colour', presetOf(o).color);

        el('rotate').hidden = o.type === 'road' || o.type === 'tree';
        el('inspectorHint').textContent = o.type === 'road'
            ? `Drag the yellow dots to ${o.curve ? 'shape the curve' : 'move a bend'}; green is the start, red the end. Drag a white dot to add a bend. Double-click a yellow dot to remove it.`
            : 'Drag it on the map to move it, or use the arrow keys (Shift = 5 m).';
    }

    // ---------- Tools: select, place, road, remove, clear ----------
    let tool = 'select', placing = null, ghost = null, roadPoints = [], pointer = null;

    // Camera tools, as in SketchUp. They can be used halfway through something else: Esc goes back to it.
    const CAMERA = { hand: THREE.MOUSE.PAN, orbit: THREE.MOUSE.ROTATE, zoom: THREE.MOUSE.DOLLY };
    const isCamera = name => name in CAMERA;
    let resume = null;

    /** What the mouse does to the camera. In every tool: middle button = orbit (+ Shift = slide), right = slide, wheel = zoom. */
    function setCamera() {
        const left = tool === 'select' ? null : CAMERA[tool] ?? THREE.MOUSE.ROTATE;
        controls.mouseButtons = { LEFT: left, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.PAN };
        controls.touches = { ONE: tool === 'hand' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
        controls.zoomToCursor = tool !== 'zoom';
    }

    const HINTS = {
        select: 'Click to select. Drag a box to select several. Shift + click adds one. Middle-drag to orbit.',
        hand: 'Drag to slide the map. Esc to go back.',
        orbit: 'Drag to turn around the campus. Hold Shift to slide. Esc to go back.',
        zoom: 'Drag up or down to zoom. Click to move closer to a spot, Shift + click to move away. Esc to go back.',
        remove: 'Click a building, road, tree or anything else to remove it.',
        clear: 'Drag over trees to remove them.',
    };

    function leaveCamera() {
        const back = resume;
        setTool(back?.tool ?? 'select', back?.placing);
        if (back?.roadPoints.length) { roadPoints = back.roadPoints; drawRoad(); showHint(); }
    }

    function setTool(next, preset = null) {
        finishEdit();
        if (!isCamera(next)) resume = null; else if (!isCamera(tool)) resume = { tool, placing, roadPoints };
        tool = next; placing = preset; roadPoints = [];
        dropGhost(); clearHandles(); brush.visible = false;
        if (next === 'select' || isCamera(next)) outline(); else select(null);
        setCamera();
        view.dataset.mode = next;
        root.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === next));
        root.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === (preset && `${preset.type}:${preset.preset}`)));
        view.classList.toggle('c3d-aim', next !== 'select' && !isCamera(next));
        el('brush').hidden = next !== 'clear';
        showHint();
        if (preset && preset.type !== 'road') { ghost = ghostOf({ ...preset, id: null }); ghost.visible = false; }
    }

    function showHint() {
        const road = placing?.type === 'road';
        el('hint').textContent = road
            ? ['Click where the road starts.', placing.curve ? 'Click the next point the curve goes through, or the end.' : 'Click the next point: a bend, or the end of the road.'][roadPoints.length] ?? 'Keep clicking to add bends. Double-click the end, or press Finish road.'
            : placing ? `Click the exact spot for the ${presetOf(placing).label.toLowerCase()}.${['tree', 'road'].includes(placing.type) ? '' : ' Press R to turn it.'} Esc to stop.` : HINTS[tool];
        el('finishRoad').hidden = !(road && roadPoints.length > 1);
        el('cancelTool').hidden = tool === 'select';
    }

    const GHOST = MATERIAL.clone();
    Object.assign(GHOST, { transparent: true, opacity: .6, depthWrite: false });
    function ghostOf(o) {
        const m = buildModel(o);
        m.traverse(c => { if (c.isMesh && c.material === MATERIAL) c.material = GHOST; });
        position(m, o); scene.add(m);
        return m;
    }
    function dropGhost() { if (!ghost) return; scene.remove(ghost); if (ghost.userData.own) ghost.geometry.dispose(); ghost = null; }

    const brush = new THREE.Mesh(new THREE.RingGeometry(.96, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d93025', depthTest: false, transparent: true }));
    brush.renderOrder = 6; brush.visible = false; scene.add(brush);

    // What is under the pointer
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), ground = new THREE.Plane(UP, 0), hitPoint = new THREE.Vector3();
    function aim(e) {
        const r = renderer.domElement.getBoundingClientRect();
        mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(mouse, camera);
        const p = ray.ray.intersectPlane(ground, hitPoint);
        return p && Math.abs(p.x) < LIMIT && Math.abs(p.z) < LIMIT ? [p.x, p.z] : null;
    }
    function pick() {
        const hit = ray.intersectObjects([...models.values(), ...treeMeshes], true).find(h => !h.object.isCSS2DObject);
        if (!hit) return null;
        if (hit.object.isInstancedMesh) return hit.object.userData.ids[hit.instanceId];
        let m = hit.object;
        while (m && !m.userData.id) m = m.parent;
        return m?.userData.id ?? null;
    }

    /** Joins a new road to an existing one when the click is on or very near it */
    function snapToRoad([x, z], except) {
        let best = null;
        objects.forEach((o, id) => {
            if (o.type !== 'road' || id === except) return;
            const n = nearestOnRoad(pathOf(o), x, z);
            if (n.dist > o.width / 2 + 2 || (best && n.dist > best.dist)) return;
            const corner = o.points.find(p => Math.hypot(p[0] - n.x, p[1] - n.z) < 5);
            best = { dist: n.dist, at: corner ? [...corner] : [n.x, n.z] };
        });
        return best ? best.at : [x, z];
    }

    const treesUnder = list => el('autoClear').checked
        ? [...objects].filter(([, t]) => t.type === 'tree' && list.some(o => covers(o, t.x, t.z, 2))).map(([id]) => removed(id)) : [];

    function place([x, z]) {
        const many = ['tree', 'person'].includes(placing.type) ? +el('amount').value : 1, list = [];
        for (let i = 0; i < many; i++) {
            // The first goes exactly where you click; the others around it (a sunflower pattern spaces them evenly)
            const r = (placing.type === 'tree' ? 6 : 2.5) * Math.sqrt(i), a = i * 2.39996;
            const o = { ...clone(placing), id: newId(), x: x + Math.cos(a) * r, z: z + Math.sin(a) * r };
            if (i) o.rotation = Math.round(Math.random() * 360 - 180);
            if (o.type === 'tree') { o.rotation = 0; o.height = round(o.height * (many > 1 ? .8 + Math.random() * .4 : 1)); }
            if (inMap(o)) list.push(o);
        }
        const solid = ['building', 'facility'].includes(placing.type);
        commit([...(solid ? treesUnder(list) : []), ...list.map(added)]);
    }

    function roadClick(at) {
        const p = snapToRoad(at), last = roadPoints.at(-1);
        const near = Math.max(1, camera.position.distanceTo(controls.target) / 150);
        if (last && Math.hypot(last[0] - p[0], last[1] - p[1]) < near) return finishRoad(); // double-click
        roadPoints.push(p);
        drawRoad(); showHint();
    }
    function drawRoad(next) {
        dropGhost();
        const pts = next ? [...roadPoints, next] : roadPoints;
        const road = { ...placing, points: pts };
        if (pts.length > 1) { ghost = ghostOf(road); ghost.position.y = ROAD_Y + .4; }
        showHandles(road, false);
    }
    function finishRoad() {
        if (roadPoints.length < 2) return;
        const curved = !!placing.curve, points = curved ? bent(roadPoints.slice(0, 200)) : roadPoints.slice(0, 200), o = { ...clone(placing), id: newId(), x: points[0][0], z: points[0][1], points };
        roadPoints = []; dropGhost(); clearHandles();
        commit([...treesUnder([o]), added(o)]);
        if (curved) { setTool('select'); select(o.id); } // shows the dots that shape the curve
        showHint();
    }
    /** A curve needs a bend: gives a road of only a start and an end one in the middle */
    function bent(points) {
        if (points.length > 2) return points;
        const [[ax, az], [bx, bz]] = points;
        return [points[0], [(ax + bx) / 2 - (bz - az) * .2, (az + bz) / 2 + (bx - ax) * .2], points[1]];
    }
    /** Double-click on a yellow dot: takes that bend out */
    on(view, 'dblclick', e => {
        const o = objects.get(selected);
        if (tool !== 'select' || o?.type !== 'road' || !aim(e)) return;
        const h = ray.intersectObjects(handles)[0]?.object.userData;
        if (!h || h.middle || h.index === 0 || h.index === o.points.length - 1) return;
        nudge({ points: o.points.filter((p, i) => i !== h.index) });
    });

    // ---------- Pointer ----------
    let down = null, drag = null, cleared = null, boxing = null;

    // ---------- Selection box ----------
    const frameBox = el('selectBox');
    function drawBox(e) {
        const r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        Object.assign(boxing, { left: Math.min(x, boxing.x), right: Math.max(x, boxing.x), top: Math.min(y, boxing.y), bottom: Math.max(y, boxing.y) });
        frameBox.hidden = false;
        Object.assign(frameBox.style, { left: boxing.left + 'px', top: boxing.top + 'px', width: boxing.right - boxing.left + 'px', height: boxing.bottom - boxing.top + 'px' });
    }
    /** Everything whose middle is in the box; roads only when all their points are */
    function inBox() {
        const { left, right, top, bottom } = boxing, w = view.clientWidth, h = view.clientHeight, v = new THREE.Vector3();
        const inside = ([x, z]) => {
            v.set(x, 1, z).project(camera);
            const sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h;
            return v.z < 1 && sx >= left && sx <= right && sy >= top && sy <= bottom;
        };
        return [...objects].filter(([id, o]) => { const m = walkers.has(id) && models.get(id).position; return (o.points ?? [m ? [m.x, m.z] : [o.x, o.z]]).every(inside); }).map(([id]) => id);
    }

    /** Zoom tool: moves towards the clicked spot, or away from it */
    function zoomTo([x, z], closer) {
        const spot = new THREE.Vector3(x, 0, z), part = closer ? .45 : -.7;
        if (!closer && camera.position.distanceTo(spot) > 900) return;
        camera.position.lerp(spot, part); controls.target.lerp(spot, closer ? part : 0);
    }

    function sweep([x, z]) {
        const r = +el('brushSize').value;
        objects.forEach((o, id) => {
            if (o.type !== 'tree' || Math.hypot(o.x - x, o.z - z) > r) return;
            cleared.push(removed(id)); put(id, null);
        });
    }

    // Capture: decides before OrbitControls whether this is a drag of an object or of the camera
    on(view, 'pointerdown', e => {
        if (e.target !== renderer.domElement) return;
        document.activeElement?.blur();
        if (!e.isPrimary) { down = null; return; }
        if (e.button !== 0) return;
        const at = aim(e);
        down = { x: e.clientX, y: e.clientY };
        if (tool === 'clear' && at) { cleared = []; sweep(at); controls.enabled = false; }
        if (tool !== 'select') return;

        const o = objects.get(selected), handle = at && o?.type === 'road' && ray.intersectObjects(handles)[0]?.object, adding = e.shiftKey || e.ctrlKey || e.metaKey;
        if (handle) {
            const { index, middle } = handle.userData;
            if (middle) { const points = clone(o.points); points.splice(index, 0, [handle.position.x, handle.position.z]); edit({ points }); }
            drag = { point: index };
        } else if (at && !adding && selection().length) {
            const id = pick();
            if (id && id === selected) drag = { from: at, start: clone(o) }; else if (group.has(id)) drag = { from: at, group: true, by: [0, 0] };
        }
        // Nothing to drag: start a selection box (on a touch screen one finger looks around instead)
        if (!drag && e.pointerType === 'mouse') {
            const r = view.getBoundingClientRect();
            boxing = { x: e.clientX - r.left, y: e.clientY - r.top };
            view.setPointerCapture(e.pointerId);
        }
        if (drag) { controls.enabled = false; view.setPointerCapture(e.pointerId); }
    }, { capture: true });

    on(view, 'pointermove', e => {
        if (!e.isPrimary) return;
        if (e.target !== renderer.domElement && !drag && !boxing) return;
        pointer = e;
    });
    on(view, 'pointerleave', () => { pointer = null; if (ghost && placing?.type !== 'road') ghost.visible = false; brush.visible = false; });

    /** Runs once per frame at most, however many pointer events arrive */
    function pointerMoved(e) {
        const at = aim(e);
        el('where').textContent = at ? `x ${round(at[0])}, z ${round(at[1])}` : '';
        if (boxing) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 6) drawBox(e); return; }
        if (!at) return;
        if (drag) {
            if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4) return;
            down = null;
            if (drag.group) { drag.by = [at[0] - drag.from[0], at[1] - drag.from[1]]; previewGroup(...drag.by); return; }
            const o = objects.get(selected);
            let patch;
            if (drag.from) patch = moved(drag.start, at[0] - drag.from[0], at[1] - drag.from[1]);
            else { const points = clone(o.points); points[drag.point] = snapToRoad(at, selected); patch = { points, x: points[0][0], z: points[0][1] }; }
            if (inMap(patch)) edit(patch);
            return;
        }
        if (tool === 'clear') {
            brush.visible = true; brush.position.set(at[0], 1, at[1]); brush.scale.setScalar(+el('brushSize').value);
            if (cleared) sweep(at);
        } else if (placing?.type === 'road') { if (roadPoints.length && !e.buttons) drawRoad(snapToRoad(at)); }
        else if (ghost) { ghost.visible = true; ghost.position.set(at[0], 0, at[1]); }
        else if (tool === 'remove' && !e.buttons) {
            const id = pick();
            if (id !== selected) { selected = id; outline(); }
        }
    }

    const release = e => {
        if (!e.isPrimary) return;
        if (pointer && (drag || cleared || boxing)) pointerMoved(e);
        pointer = null;
        controls.enabled = true;
        const click = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && e.type === 'pointerup';
        down = null;
        if (cleared) { commit(cleared, true); cleared = null; return; }
        const adding = e.shiftKey || e.ctrlKey || e.metaKey;
        if (boxing) {
            const ids = !click && e.type === 'pointerup' && boxing.right !== undefined ? inBox() : null;
            boxing = null; frameBox.hidden = true;
            if (ids) selectMany(adding ? [...new Set([...selection(), ...ids])] : ids);
            if (!click) return;
        }
        if (drag) {
            const { group: many, by, point } = drag;
            drag = null;
            if (many && (by[0] || by[1])) moveGroup(...by);
            finishEdit(); inspector();
            if (!click || point !== undefined) return;
        }
        if (!click || e.target === root) return;
        const at = aim(e);
        if (tool === 'select') { const id = pick(); if (!adding) select(id); else if (id) toggle(id); }
        else if (tool === 'zoom') { if (at) zoomTo(at, !e.shiftKey && !e.altKey); }
        else if (tool === 'remove') { const id = pick(); selected = null; outline(); if (id) commit([removed(id)]); }
        else if (at && placing?.type === 'road') roadClick(at);
        else if (at && placing) place(at);
    };
    on(view, 'pointerup', release);
    on(view, 'pointercancel', release);

    // ---------- Keyboard (the tool keys are SketchUp's) ----------
    const SHORTCUTS = { h: 'hand', o: 'orbit', z: 'zoom', e: 'remove' };
    const pressTool = name => { if (tool !== name) setTool(name); else if (isCamera(name)) leaveCamera(); else setTool('select'); };
    // A clicked button would otherwise keep the focus, and Space would press it again instead of choosing Select
    on(root, 'click', e => { if (e.detail) e.target.closest('button')?.blur(); });

    on(document, 'keydown', e => {
        if (viewer) return;
        const key = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && key === 's') { e.preventDefault(); save(); return; }
        if (e.target.closest?.('input, select, textarea, [contenteditable], .swal2-container')) return;
        const o = objects.get(selected);
        if (ctrl && key === 'z') { e.preventDefault(); e.shiftKey ? step(redo, undo, 'after') : step(undo, redo, 'before'); }
        else if (ctrl && key === 'y') { e.preventDefault(); step(redo, undo, 'after'); }
        else if (ctrl && key === 'd' && selection().length && tool === 'select') { e.preventDefault(); duplicate(); }
        else if (ctrl || e.altKey) return;
        else if (key === ' ') { if (e.target.closest?.('button, a')) return; e.preventDefault(); setTool('select'); }
        else if (SHORTCUTS[key] && !e.repeat) pressTool(SHORTCUTS[key]);
        else if (key === 'escape') { if (isCamera(tool)) leaveCamera(); else if (roadPoints.length) setTool('place', placing); else if (tool !== 'select') setTool('select'); else select(null); }
        else if (key === 'enter' && roadPoints.length > 1) { e.preventDefault(); finishRoad(); }
        else if (key === 'backspace' && roadPoints.length) { e.preventDefault(); roadPoints.pop(); drawRoad(); showHint(); }
        else if (key === 'r' && placing && ghost && !['road', 'tree'].includes(placing.type)) { placing.rotation = turn(placing); ghost.rotation.y = -placing.rotation * DEG; }
        else if (tool !== 'select' || !selection().length) return;
        else if (key === 'delete' || key === 'backspace') { e.preventDefault(); removeSelected(); }
        else if (key === 'r') { if (o && !['road', 'tree'].includes(o.type)) nudge({ rotation: turn(o) }); }
        else {
            const n = e.shiftKey ? 5 : 1, by = { arrowup: [0, -n], arrowdown: [0, n], arrowleft: [-n, 0], arrowright: [n, 0] }[key];
            if (by) { e.preventDefault(); o ? nudge(moved(o, ...by)) : moveGroup(...by); }
        }
    });

    // ---------- Palette and buttons ----------
    let pictures = {};
    function showTab(type) {
        search.value = '';
        markTab(type);
        el('presets').replaceChildren(...Object.entries(PRESETS[type]).map(([preset, p]) => tile(type, preset, p)));
    }
    /** Shows which category is open, with the options that belong to it */
    function markTab(type) {
        tab = type;
        el('tabs').querySelectorAll('button').forEach(b => { b.classList.toggle('active', b.dataset.type === type); b.setAttribute('aria-pressed', String(b.dataset.type === type)); });
        el('amountRow').hidden = !['tree', 'person'].includes(type);
        el('autoClearRow').hidden = !['building', 'road', 'facility'].includes(type);
        el('shapeRow').hidden = type !== 'road';
    }
    function tile(type, preset, p) {
        const b = make('button', 'c3d-preset'), img = make('img');
        b.type = 'button'; b.dataset.preset = `${type}:${preset}`;
        img.alt = ''; img.src = pictures[b.dataset.preset + (type === 'road' && curvedRoads() ? ':curved' : '')] ?? '';
        b.append(img, make('span', '', p.label));
        b.classList.toggle('active', placing?.type === type && placing.preset === preset);
        b.addEventListener('click', () => { if (b.classList.contains('active')) return setTool('select'); markTab(type); setTool('place', { ...create(type, preset, 0, 0), ...(type === 'road' && curvedRoads() && { curve: 100 }) }); });
        return b;
    }

    // ---------- Search: everything that can be added, and what is on the map already (by its name) ----------
    const search = el('search'), FOUND = 30;
    function showResults() {
        const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
        if (!words.length) return showTab(tab);
        const fits = text => { text = text.toLowerCase(); return words.every(w => text.includes(w)); }, out = [];
        const heading = text => out.push(make('h3', 'c3d-found', text));
        // The open category first
        Object.keys(TYPES).sort((a, b) => (b === tab) - (a === tab)).forEach(type => {
            const list = Object.entries(PRESETS[type]).filter(([preset, p]) => fits(`${p.label} ${preset.replaceAll('_', ' ')} ${TYPES[type].label}`));
            if (list.length) { heading(TYPES[type].label); out.push(...list.map(([preset, p]) => tile(type, preset, p))); }
        });
        const placed = [...objects].filter(([, o]) => o.name && fits(o.name)).sort((a, b) => a[1].name.localeCompare(b[1].name));
        if (placed.length) {
            heading(placed.length > FOUND ? `On the map (first ${FOUND} of ${placed.length})` : 'On the map');
            out.push(...placed.slice(0, FOUND).map(([id, o]) => {
                const b = make('button', 'c3d-place');
                b.type = 'button';
                b.append(make('i', TYPES[o.type].icon), make('span', '', o.name));
                b.addEventListener('click', () => goTo(id));
                return b;
            }));
        }
        el('presets').replaceChildren(...(out.length ? out : [make('p', 'c3d-none', `Nothing found for "${search.value.trim()}".`)]));
        el('presets').scrollTop = 0;
    }
    /** Selects an object and moves the camera to it */
    function goTo(id) {
        const o = objects.get(id);
        if (!o) return showResults();
        setTool('select'); select(id);
        const path = o.type === 'road' && pathOf(o), [x, z] = path ? path[Math.floor(path.length / 2)] : [o.x, o.z];
        const far = path ? 90 : Math.max(o.width ?? 0, o.depth ?? 0, o.height ?? 0) * 1.3 + 22;
        look([x - far * .35, far * .75, z + far], [x, 0, z]);
    }
    on(search, 'input', showResults);
    on(search, 'keydown', e => {
        if (e.key === 'Escape') { showTab(tab); search.blur(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (search.value.trim()) el('presets').querySelector('button')?.click(); search.blur(); }
    });

    const curvedRoads = () => el('shape').value === 'curved';
    on(el('shape'), 'change', () => {
        if (placing?.type === 'road') { placing.curve = curvedRoads() ? 100 : null; if (roadPoints.length) drawRoad(); showHint(); }
        showResults();
        el('shape').blur();
    });

    Object.entries(TYPES).forEach(([type, t]) => {
        const b = make('button', 'c3d-tab'), count = make('small', '', '0');
        b.type = 'button'; b.dataset.type = type; count.dataset.count = type;
        b.append(make('i', t.icon), make('span', '', t.label), count);
        b.addEventListener('click', () => showTab(type));
        el('tabs').append(b);
    });

    let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showPlaying = () => { el('playIcon').className = playing ? 'ti ti-player-pause' : 'ti ti-player-play'; el('play').title = playing ? 'Pause people and vehicles' : 'Let people and vehicles move'; };
    showPlaying();

    const buttons = {
        undo: () => step(undo, redo, 'before'), redo: () => step(redo, undo, 'after'), save, restore, viewTop, view3d,
        finishRoad, cancelTool: () => isCamera(tool) ? leaveCamera() : setTool('select'),
        remove: removeSelected, duplicate, rotate: () => nudge({ rotation: turn(objects.get(selected)) }), close: () => select(null),
        play: () => { playing = !playing; showPlaying(); },
        labels: () => { const off = view.classList.toggle('c3d-no-labels'); el('labels').classList.toggle('active', !off); },
        full: () => { const full = root.classList.toggle('c3d-full'); el('fullIcon').className = full ? 'ti ti-minimize' : 'ti ti-maximize'; },
    };
    if (viewer) {
        const closer = part => { camera.position.lerp(controls.target, part); };
        Object.assign(buttons, {
            // Hand: one finger or the left button slides the map instead of turning it
            hand: () => {
                const on = tool !== 'hand';
                setTool(on ? 'hand' : 'orbit');
                el('hand').classList.toggle('active', on);
                el('hand').setAttribute('aria-pressed', on);
                const help = root.querySelector('[data-c3d="help"]');
                if (help) help.textContent = (help.dataset.turn ??= help.textContent).replace('Drag to turn, right-drag to slide', on ? 'Drag to slide, middle-drag to turn' : 'Drag to turn, right-drag to slide');
            },
            zoomIn: () => closer(.3), zoomOut: () => { if (camera.position.distanceTo(controls.target) < 1100) closer(-.4); },
            full: () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.().catch(() => {}); },
        });
        if (!document.fullscreenEnabled) el('full').hidden = true; // not allowed by the page around it, or an iPhone
    }
    for (const name in buttons) on(el(name), 'click', buttons[name]);
    root.querySelectorAll('[data-tool]').forEach(b => on(b, 'click', () => pressTool(b.dataset.tool)));

    // ---------- People and vehicles ----------
    const solid = () => [...objects.values()].filter(o => o.type === 'building' && o.preset !== 'covered_court'); // people can walk into a covered court

    /** A spot to walk to, reachable in a straight line without going through a building */
    function nextSpot(o, w, buildings) {
        for (let n = 0; n < 8; n++) {
            const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (o.roam ?? 20), to = [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r];
            const len = Math.hypot(to[0] - w.x, to[1] - w.z), steps = Math.ceil(len / 1.5);
            let free = true;
            for (let i = 1; i <= steps && free; i++) { const x = w.x + (to[0] - w.x) * i / steps, z = w.z + (to[1] - w.z) * i / steps; free = !buildings.some(b => covers(b, x, z, .8)); }
            if (free) return to;
        }
        return null;
    }

    function joinRoad(o, w) {
        let best = null;
        objects.forEach(r => {
            if (r.type !== 'road' || presetOf(r).water || (o.type === 'vehicle' && presetOf(r).walk)) return;
            const n = nearestOnRoad(pathOf(r), o.x, o.z);
            if (!best || n.dist < best.dist) best = { ...n, road: r };
        });
        w.road = best?.road ?? null;
        if (!best) return;
        w.along = best.along;
        w.path = pathOf(best.road);
        w.lengths = w.path.slice(1).map((p, i) => Math.hypot(p[0] - w.path[i][0], p[1] - w.path[i][1]));
        w.total = w.lengths.reduce((a, b) => a + b, 0);
    }

    function walk(dt) {
        let buildings;
        walkers.forEach((w, id) => {
            const o = objects.get(id), m = models.get(id);
            if (!o || !m || id === selected || group.has(id)) return;
            const person = o.type === 'person', speed = person ? presetOf(o).speed ?? 2.2 : 9;
            let dx = 0, dz = 0;
            if (o.move === 'road') {
                if (w.road === undefined) joinRoad(o, w);
                if (!w.road || !w.total) return;
                w.along += w.dir * speed * dt;
                if (w.along >= w.total) { w.along = w.total; w.dir = -1; } else if (w.along <= 0) { w.along = 0; w.dir = 1; }
                let i = 0, left = w.along;
                while (i < w.lengths.length - 1 && left > w.lengths[i]) left -= w.lengths[i++];
                const a = w.path[i], b = w.path[i + 1], len = w.lengths[i] || 1;
                dx = (b[0] - a[0]) / len * w.dir; dz = (b[1] - a[1]) / len * w.dir;
                // Keep right: cars in their lane, people at the edge
                const side = person ? Math.max(0, w.road.width / 2 - .8) : w.road.width / 4;
                const x = a[0] + (b[0] - a[0]) * left / len - dz * side, z = a[1] + (b[1] - a[1]) * left / len + dx * side, ease = Math.min(1, dt * 4);
                w.x += (x - w.x) * ease; w.z += (z - w.z) * ease;
            } else {
                if (w.wait > 0) w.wait -= dt;
                else if (!w.to) { w.to = nextSpot(o, w, buildings ??= solid()); if (!w.to) w.wait = 2; }
                else {
                    dx = w.to[0] - w.x; dz = w.to[1] - w.z;
                    const len = Math.hypot(dx, dz), go = speed * dt;
                    if (len <= go) { w.to = null; w.wait = Math.random() * (presetOf(o).play ? .8 : 3); dx = dz = 0; } else { dx /= len; dz /= len; w.x += dx * go; w.z += dz * go; }
                }
            }
            const going = dx || dz;
            if (person && (w.look = (w.look ?? 0) - dt) <= 0) { w.look = .25; w.y = surface(w.x, w.z); } // not every frame: it is slow
            m.position.set(w.x, person ? w.y : ROAD_Y + .3, w.z);
            w.going = !!going;
            if (going) {
                const diff = -Math.atan2(dz, dx) - m.rotation.y;
                m.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 7);
                w.step += dt * 9;
            }
            m.userData.legs?.forEach((leg, i) => { leg.rotation.z = going ? Math.sin(w.step + i * Math.PI) * .6 : 0; });
            if (person && o.move === 'road') m.position.y = ROAD_Y + .3;
        });
    }

    // ---------- Run ----------
    const size = new ResizeObserver(() => {
        const w = view.clientWidth, h = view.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h); labels.setSize(w, h);
        camera.aspect = w / h; camera.updateProjectionMatrix();
    });
    size.observe(view);

    const clock = new THREE.Clock();
    let playTime = 0;
    /**
     * The opening of the shared map: the camera starts low in front of the Main Gate Entrance, circles it once, then
     * rises and flies up the admin road while it finishes the turn, and stops at SHARED_VIEW. It waits at the gate until
     * the map is loaded (`go`). Any click, touch or wheel on the map stops it where it is.
     */
    function flyIn() {
        const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        const sphere = ([px, py, pz], [x, y, z]) => { const dx = px - x, dy = py - y, dz = pz - z, flat = Math.hypot(dx, dz); return { x, y, z, az: Math.atan2(dx, dz), el: Math.atan2(dy, flat), r: Math.hypot(flat, dy) }; };
        const to = sphere(...SHARED_VIEW);
        let from, turn, start = null;
        const aim = () => {
            const all = [...objects.values()], gate = all.find(o => /main gate/i.test(o.name ?? '')) ?? all.find(o => o.preset === 'gate');
            const [x, z, rot] = gate ? [gate.x, gate.z, (gate.rotation || 0) * DEG] : [-330.3, 522.4, 30 * DEG];
            // In front of the gate (its front faces +z), outside the campus, a little above the road
            from = { x, y: 4, z, az: Math.atan2(-Math.sin(rot), Math.cos(rot)), el: 12 * DEG, r: 58 };
            turn = ((to.az - from.az) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + Math.PI * 2; // one full turn, and the rest of the way
        };
        const place = t => {
            const a = ease(t), b = ease(clamp((t - .3) / .7, 0, 1)), mix = (p, q) => p + (q - p) * b; // the flight starts after the first part of the turn
            const az = from.az + turn * a, el = mix(from.el, to.el), r = mix(from.r, to.r), x = mix(from.x, to.x), y = mix(from.y, to.y), z = mix(from.z, to.z);
            controls.target.set(x, y, z);
            camera.position.set(x + Math.sin(az) * Math.cos(el) * r, y + Math.sin(el) * r, z + Math.cos(az) * Math.cos(el) * r);
        };
        const stop = () => { intro = null; controls.enableDamping = true; };
        aim();
        controls.enableDamping = false;
        intro = now => {
            const t = start === null ? 0 : clamp((now - start) / 10000, 0, 1);
            place(t);
            if (t >= 1) stop();
        };
        ['pointerdown', 'wheel', 'touchstart'].forEach(type => on(view, type, () => { if (intro) stop(); }, { capture: true }));
        return { go: () => { if (intro) { aim(); start = performance.now(); } } };
    }

    /**
     * The cinematic tour of the shared map, in a loop: from the main gate past the biggest named buildings and places,
     * in the shortest order. It slows down at each one and rises a little between them. Touching the map pauses it;
     * it goes on by itself 20 seconds later. The Tour button plays or stops it.
     */
    function cinematicTour() {
        const TAU = Math.PI * 2, wrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
        let stops, curve, times, total, at = 0, last = null, cur = null, idle = 0;
        const button = el('tour');

        function build() {
            const all = [...objects.values()], gate = all.find(o => /main gate/i.test(o.name ?? '')) ?? all.find(o => o.preset === 'gate');
            const best = new Map(); // the biggest of each name: one stop for 50 houses called "Faculty House"
            all.forEach(o => {
                if (o === gate || !o.name?.trim() || !['building', 'facility'].includes(o.type)) return;
                const area = (o.width ?? 0) * (o.depth ?? 0) * (o.type === 'facility' ? .25 : 1), key = o.name.trim().toLowerCase();
                if (area > (best.get(key)?.area ?? -1)) best.set(key, { o, area });
            });
            const stop = o => ({ x: o.x, z: o.z, y: Math.min((o.height ?? 4) * .4, 6), r: clamp(Math.max(o.width ?? 0, o.depth ?? 0) * 1.1 + 35, 45, 150) });
            const rest = [...best.values()].sort((a, b) => b.area - a.area).slice(0, 14).map(({ o }) => stop(o));
            stops = [gate ? { ...stop(gate), y: 4, r: 55 } : { x: -330.3, z: 522.4, y: 4, r: 55 }];
            if (rest.length < 2) rest.push({ x: 0, z: 0, y: 3, r: 120 }, { x: -136, z: 11, y: 1, r: 140 });
            while (rest.length) { const p = stops.at(-1); rest.sort((a, b) => far(p, a) - far(p, b)); stops.push(rest.shift()); }
            // Untangle the loop (2-opt); the gate stays first
            const n = stops.length, len = s => s.reduce((sum, a, i) => sum + far(a, s[(i + 1) % n]), 0);
            for (let better = true; better;) {
                better = false;
                for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
                    const tried = [...stops.slice(0, i), ...stops.slice(i, j + 1).reverse(), ...stops.slice(j + 1)];
                    if (len(tried) < len(stops) - .01) { stops = tried; better = true; }
                }
            }
            curve = new THREE.CatmullRomCurve3(stops.map(s => new THREE.Vector3(s.x, s.y, s.z)), true, 'centripetal');
            times = stops.map((s, i) => clamp(far(s, stops[(i + 1) % n]) / 9, 8, 22)); // seconds from each stop to the next
            total = times.reduce((a, b) => a + b, 0);
        }

        /** Where the camera wants to be at T seconds into the loop: behind the way it goes and a little to the side */
        function pose(T) {
            let i = 0, s = T;
            while (i < times.length - 1 && s >= times[i]) s -= times[i++];
            const f = clamp(s / times[i], 0, 1), e = f - .85 * Math.sin(TAU * f) / TAU, u = (i + e) / stops.length; // slow near each stop
            const a = stops[i], b = stops[(i + 1) % stops.length], lift = Math.sin(Math.PI * f), d = curve.getTangent(u);
            return { t: curve.getPoint(u), az: Math.atan2(-d.x, -d.z) + .7, el: (20 + lift * 12) * DEG, r: a.r + (b.r - a.r) * e + lift * 40 };
        }

        function tick(now) {
            const dt = last === null ? 0 : Math.min((now - last) / 1000, .1), want = pose(at = (at + dt) % total), k = 1 - Math.exp(-dt * 1.5);
            last = now;
            if (!cur) cur = want;
            else { cur.t.lerp(want.t, k); cur.az += wrap(want.az - cur.az) * k; cur.el += (want.el - cur.el) * k; cur.r += (want.r - cur.r) * k; }
            controls.target.copy(cur.t);
            camera.position.set(cur.t.x + Math.sin(cur.az) * Math.cos(cur.el) * cur.r, cur.t.y + Math.sin(cur.el) * cur.r, cur.t.z + Math.cos(cur.az) * Math.cos(cur.el) * cur.r);
        }

        const show = on => { button.classList.toggle('active', on); button.setAttribute('aria-pressed', on); button.textContent = on ? '❚❚ Tour' : '▶ Tour'; };
        function play() {
            clearTimeout(idle); idle = 0;
            // Glides on from wherever the visitor left the camera
            const o = camera.position.clone().sub(controls.target), flat = Math.hypot(o.x, o.z);
            cur = at || intro ? { t: controls.target.clone(), az: Math.atan2(o.x, o.z), el: Math.atan2(o.y, flat), r: o.length() } : null;
            last = null; controls.enableDamping = false; intro = tick; show(true);
        }
        function stop(again) {
            if (intro === tick) intro = null;
            controls.enableDamping = true; show(false);
            clearTimeout(idle); idle = again ? setTimeout(play, 20000) : 0;
        }
        on(button, 'click', () => intro === tick ? stop(false) : play());
        ['pointerdown', 'wheel', 'touchstart'].forEach(type => on(view, type, e => {
            if (e.target.closest?.('[data-c3d="tour"]')) return;
            if (intro === tick || idle) stop(true);
        }, { capture: true }));
        return { start: auto => { build(); if (auto) play(); } };
    }

    function frame() {
        intro?.(performance.now());
        const dt = Math.min(clock.getDelta(), .1);
        controls.update();
        if (pointer) { const e = pointer; pointer = null; pointerMoved(e); }
        if (treesChanged) rebuildTrees();
        if (shadowsChanged) { shadowsChanged = false; renderer.shadowMap.needsUpdate = true; }
        if (playing) { walk(dt); playTime += dt; models.forEach((m, id) => m.userData.play?.(playTime, !!walkers.get(id)?.going && id !== selected && !group.has(id))); }
        handles.forEach(h => h.scale.setScalar(h.userData.size * clamp(camera.position.distanceTo(h.position) / 90, .4, 12)));
        renderer.render(scene, camera);
        labels.render(scene, camera);
    }

    function unmount() {
        if (listeners.signal.aborted) return;
        listeners.abort(); size.disconnect(); controls.dispose();
        renderer.setAnimationLoop(null); renderer.dispose(); renderer.forceContextLoss();
    }

    // Leaving with unsaved changes: ask first (links inside the panel, then closing the tab)
    on(document, 'livewire:navigate', e => { finishEdit(); if (dirty.size && database && !confirm('You have unsaved changes on the campus map. Leave without saving?')) e.preventDefault(); });
    on(window, 'beforeunload', e => { finishEdit(); if (dirty.size && database) e.preventDefault(); });
    on(document, 'livewire:navigating', unmount);

    if (viewer) {
        setTool('orbit');
        if (viewer.top) look([0, 780, 1], [0, 0, 0]);
        if (!viewer.names) buttons.labels();
        if (!viewer.moving) playing = false;
        // Without Ctrl the wheel scrolls the page around the map
        if (!viewer.wheel) on(view, 'wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); }, { capture: true });
    } else {
        pictures = catalog.renderThumbnails();
        showTab(TYPES[tab] ? tab : 'building');
        setTool('select');
    }
    // The shared map in 3D opens with a flight from the main gate, or plays the tour (not by itself when the visitor asked for less motion)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tour = viewer?.tour ? cinematicTour() : null;
    const flight = viewer && !viewer.top && !tour && !calm ? flyIn() : null;
    load().then(() => { el('loading').hidden = true; flight?.go(); tour?.start(!calm); }, e => { el('loading').textContent = `The campus could not be loaded. ${e.message}`; if (intro) look(...SHARED_VIEW); });
    renderer.setAnimationLoop(frame);
    root.dataset.ready = '1';
}
