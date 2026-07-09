// components/InteractiveParticles.tsx
"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const InteractiveParticles: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const clickRef = useRef({ x: 0, y: 0, active: false, time: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    // --- 1. 初始化场景、相机、渲染器 ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    camera.position.set(0, 0, 30);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // --- 2. 创建粒子系统 ---
    const PARTICLE_COUNT = 4000;
    const SPREAD_RANGE = 40;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const originalPositions = new Float32Array(PARTICLE_COUNT * 3);
    const waveAmplitudes = new Float32Array(PARTICLE_COUNT);
    const waveFrequencies = new Float32Array(PARTICLE_COUNT);
    const wavePhases = new Float32Array(PARTICLE_COUNT);
    const particleSpeeds = new Float32Array(PARTICLE_COUNT);

    const color1 = new THREE.Color(0xf5c842);
    const color2 = new THREE.Color(0x1a237e);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const radius = Math.pow(Math.random(), 1.5) * SPREAD_RANGE;
      const angle = Math.random() * Math.PI * 2;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.6;

      const waveAmp = 1.0 + Math.random() * 8.0;
      const waveFreq = 0.15 + Math.random() * 0.8;
      const wavePhase = Math.random() * Math.PI * 2;

      const distance = Math.sqrt(x * x + z * z);
      const y =
        Math.sin(x * waveFreq + z * 0.25 + wavePhase) * waveAmp * 0.5 +
        Math.cos(z * waveFreq * 0.7 + x * 0.15) * waveAmp * 0.3 +
        Math.sin((x + z) * 0.12 + wavePhase * 0.5) * waveAmp * 0.2;

      const centerBias = Math.max(0, 1 - distance / SPREAD_RANGE);
      const finalY = y * (0.4 + centerBias * 0.6);

      positions[i * 3] = x;
      positions[i * 3 + 1] = finalY;
      positions[i * 3 + 2] = z;

      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = finalY;
      originalPositions[i * 3 + 2] = z;

      waveAmplitudes[i] = waveAmp;
      waveFrequencies[i] = waveFreq;
      wavePhases[i] = wavePhase;
      particleSpeeds[i] = 0.5 + Math.random() * 1.5;

      const sizeScale = 1 - (distance / SPREAD_RANGE) * 0.7;
      const baseSize = 0.03 + Math.random() * 0.45;
      sizes[i] = baseSize * (0.3 + sizeScale * 0.7);

      const color = Math.random() > 0.5 ? color1 : color2;
      const brightness = 0.4 + Math.random() * 0.6;

      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const createParticleTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d")!;
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.3, "rgba(255,255,255,0.6)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(canvas);
    };

    const material = new THREE.PointsMaterial({
      size: 0.18,
      map: createParticleTexture(),
      blending: THREE.NormalBlending,
      depthWrite: true,
      transparent: true,
      vertexColors: true,
      opacity: 0.75,
      sizeAttenuation: true,
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    // --- 3. 连接线 ---
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x1a237e,
      transparent: true,
      opacity: 0.06,
      blending: THREE.NormalBlending,
    });

    const maxLines = PARTICLE_COUNT * 2;
    const linePositions = new Float32Array(maxLines * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(linePositions, 3),
    );
    lineGeometry.setDrawRange(0, 0);

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // --- 4. 波纹效果（点击交互） ---
    const rippleGeometry = new THREE.BufferGeometry();
    const rippleCount = 200;
    const ripplePos = new Float32Array(rippleCount * 3);
    const rippleSizes = new Float32Array(rippleCount);
    const rippleAlphas = new Float32Array(rippleCount);
    const rippleSpeeds = new Float32Array(rippleCount);

    for (let i = 0; i < rippleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 8;
      ripplePos[i * 3] = Math.cos(angle) * radius;
      ripplePos[i * 3 + 1] = Math.sin(angle) * radius * 0.6;
      ripplePos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      rippleSizes[i] = 0.05 + Math.random() * 0.15;
      rippleAlphas[i] = 0;
      rippleSpeeds[i] = 0.5 + Math.random() * 1.5;
    }

    rippleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(ripplePos, 3),
    );
    rippleGeometry.setAttribute(
      "size",
      new THREE.BufferAttribute(rippleSizes, 1),
    );

    const rippleMaterial = new THREE.PointsMaterial({
      color: 0xf5c842,
      size: 0.15,
      map: createParticleTexture(),
      blending: THREE.NormalBlending,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
    });
    const rippleParticles = new THREE.Points(rippleGeometry, rippleMaterial);
    scene.add(rippleParticles);

    let rippleActive = false;
    let rippleTime = 0;
    let rippleOriginX = 0;
    let rippleOriginY = 0;

    // --- 5. 背景装饰点 ---
    const dotGeo = new THREE.BufferGeometry();
    const dotCount = 800;
    const dotPos = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      const radius = Math.pow(Math.random(), 2) * 70;
      const angle = Math.random() * Math.PI * 2;
      dotPos[i * 3] = Math.cos(angle) * radius;
      dotPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      dotPos[i * 3 + 2] = Math.sin(angle) * radius * 0.6 - 20;
    }
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPos, 3));
    const dotMat = new THREE.PointsMaterial({
      color: 0xddddee,
      size: 0.015,
      transparent: true,
      blending: THREE.NormalBlending,
      opacity: 0.05,
    });
    const dots = new THREE.Points(dotGeo, dotMat);
    scene.add(dots);

    // --- 6. 鼠标交互 ---
    const handleMouseMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current.targetX = x;
      mouseRef.current.targetY = y;
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = 0;
      mouseRef.current.targetY = 0;
    };

    const handleClick = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -(event.clientY / window.innerHeight) * 2 + 1;
      clickRef.current.x = x;
      clickRef.current.y = y;
      clickRef.current.active = true;
      clickRef.current.time = 0;

      // 触发波纹
      rippleActive = true;
      rippleTime = 0;
      rippleOriginX = x * 25;
      rippleOriginY = y * 18;

      // 重置波纹粒子位置
      const ripplePosAttr = rippleGeometry.attributes.position;
      const rippleArray = ripplePosAttr.array as Float32Array;
      for (let i = 0; i < rippleCount; i++) {
        const i3 = i * 3;
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 2;
        rippleArray[i3] = rippleOriginX + Math.cos(angle) * radius;
        rippleArray[i3 + 1] = rippleOriginY + Math.sin(angle) * radius * 0.6;
        rippleArray[i3 + 2] = (Math.random() - 0.5) * 4;
        rippleAlphas[i] = 0.8 + Math.random() * 0.2;
        rippleSpeeds[i] = 0.5 + Math.random() * 1.5;
      }
      ripplePosAttr.needsUpdate = true;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("click", handleClick);

    // --- 7. 鼠标光晕 ---
    const glowGeometry = new THREE.BufferGeometry();
    const glowCount = 60;
    const glowPos = new Float32Array(glowCount * 3);
    const glowColors = new Float32Array(glowCount * 3);

    for (let i = 0; i < glowCount; i++) {
      const angle = (i / glowCount) * Math.PI * 2;
      const radius = 0.3 + Math.random() * 3.0;
      glowPos[i * 3] = Math.cos(angle) * radius;
      glowPos[i * 3 + 1] = Math.sin(angle) * radius;
      glowPos[i * 3 + 2] = (Math.random() - 0.5) * 4;

      const color = Math.random() > 0.5 ? color1 : color2;
      const brightness = 0.2 + Math.random() * 0.4;
      glowColors[i * 3] = color.r * brightness;
      glowColors[i * 3 + 1] = color.g * brightness;
      glowColors[i * 3 + 2] = color.b * brightness;
    }

    glowGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(glowPos, 3),
    );
    glowGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(glowColors, 3),
    );

    const glowMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: createParticleTexture(),
      blending: THREE.NormalBlending,
      transparent: true,
      vertexColors: true,
      opacity: 0.15,
      sizeAttenuation: true,
    });
    const glowParticles = new THREE.Points(glowGeometry, glowMaterial);
    scene.add(glowParticles);

    // --- 8. 鼠标拖尾 ---
    const trailCount = 35;
    const trailGeometry = new THREE.BufferGeometry();
    const trailPos = new Float32Array(trailCount * 3);
    const trailColors = new Float32Array(trailCount * 3);
    const trailSizes = new Float32Array(trailCount);

    for (let i = 0; i < trailCount; i++) {
      trailPos[i * 3] = 0;
      trailPos[i * 3 + 1] = 0;
      trailPos[i * 3 + 2] = 0;

      const alpha = i / trailCount;
      const color = new THREE.Color(0x1a237e);
      color.multiplyScalar(alpha * 0.3 + 0.05);
      if (i % 3 === 0) {
        const yellow = new THREE.Color(0xf5c842);
        yellow.multiplyScalar(alpha * 0.2);
        trailColors[i * 3] = yellow.r;
        trailColors[i * 3 + 1] = yellow.g;
        trailColors[i * 3 + 2] = yellow.b;
      } else {
        trailColors[i * 3] = color.r;
        trailColors[i * 3 + 1] = color.g;
        trailColors[i * 3 + 2] = color.b;
      }

      trailSizes[i] = 0.06 * (1 - alpha);
    }

    trailGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(trailPos, 3),
    );
    trailGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(trailColors, 3),
    );
    trailGeometry.setAttribute(
      "size",
      new THREE.BufferAttribute(trailSizes, 1),
    );

    const trailMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: createParticleTexture(),
      blending: THREE.NormalBlending,
      transparent: true,
      vertexColors: true,
      opacity: 0.25,
      sizeAttenuation: true,
    });
    const trailParticles = new THREE.Points(trailGeometry, trailMaterial);
    scene.add(trailParticles);

    const mouseHistory: { x: number; y: number }[] = [];

    // --- 9. 动画循环 ---
    let animationId: number;
    let time = 0;

    const animate = () => {
      time += 0.01;

      // 平滑鼠标跟踪
      mouseRef.current.x +=
        (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y +=
        (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      // 点击效果计时
      if (clickRef.current.active) {
        clickRef.current.time += 0.02;
        if (clickRef.current.time > 1.5) {
          clickRef.current.active = false;
        }
      }

      // 波纹效果更新
      if (rippleActive) {
        rippleTime += 0.02;
        const ripplePosAttr = rippleGeometry.attributes.position;
        const rippleArray = ripplePosAttr.array as Float32Array;
        let allDead = true;

        for (let i = 0; i < rippleCount; i++) {
          const i3 = i * 3;
          if (rippleAlphas[i] > 0) {
            allDead = false;
            const speed = rippleSpeeds[i];
            const angle = Math.atan2(
              rippleArray[i3 + 1] - rippleOriginY,
              rippleArray[i3] - rippleOriginX,
            );
            const radius = Math.sqrt(
              (rippleArray[i3] - rippleOriginX) ** 2 +
                (rippleArray[i3 + 1] - rippleOriginY) ** 2,
            );
            const newRadius = radius + speed * 0.15;
            rippleArray[i3] = rippleOriginX + Math.cos(angle) * newRadius;
            rippleArray[i3 + 1] =
              rippleOriginY + Math.sin(angle) * newRadius * 0.6;
            rippleArray[i3 + 2] += (Math.random() - 0.5) * 0.02;
            rippleAlphas[i] -= 0.005 * speed;
            if (rippleAlphas[i] < 0) rippleAlphas[i] = 0;
          }
        }

        // 更新波纹透明度
        let maxAlpha = 0;
        for (let i = 0; i < rippleCount; i++) {
          if (rippleAlphas[i] > maxAlpha) maxAlpha = rippleAlphas[i];
        }
        rippleMaterial.opacity = maxAlpha * 0.6;

        if (allDead || rippleTime > 3) {
          rippleActive = false;
          rippleMaterial.opacity = 0;
        }

        ripplePosAttr.needsUpdate = true;
      }

      mouseHistory.push({ x: mouseRef.current.x, y: mouseRef.current.y });
      if (mouseHistory.length > trailCount) {
        mouseHistory.shift();
      }

      const positionAttr = geometry.attributes.position;
      const posArray = positionAttr.array as Float32Array;

      const mouseX3D = mouseRef.current.x * 25;
      const mouseY3D = mouseRef.current.y * 18;

      // 更新每个粒子
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;

        const dx = posArray[i3] - mouseX3D;
        const dy = posArray[i3 + 1] - mouseY3D;
        const dz = posArray[i3 + 2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        const influence = Math.max(0, 1 - distance / 20);
        const force = influence * 0.015;

        if (distance > 0.1) {
          posArray[i3] -= (dx / distance) * force;
          posArray[i3 + 1] -= (dy / distance) * force;
          posArray[i3 + 2] -= (dz / distance) * force * 0.5;
        }

        // 点击脉冲效果 - 粒子向外扩散
        if (clickRef.current.active) {
          const clickX = clickRef.current.x * 25;
          const clickY = clickRef.current.y * 18;
          const cdx = posArray[i3] - clickX;
          const cdy = posArray[i3 + 1] - clickY;
          const cdz = posArray[i3 + 2];
          const cDist = Math.sqrt(cdx * cdx + cdy * cdy + cdz * cdz);
          if (cDist < 15) {
            const pulseForce = (1 - clickRef.current.time / 1.5) * 0.3;
            const pulseInfluence = Math.max(0, 1 - cDist / 15);
            if (cDist > 0.1) {
              posArray[i3] += (cdx / cDist) * pulseForce * pulseInfluence;
              posArray[i3 + 1] += (cdy / cDist) * pulseForce * pulseInfluence;
              posArray[i3 + 2] +=
                (cdz / cDist) * pulseForce * pulseInfluence * 0.5;
            }
          }
        }

        const waveAmp = waveAmplitudes[i];
        const waveFreq = waveFrequencies[i];
        const phaseOffset = wavePhases[i];
        const speed = particleSpeeds[i];

        const wave1 =
          Math.sin(
            originalPositions[i3] * waveFreq + time * 0.5 * speed + phaseOffset,
          ) *
          waveAmp *
          0.6;
        const wave2 =
          Math.cos(
            originalPositions[i3 + 2] * waveFreq * 0.7 +
              time * 0.3 * speed +
              phaseOffset * 0.5,
          ) *
          waveAmp *
          0.4;
        const wave3 =
          Math.sin(
            (originalPositions[i3] + originalPositions[i3 + 2]) * 0.12 +
              time * 0.4 * speed +
              phaseOffset * 0.3,
          ) *
          waveAmp *
          0.3;
        const wave4 =
          Math.cos(
            originalPositions[i3] * 0.08 -
              originalPositions[i3 + 2] * 0.08 +
              time * 0.2 * speed,
          ) *
          waveAmp *
          0.15;

        const targetY =
          originalPositions[i3 + 1] + wave1 + wave2 + wave3 + wave4;
        posArray[i3 + 1] += (targetY - posArray[i3 + 1]) * 0.04;

        posArray[i3] +=
          Math.sin(
            time * 0.05 * speed + originalPositions[i3] * 0.015 + i * 0.0003,
          ) * 0.005;
        posArray[i3 + 2] +=
          Math.cos(
            time * 0.04 * speed + originalPositions[i3 + 2] * 0.02 + i * 0.0003,
          ) * 0.005;

        const returnForce = 0.0004;
        posArray[i3] += (originalPositions[i3] - posArray[i3]) * returnForce;
        posArray[i3 + 2] +=
          (originalPositions[i3 + 2] - posArray[i3 + 2]) * returnForce;

        const distFromCenter = Math.sqrt(
          posArray[i3] ** 2 + posArray[i3 + 2] ** 2,
        );
        if (distFromCenter > 35) {
          posArray[i3] *= 0.995;
          posArray[i3 + 2] *= 0.995;
        }
        if (Math.abs(posArray[i3 + 1]) > 20) {
          posArray[i3 + 1] *= 0.995;
        }
      }

      positionAttr.needsUpdate = true;

      // --- 更新连接线 ---
      const linePosAttr = lineGeometry.attributes.position;
      const lineArray = linePosAttr.array as Float32Array;
      let lineIndex = 0;
      const connectionDistance = 4.5;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        if (i % 3 !== 0) continue;

        for (let j = i + 1; j < PARTICLE_COUNT && j < i + 25; j++) {
          const j3 = j * 3;
          const dx = posArray[i3] - posArray[j3];
          const dy = posArray[i3 + 1] - posArray[j3 + 1];
          const dz = posArray[i3 + 2] - posArray[j3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < connectionDistance && lineIndex < maxLines) {
            const idx = lineIndex * 6;
            lineArray[idx] = posArray[i3];
            lineArray[idx + 1] = posArray[i3 + 1];
            lineArray[idx + 2] = posArray[i3 + 2];
            lineArray[idx + 3] = posArray[j3];
            lineArray[idx + 4] = posArray[j3 + 1];
            lineArray[idx + 5] = posArray[j3 + 2];
            lineIndex++;
          }
        }
      }

      lineGeometry.setDrawRange(0, lineIndex);
      linePosAttr.needsUpdate = true;

      // 更新光晕位置
      const glowPosAttr = glowGeometry.attributes.position;
      const glowArray = glowPosAttr.array as Float32Array;
      for (let i = 0; i < glowCount; i++) {
        const i3 = i * 3;
        const angle = (i / glowCount) * Math.PI * 2 + time * 0.4;
        const radius = 0.5 + Math.sin(time * 0.5 + i * 0.15) * 0.3;
        glowArray[i3] = mouseX3D + Math.cos(angle) * radius;
        glowArray[i3 + 1] = mouseY3D + Math.sin(angle) * radius;
        glowArray[i3 + 2] = Math.sin(time * 0.3 + i) * 0.3;
      }
      glowPosAttr.needsUpdate = true;

      // 更新拖尾
      const trailPosAttr = trailGeometry.attributes.position;
      const trailArray = trailPosAttr.array as Float32Array;
      for (let i = 0; i < trailCount; i++) {
        const i3 = i * 3;
        if (i < mouseHistory.length) {
          const idx = Math.max(0, mouseHistory.length - 1 - i);
          const hist = mouseHistory[idx];
          trailArray[i3] = hist.x * 25;
          trailArray[i3 + 1] = hist.y * 18;
          trailArray[i3 + 2] = (i / trailCount) * 4 - 2;
        }
      }
      trailPosAttr.needsUpdate = true;

      dots.rotation.y += 0.000015;

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    // --- 10. 窗口自适应 ---
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    // --- 11. 清理 ---
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
      renderer.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 -z-10 w-full h-full" />
  );
};

export default InteractiveParticles;
