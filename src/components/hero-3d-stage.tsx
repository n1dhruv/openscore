"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Hero3DStageProps = {
  onUnsupported?: () => void;
};

type VoxelMeta = {
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  baseScale: number;
};

const GITHUB_GREENS = [0x0b2e16, 0x1a7a34, 0x39d353, 0x6bff84] as const;

/** Interactive Three.js WebGL sculpture representing an OpenScore 3D contribution lattice and merge beacon. */
export function Hero3DStage({ onUnsupported }: Hero3DStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef({ x: 0.34, y: -0.58, velX: 0, velY: 0.0045 });
  const pointerTargetRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onUnsupported?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onUnsupported?.();
      return;
    }

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(resource: T): T => {
      disposables.push(resource);
      return resource;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    camera.position.set(0, 0.25, 8.35);
    camera.lookAt(0, -0.08, 0);

    // Three-point emerald and crisp white studio lighting on black onyx.
    const ambientLight = new THREE.AmbientLight(0xd9f5df, 0.55);
    const keyLight = new THREE.DirectionalLight(0xeaffef, 1.9);
    keyLight.position.set(4.5, 6.2, 5.2);
    const emeraldRim = new THREE.PointLight(0x39d353, 18, 16, 1.5);
    emeraldRim.position.set(-4.2, -1.8, 3.6);
    const coreGlow = new THREE.PointLight(0x6bff84, 12, 8, 1.8);
    coreGlow.position.set(0, 1.15, 0.4);
    scene.add(ambientLight, keyLight, emeraldRim, coreGlow);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Volumetric 3D GitHub contribution voxel matrix (single InstancedMesh draw call).
    const gridAxis = [-2, -1, 0, 1, 2] as const;
    const voxelPositions: Array<{ x: number; y: number; z: number; color: number; scale: number; phase: number }> = [];
    const pitch = 0.44;

    for (const gx of gridAxis) {
      for (const gy of gridAxis) {
        for (const gz of gridAxis) {
          const dist = Math.abs(gx) + Math.abs(gy) + Math.abs(gz);
          // Carve outer corners and keep an open interior chamber for the merge conduit.
          if (dist > 4 || (Math.abs(gx) <= 1 && Math.abs(gz) <= 1 && gy >= -1 && gy <= 1)) {
            continue;
          }
          const level = ((gx + 2) * 3 + (gy + 2) * 5 + (gz + 2) * 7) % 4;
          const color = dist <= 2 ? GITHUB_GREENS[Math.min(3, level + 1)] : GITHUB_GREENS[level];
          voxelPositions.push({
            x: gx * pitch,
            y: gy * pitch,
            z: gz * pitch,
            color,
            scale: level === 3 ? 0.25 : 0.2,
            phase: gx * 0.7 + gy * 0.9 + gz * 0.6,
          });
        }
      }
    }

    const voxelGeo = track(new THREE.BoxGeometry(1, 1, 1));
    const voxelMat = track(
      new THREE.MeshStandardMaterial({
        roughness: 0.28,
        metalness: 0.45,
      })
    );
    const voxelMesh = new THREE.InstancedMesh(voxelGeo, voxelMat, voxelPositions.length);
    const voxelMeta: VoxelMeta[] = [];
    const dummy = new THREE.Object3D();
    const colorObj = new THREE.Color();

    voxelPositions.forEach((item, index) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.scale.setScalar(item.scale);
      dummy.updateMatrix();
      voxelMesh.setMatrixAt(index, dummy.matrix);
      colorObj.setHex(item.color);
      voxelMesh.setColorAt(index, colorObj);
      voxelMeta.push({
        baseX: item.x,
        baseY: item.y,
        baseZ: item.z,
        phase: item.phase,
        baseScale: item.scale,
      });
    });
    voxelMesh.instanceMatrix.needsUpdate = true;
    if (voxelMesh.instanceColor) voxelMesh.instanceColor.needsUpdate = true;
    rootGroup.add(voxelMesh);

    // 2. Central 3D Fork-to-Merge spline conduits + octahedral verified apex beacon.
    const leftBranch = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, -0.95, 0.25),
      new THREE.Vector3(-0.48, -0.25, 0.14),
      new THREE.Vector3(-0.08, 0.35, 0),
      new THREE.Vector3(0, 0.96, 0),
    ]);
    const rightBranch = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.78, -0.95, -0.25),
      new THREE.Vector3(0.48, -0.25, -0.14),
      new THREE.Vector3(0.08, 0.35, 0),
      new THREE.Vector3(0, 0.96, 0),
    ]);
    const conduitMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x39d353,
        emissive: 0x1a7a34,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    const leftTube = new THREE.Mesh(track(new THREE.TubeGeometry(leftBranch, 32, 0.045, 10, false)), conduitMat);
    const rightTube = new THREE.Mesh(track(new THREE.TubeGeometry(rightBranch, 32, 0.045, 10, false)), conduitMat);
    rootGroup.add(leftTube, rightTube);

    const beaconGeo = track(new THREE.OctahedronGeometry(0.42, 0));
    const beaconMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x6bff84,
        emissive: 0x39d353,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.3,
      })
    );
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.set(0, 0.2, 0);
    rootGroup.add(beacon);

    const cageGeo = track(new THREE.EdgesGeometry(track(new THREE.OctahedronGeometry(1.72, 0))));
    const cageMat = track(new THREE.LineBasicMaterial({ color: 0x39d353, transparent: true, opacity: 0.28 }));
    const cage = new THREE.LineSegments(cageGeo, cageMat);
    rootGroup.add(cage);

    // 3. Two inclined orbital rings carrying 6 signal satellites.
    const orbitGroup = new THREE.Group();
    rootGroup.add(orbitGroup);

    const ringSpecs = [
      { radius: 2.15, tiltX: 1.15, tiltZ: 0.42, color: 0x1a7a34, opacity: 0.65 },
      { radius: 2.48, tiltX: -0.82, tiltZ: 0.72, color: 0x39d353, opacity: 0.42 },
    ] as const;

    const satelliteGeo = track(new THREE.OctahedronGeometry(0.085, 0));
    const satelliteMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x6bff84,
        emissive: 0x39d353,
        emissiveIntensity: 1.2,
      })
    );

    const ringNodes: Array<{ pivot: THREE.Group; speed: number }> = [];

    ringSpecs.forEach((spec, ringIndex) => {
      const pivot = new THREE.Group();
      pivot.rotation.set(spec.tiltX, 0, spec.tiltZ);
      const ringGeo = track(new THREE.TorusGeometry(spec.radius, 0.012, 8, 96));
      const ringMat = track(
        new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
        })
      );
      const ring = new THREE.Mesh(ringGeo, ringMat);
      pivot.add(ring);

      for (let i = 0; i < 3; i += 1) {
        const angle = (i * Math.PI * 2) / 3 + ringIndex * 0.55;
        const sat = new THREE.Mesh(satelliteGeo, satelliteMat);
        sat.position.set(Math.cos(angle) * spec.radius, Math.sin(angle) * spec.radius, 0);
        pivot.add(sat);
      }

      orbitGroup.add(pivot);
      ringNodes.push({ pivot, speed: ringIndex === 0 ? 0.32 : -0.24 });
    });

    // 4. Sparse emerald particle cloud around the lattice.
    const particleCount = 56;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const theta = i * 2.39996;
      const radius = 1.65 + (i % 7) * 0.2;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = ((i % 11) - 5) * 0.36;
      positions[i * 3 + 2] = Math.sin(theta) * radius;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        color: 0x6bff84,
        size: 0.045,
        transparent: true,
        opacity: 0.6,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particles);

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMotionQuery.matches;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let dragging = false;
    let lastPointer = { x: 0, y: 0 };
    let elapsed = 0;
    let lastTimestamp = performance.now();

    const renderFrame = (timeSec: number) => {
      // Gently breathe individual contribution cubes without allocating objects.
      for (let i = 0; i < voxelMeta.length; i += 1) {
        const meta = voxelMeta[i];
        const pulse = reduceMotion ? 1 : 0.88 + Math.sin(timeSec * 1.9 + meta.phase) * 0.14;
        const floatY = reduceMotion ? 0 : Math.sin(timeSec * 1.3 + meta.phase) * 0.03;
        dummy.position.set(meta.baseX, meta.baseY + floatY, meta.baseZ);
        dummy.scale.setScalar(meta.baseScale * pulse);
        dummy.updateMatrix();
        voxelMesh.setMatrixAt(i, dummy.matrix);
      }
      voxelMesh.instanceMatrix.needsUpdate = true;

      if (!reduceMotion) {
        beacon.rotation.y = timeSec * 0.9;
        beacon.position.y = 0.22 + Math.sin(timeSec * 2.1) * 0.06;
        particles.rotation.y = timeSec * 0.08;
        ringNodes.forEach(({ pivot, speed }) => {
          pivot.rotation.z += speed * 0.014;
        });
      }

      const rot = rotationRef.current;
      if (!dragging) {
        rot.y += reduceMotion ? 0 : rot.velY;
        rot.x += rot.velX;
        rot.velX *= 0.92;
        if (!reduceMotion) {
          rot.velY += (0.0042 - rot.velY) * 0.04;
        } else {
          rot.velY *= 0.9;
        }
      }

      const targetTiltX = pointerTargetRef.current.active ? pointerTargetRef.current.y * 0.26 : 0;
      const targetTiltY = pointerTargetRef.current.active ? pointerTargetRef.current.x * 0.32 : 0;
      rootGroup.rotation.x += (rot.x + targetTiltX - rootGroup.rotation.x) * 0.12;
      rootGroup.rotation.y += (rot.y + targetTiltY - rootGroup.rotation.y) * 0.12;

      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      const delta = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      elapsed += delta;
      renderFrame(elapsed);

      if (!reduceMotion || dragging || Math.abs(rotationRef.current.velX) > 0.0005 || Math.abs(rotationRef.current.velY) > 0.0005) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    renderFrame(0);
    if (!reduceMotion) ensureLoop();

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          ensureLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) ensureLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) {
        stopLoop();
        renderFrame(elapsed);
      } else {
        ensureLoop();
      }
    };
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    const handlePointerDown = (event: PointerEvent) => {
      dragging = true;
      lastPointer = { x: event.clientX, y: event.clientY };
      container.setPointerCapture(event.pointerId);
      ensureLoop();
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerTargetRef.current = {
          x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
          active: true,
        };
      }

      if (!dragging) {
        if (reduceMotion) renderFrame(elapsed);
        return;
      }
      const dx = event.clientX - lastPointer.x;
      const dy = event.clientY - lastPointer.y;
      lastPointer = { x: event.clientX, y: event.clientY };
      rotationRef.current.y += dx * 0.008;
      rotationRef.current.x = Math.max(-0.95, Math.min(0.95, rotationRef.current.x + dy * 0.006));
      rotationRef.current.velY = dx * 0.0025;
      rotationRef.current.velX = dy * 0.0018;
      ensureLoop();
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (container.hasPointerCapture(event.pointerId)) {
        container.releasePointerCapture(event.pointerId);
      }
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.active = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const step = 0.16;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        rotationRef.current.y -= step;
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        rotationRef.current.y += step;
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        rotationRef.current.x = Math.max(-0.95, rotationRef.current.x - step);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        rotationRef.current.x = Math.min(0.95, rotationRef.current.x + step);
      } else {
        return;
      }
      renderFrame(elapsed);
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerup", handlePointerUp);
    container.addEventListener("pointercancel", handlePointerUp);
    container.addEventListener("pointerleave", handlePointerLeave);
    container.addEventListener("keydown", handleKeyDown);

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerup", handlePointerUp);
      container.removeEventListener("pointercancel", handlePointerUp);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("keydown", handleKeyDown);
      disposables.forEach((resource) => resource.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, [onUnsupported]);

  return (
    <div
      ref={containerRef}
      className="hero-3d-canvas-host"
      tabIndex={0}
      role="img"
      aria-label="Interactive 3D OpenScore contribution lattice. Drag or use arrow keys to rotate."
    />
  );
}
