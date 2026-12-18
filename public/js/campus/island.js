/*
 * The floating campus on the login page: the middle of the default map on an island of earth and rock, slowly turning
 * among clouds. The models come from catalog.js, the same as in the editor. Data: CampusMap::island().
 *
 * With prefers-reduced-motion it is drawn once and stands still.
 */
import * as THREE from '../../uilibs/plugins/three/three.module.min.js';

const DEG = Math.PI / 180;

/** Draws the island into `host`. Returns false when the browser cannot draw 3D. */
export function floatIsland(host, { radius: R, objects }, { buildModel, treeGeometry, scaleOf, MATERIAL }) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
        return false;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.append(renderer.domElement);

    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 10, 6000);
    const sun = new THREE.DirectionalLight('#fff4e0', 2);
    sun.position.set(300, 520, 260);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 50, far: 1600 });
    sun.shadow.bias = -.0006;
    sun.shadow.normalBias = .5;
    scene.add(new THREE.HemisphereLight('#ffffff', '#6d8a5a', 1.3), sun);

    // ---------- The island: grass on top, a band of soil, and rock below that ends in a point ----------
    const island = new THREE.Group(), rough = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
    scene.add(island);
    const tint = (geometry, color) => {
        const c = new THREE.Color(), n = geometry.attributes.position.count, colors = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) color(geometry.attributes.position.getY(i), c).toArray(colors, i * 3);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geometry;
    };
    const top = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .985, 4, 96).translate(0, -2, 0), new THREE.MeshStandardMaterial({ color: '#93b56f', roughness: 1 }));
    top.receiveShadow = true;

    // Rock: a cone pointing down, made uneven. The top ring stays round so that it meets the soil.
    const depth = R * .95, rock = new THREE.ConeGeometry(R * .97, depth, 48, 8, true).rotateX(Math.PI).translate(0, -16 - depth / 2, 0);
    const p = rock.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const down = (-16 - v.y) / depth; // 0 at the top, 1 at the point
        if (down < .02) continue;
        const a = Math.atan2(v.z, v.x), wobble = 1 + .18 * Math.sin(a * 5 + down * 7) * Math.sin(a * 3.3 - down * 4) + .1 * Math.sin(a * 11 + down * 13);
        p.setXYZ(i, v.x * wobble, v.y + Math.sin(a * 7 + down * 5) * 8 * down, v.z * wobble);
    }
    rock.computeVertexNormals();
    const soil = new THREE.CylinderGeometry(R * .985, R * .97, 12, 96, 1, true).translate(0, -10, 0);
    const brown = new THREE.Color('#7a5a3a'), stone = new THREE.Color('#8b8478'), dark = new THREE.Color('#5d564d');
    island.add(top,
        new THREE.Mesh(tint(soil, (y, c) => c.copy(brown)), rough),
        new THREE.Mesh(tint(rock, (y, c) => { const t = Math.min(1, (-16 - y) / depth); return t < .2 ? c.copy(brown).lerp(stone, t / .2) : c.copy(stone).lerp(dark, (t - .2) / .8); }), rough));

    // ---------- The campus ----------
    const groups = {};
    let roads = 0;
    objects.forEach(o => {
        if (o.type === 'tree') { (groups[o.preset] ??= []).push(o); return; }
        const m = buildModel(o);
        if (o.type === 'road') m.position.y = .5 + (roads++ % 15) * .02;
        else { m.position.set(o.x, 0, o.z); m.rotation.y = -(o.rotation || 0) * DEG; m.scale.setScalar(scaleOf(o)); }
        m.castShadow = o.type === 'building' || o.type === 'facility';
        m.receiveShadow = true;
        island.add(m);

        // Where the creek runs off the edge it falls as a waterfall
        if (o.preset === 'creek') [o.points[0], o.points.at(-1)].forEach(([x, z]) => {
            if (Math.hypot(x, z) < R - 12) return;
            const fall = new THREE.Mesh(new THREE.PlaneGeometry(o.width, R * .7).translate(0, -R * .35, 0), new THREE.MeshBasicMaterial({ color: '#9fd3ee', transparent: true, opacity: .75, side: THREE.DoubleSide }));
            fall.position.set(x * 1.01, .4, z * 1.01);
            fall.rotation.y = -Math.atan2(z, x) + Math.PI / 2;
            island.add(fall);
        });
    });
    const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
    Object.entries(groups).forEach(([preset, list]) => {
        const mesh = new THREE.InstancedMesh(treeGeometry(preset), MATERIAL, list.length);
        list.forEach((o, i) => mesh.setMatrixAt(i, matrix.compose(new THREE.Vector3(o.x, 0, o.z), quat.setFromAxisAngle(UP, (o.x * 7.1 + o.z * 3.7) % 6.28), new THREE.Vector3().setScalar(scaleOf(o)))));
        mesh.castShadow = true;
        island.add(mesh);
    });

    // ---------- Small rocks and clouds around it ----------
    const pebble = new THREE.MeshStandardMaterial({ color: '#8b8478', roughness: 1, flatShading: true });
    const rocks = [0, 1, 2, 3, 4].map(i => {
        const r = new THREE.Mesh(new THREE.IcosahedronGeometry(14 + i * 5, 0), pebble), a = i * 1.37 + .4;
        r.position.set(Math.cos(a) * R * (1.12 + i % 2 * .12), -60 - i * 28, Math.sin(a) * R * (1.12 + i % 2 * .12));
        r.userData.y = r.position.y;
        island.add(r);
        return r;
    });
    const fluff = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .92 });
    const clouds = new THREE.Group();
    for (let i = 0; i < 7; i++) {
        const cloud = new THREE.Group(), a = i / 7 * Math.PI * 2, dist = R * (1.35 + (i % 3) * .18);
        for (let j = 0; j < 5; j++) {
            const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), fluff);
            puff.scale.set(34 - j * 3, 20 - j * 2, 26 - j * 2);
            puff.position.set((j - 2) * 30, Math.sin(j * 2.1) * 8, Math.cos(j * 1.7) * 14);
            cloud.add(puff);
        }
        cloud.position.set(Math.cos(a) * dist, -90 + (i % 4) * 70, Math.sin(a) * dist);
        cloud.rotation.y = -a;
        clouds.add(cloud);
    }
    scene.add(clouds);

    // ---------- Camera, size and motion ----------
    const fit = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1, aspect = w / h;
        renderer.setSize(w, h, false);
        camera.aspect = aspect;
        // Far enough that the whole island fits, both high and wide
        const half = Math.tan(camera.fov / 2 * DEG), size = R * 1.18, dist = Math.max(size / half, size / (half * aspect));
        camera.position.set(0, dist * .42, dist * .9);
        camera.lookAt(0, -R * .22, 0);
        camera.updateProjectionMatrix();
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let last = performance.now(), time = 0;
    const frame = now => {
        const dt = Math.min(.1, (now - last) / 1000);
        last = now; time += dt;
        island.rotation.y += dt * .05;
        island.position.y = Math.sin(time * .6) * 7;
        rocks.forEach((r, i) => { r.position.y = r.userData.y + Math.sin(time * .8 + i) * 6; r.rotation.y += dt * .2; });
        clouds.rotation.y -= dt * .015;
        renderer.render(scene, camera);
        if (!still.matches) requestAnimationFrame(frame);
    };
    new ResizeObserver(() => { fit(); if (still.matches) renderer.render(scene, camera); }).observe(host);
    fit();
    island.rotation.y = -.5;
    if (still.matches) renderer.render(scene, camera); else requestAnimationFrame(frame);
    still.addEventListener('change', () => { if (!still.matches) { last = performance.now(); requestAnimationFrame(frame); } });
    return true;
}
