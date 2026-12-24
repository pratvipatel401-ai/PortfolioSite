import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface LightThreeBackgroundProps {
  theme?: 'dark' | 'light';
  reducedMotion?: boolean;
}

export const LightThreeBackground: React.FC<LightThreeBackgroundProps> = ({
  theme = 'light',
  reducedMotion = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isLight = theme === 'light';

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const getSize = () => ({
      w: Math.max(1, window.innerWidth),
      h: Math.max(1, window.innerHeight),
    });

    const { w: initW, h: initH } = getSize();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'absolute inset-0 w-full h-full';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(isLight ? 0xf5f8fc : 0x06050b, 9, 26);

    const camera = new THREE.PerspectiveCamera(48, initW / initH, 0.1, 60);
    camera.position.set(0, 1.6, 11.5);
    camera.lookAt(0, -0.3, 0);

    // Layer 1: Undulating architectural wireframe silk mesh
    const waveGeo = new THREE.PlaneGeometry(34, 22, 64, 42);
    const wavePos = waveGeo.attributes.position as THREE.BufferAttribute;
    const waveBase = new Float32Array(wavePos.array);

    const waveMat = new THREE.MeshBasicMaterial({
      color: isLight ? 0x2563eb : 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: isLight ? 0.055 : 0.13,
      depthWrite: false,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI / 2.35;
    waveMesh.position.set(0, -2.2, -2);
    scene.add(waveMesh);

    // Layer 2: Soft secondary wave dots riding over the contour
    const dotGeo = new THREE.PlaneGeometry(32, 20, 46, 30);
    const dotPos = dotGeo.attributes.position as THREE.BufferAttribute;
    const dotBase = new Float32Array(dotPos.array);
    const dotColors = new Float32Array(dotPos.count * 3);
    const colA = new THREE.Color(isLight ? 0x2563eb : 0xc084fc);
    const colB = new THREE.Color(isLight ? 0x06b6d4 : 0x7dd3fc);
    const colMix = new THREE.Color();

    for (let i = 0; i < dotPos.count; i++) {
      const x = dotPos.getX(i);
      const t = (x + 16) / 32;
      colMix.copy(colA).lerp(colB, t);
      dotColors[i * 3] = colMix.r;
      dotColors[i * 3 + 1] = colMix.g;
      dotColors[i * 3 + 2] = colMix.b;
    }
    dotGeo.setAttribute('color', new THREE.BufferAttribute(dotColors, 3));

    const dotMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: isLight ? 0.22 : 0.36,
      depthWrite: false,
    });
    const dotPoints = new THREE.Points(dotGeo, dotMat);
    dotPoints.rotation.x = -Math.PI / 2.35;
    dotPoints.position.set(0, -2.15, -2);
    scene.add(dotPoints);

    // Layer 3: Floating crystalline constellation nodes & connecting lines
    const NODE_COUNT = 54;
    const nodePositions = new Float32Array(NODE_COUNT * 3);
    const nodeOrigins = new Float32Array(NODE_COUNT * 3);
    const nodePhases = new Float32Array(NODE_COUNT);

    for (let i = 0; i < NODE_COUNT; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 9 + 0.5;
      const z = (Math.random() - 0.5) * 10 - 1;
      nodePositions[i * 3] = nodeOrigins[i * 3] = x;
      nodePositions[i * 3 + 1] = nodeOrigins[i * 3 + 1] = y;
      nodePositions[i * 3 + 2] = nodeOrigins[i * 3 + 2] = z;
      nodePhases[i] = Math.random() * Math.PI * 2;
    }

    const nodeGeo = new THREE.BufferGeometry();
    const nodeAttr = new THREE.BufferAttribute(nodePositions, 3);
    nodeGeo.setAttribute('position', nodeAttr);
    const nodeMat = new THREE.PointsMaterial({
      color: isLight ? 0x1d4ed8 : 0xe9d5ff,
      size: 0.13,
      transparent: true,
      opacity: isLight ? 0.24 : 0.42,
      depthWrite: false,
    });
    const nodePoints = new THREE.Points(nodeGeo, nodeMat);
    scene.add(nodePoints);

    // Dynamic proximity edges
    const MAX_EDGES = NODE_COUNT * 6;
    const linePositions = new Float32Array(MAX_EDGES * 6);
    const lineGeo = new THREE.BufferGeometry();
    const lineAttr = new THREE.BufferAttribute(linePositions, 3);
    lineAttr.setUsage(THREE.DynamicDrawUsage);
    lineGeo.setAttribute('position', lineAttr);
    lineGeo.setDrawRange(0, 0);

    const lineMat = new THREE.LineBasicMaterial({
      color: isLight ? 0x2563eb : 0xa855f7,
      transparent: true,
      opacity: isLight ? 0.075 : 0.14,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // Layer 4: Subtle floating geometric prism rings
    const ringGeo = new THREE.TorusGeometry(2.8, 0.018, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isLight ? 0x0284c7 : 0xa855f7,
      transparent: true,
      opacity: isLight ? 0.1 : 0.18,
      depthWrite: false,
    });
    const ringA = new THREE.Mesh(ringGeo, ringMat);
    ringA.position.set(5.6, 1.8, -5.5);
    ringA.rotation.set(0.65, -0.4, 0.2);
    scene.add(ringA);

    const ringBGeo = new THREE.TorusGeometry(1.75, 0.016, 12, 72);
    const ringBMat = new THREE.MeshBasicMaterial({
      color: isLight ? 0x2563eb : 0xf472b6,
      transparent: true,
      opacity: isLight ? 0.085 : 0.14,
      depthWrite: false,
    });
    const ringB = new THREE.Mesh(ringBGeo, ringBMat);
    ringB.position.set(-6.2, 2.6, -6.5);
    ringB.rotation.set(-0.5, 0.7, 0.35);
    scene.add(ringB);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const updateWave = (pos: THREE.BufferAttribute, base: Float32Array, t: number, amp: number) => {
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const z =
          Math.sin(bx * 0.28 + t * 1.1) * amp +
          Math.cos(by * 0.33 + t * 0.88) * (amp * 0.82) +
          Math.sin((bx + by) * 0.2 + t * 0.62) * (amp * 0.48);
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
    };

    const updateNodes = (t: number) => {
      for (let i = 0; i < NODE_COUNT; i++) {
        const ph = nodePhases[i];
        nodePositions[i * 3] = nodeOrigins[i * 3] + Math.sin(t * 0.52 + ph) * 0.78;
        nodePositions[i * 3 + 1] = nodeOrigins[i * 3 + 1] + Math.cos(t * 0.44 + ph * 1.3) * 0.62;
        nodePositions[i * 3 + 2] = nodeOrigins[i * 3 + 2] + Math.sin(t * 0.34 + ph * 0.8) * 0.55;
      }
      nodeAttr.needsUpdate = true;

      let edgeCount = 0;
      const maxDistSq = 3.6 * 3.6;
      for (let i = 0; i < NODE_COUNT && edgeCount < MAX_EDGES; i++) {
        const ax = nodePositions[i * 3];
        const ay = nodePositions[i * 3 + 1];
        const az = nodePositions[i * 3 + 2];
        for (let j = i + 1; j < NODE_COUNT && edgeCount < MAX_EDGES; j++) {
          const dx = ax - nodePositions[j * 3];
          const dy = ay - nodePositions[j * 3 + 1];
          const dz = az - nodePositions[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < maxDistSq) {
            const idx = edgeCount * 6;
            linePositions[idx] = ax;
            linePositions[idx + 1] = ay;
            linePositions[idx + 2] = az;
            linePositions[idx + 3] = nodePositions[j * 3];
            linePositions[idx + 4] = nodePositions[j * 3 + 1];
            linePositions[idx + 5] = nodePositions[j * 3 + 2];
            edgeCount++;
          }
        }
      }
      lineAttr.needsUpdate = true;
      lineGeo.setDrawRange(0, edgeCount * 2);
    };

    let raf = 0;
    let disposed = false;
    const start = performance.now();

    const drawFrame = (t: number) => {
      updateWave(wavePos, waveBase, t, 0.86);
      updateWave(dotPos, dotBase, t * 0.96 + 0.4, 0.92);
      updateNodes(t);

      ringA.rotation.y = -0.4 + t * 0.16;
      ringA.rotation.z = 0.2 + Math.sin(t * 0.42) * 0.22;
      ringB.rotation.x = -0.5 + t * 0.14;
      ringB.rotation.y = 0.7 + Math.cos(t * 0.38) * 0.24;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      camera.position.x = mouse.x * 1.35 + Math.sin(t * 0.22) * 0.45;
      camera.position.y = 1.6 - mouse.y * 0.65 + Math.cos(t * 0.18) * 0.2;
      camera.lookAt(0, -0.35, 0);

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      drawFrame(1.4);
    } else {
      const animate = (now: number) => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        if (document.hidden) return;
        const elapsed = (now - start) * 0.001;
        drawFrame(elapsed);
      };
      raf = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      waveGeo.dispose();
      waveMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, isLight]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative"
      aria-hidden="true"
    >
      {/* Soft top-right & bottom-left atmospheric corner glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full blur-[110px]"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(59,130,246,0.14), transparent 68%)'
            : 'radial-gradient(circle, rgba(168,85,247,0.18), transparent 68%)',
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-[460px] h-[460px] rounded-full blur-[100px]"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(6,182,212,0.12), transparent 68%)'
            : 'radial-gradient(circle, rgba(244,114,182,0.14), transparent 68%)',
        }}
      />
    </div>
  );
};

export default LightThreeBackground;
