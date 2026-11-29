import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

/**
 * Initializes a calm, architectural 3D kinetic dot-matrix terrain in #hero-3d-canvas.
 * Points undulate organically and elevate subtly near the pointer.
 */
function initHero3DScene() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
        });
    } catch (err) {
        console.warn('WebGL unavailable, skipping 3D hero scene:', err);
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 2.2, 8.6);
    camera.lookAt(0, -0.3, 0);

    // Kinetic Grid Geometry
    const cols = 54;
    const rows = 30;
    const count = cols * rows;
    const widthSpan = 16;
    const depthSpan = 9.5;

    const positions = new Float32Array(count * 3);
    const baseCoords = new Float32Array(count * 2);
    const colors = new Float32Array(count * 3);

    const baseColor = new THREE.Color(0x52525b);
    const peakColor = new THREE.Color(0x7c5cff);
    const activeColor = new THREE.Color(0x38d9c9);
    const tempColor = new THREE.Color();

    let idx = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = (c / (cols - 1) - 0.5) * widthSpan;
            const z = (r / (rows - 1) - 0.5) * depthSpan;
            positions[idx * 3] = x;
            positions[idx * 3 + 1] = 0;
            positions[idx * 3 + 2] = z;

            baseCoords[idx * 2] = x;
            baseCoords[idx * 2 + 1] = z;

            colors[idx * 3] = baseColor.r;
            colors[idx * 3 + 1] = baseColor.g;
            colors[idx * 3 + 2] = baseColor.b;
            idx++;
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.052,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    points.position.y = -0.65;
    points.rotation.x = 0.08;
    scene.add(points);

    // Pointer projection in world X/Z space
    let targetPointerX = 999;
    let targetPointerZ = 999;
    let pointerX = 999;
    let pointerZ = 999;

    window.addEventListener('pointermove', (e) => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetPointerX = nx * (widthSpan * 0.45);
        targetPointerZ = ny * (depthSpan * 0.45);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
        targetPointerX = 999;
        targetPointerZ = 999;
    }, { passive: true });

    function updateLayout() {
        const container = canvas.parentElement;
        if (!container) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width === 0 || height === 0) return;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }

    const resizeObserver = new ResizeObserver(updateLayout);
    if (canvas.parentElement) {
        resizeObserver.observe(canvas.parentElement);
    }
    updateLayout();

    function updateField(time) {
        const posAttr = geometry.getAttribute('position');
        const colAttr = geometry.getAttribute('color');

        pointerX += (targetPointerX - pointerX) * 0.08;
        pointerZ += (targetPointerZ - pointerZ) * 0.08;

        for (let i = 0; i < count; i++) {
            const bx = baseCoords[i * 2];
            const bz = baseCoords[i * 2 + 1];

            const wave1 = Math.sin(bx * 0.48 + time * 0.7) * Math.cos(bz * 0.52 + time * 0.55) * 0.38;
            const wave2 = Math.sin((bx + bz) * 0.32 - time * 0.4) * 0.16;

            const dx = bx - pointerX;
            const dz = bz - pointerZ;
            const distSq = dx * dx + dz * dz;
            const influence = distSq < 6.25 ? Math.pow(1 - Math.sqrt(distSq) / 2.5, 2) : 0;

            const y = wave1 + wave2 + influence * 0.95;
            posAttr.setY(i, y);

            // Subtle architectural color shift on wave crests & cursor elevation
            const crest = Math.min(1, Math.max(0, (y + 0.35) / 1.1));
            tempColor.copy(baseColor).lerp(peakColor, crest * 0.72);
            if (influence > 0.05) {
                tempColor.lerp(activeColor, influence * 0.85);
            }
            colAttr.setXYZ(i, tempColor.r, tempColor.g, tempColor.b);
        }

        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
    }

    if (reduceMotion) {
        updateField(1.2);
        renderer.render(scene, camera);
        return;
    }

    let rafId = null;
    let isRunning = false;
    const clock = new THREE.Clock();

    function animate() {
        if (!isRunning) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();
        updateField(elapsed);

        const scrollRatio = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
        camera.position.z = 8.6 + scrollRatio * 1.2;
        camera.position.y = 2.2 - scrollRatio * 0.45;
        camera.lookAt(0, -0.35, 0);

        renderer.render(scene, camera);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        clock.start();
        animate();
    }

    function stop() {
        isRunning = false;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    start();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero3DScene);
} else {
    initHero3DScene();
}
