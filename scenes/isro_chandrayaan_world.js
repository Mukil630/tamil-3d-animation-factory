// =============================================================================
// FLAGSHIP MODE 2 SCENE (3D_STORY_WORLD — ITHUEPDII Style):
// ISRO CHANDRAYAAN-3 GRAVITY SLINGSHOT — 3D CHARACTERS + ROCKET + ORBITAL 3D!
// Real 30fps 3D Cartoon World with blinking, audio lip-synced characters,
// swaying palm trees, rocket launch particle fire, Earth-Moon slingshot & lander!
// =============================================================================

export function createScene({ THREE, Toolkit, scene, camera }) {
  const {
    setupStudioLighting,
    makeProceduralTexture,
    createToonCharacter,
    createPalmTree,
    createCloudCluster,
    createAnimatedArrowFlow,
    createParticleBurst,
    updateCameraKeyframes,
    lerp,
    easeInOut,
    clamp,
  } = Toolkit;

  // Dual-world setup: Act 1-2 Bright Sriharikota Launchpad -> Act 3-4 Deep Space Orbit!
  const lights = setupStudioLighting(scene, 'cartoon_day');

  // === WORLD A: SRIHARIKOTA 3D CARTOON LAUNCHPAD (ITHUEPDII Style!) ===
  const earthWorld = new THREE.Group();
  scene.add(earthWorld);

  const grassGround = new THREE.Mesh(
    new THREE.CylinderGeometry(24, 24, 1.0, 32),
    new THREE.MeshToonMaterial({ map: makeProceduralTexture('grass', { repeat: 6 }) })
  );
  grassGround.position.y = -0.5;
  grassGround.receiveShadow = true;
  earthWorld.add(grassGround);

  // Concrete Launch Pad Platform
  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.8, 0.6, 20),
    new THREE.MeshStandardMaterial({ map: makeProceduralTexture('concrete', { repeat: 2 }), roughness: 0.8 })
  );
  pad.position.set(1.6, 0.3, -2.2);
  pad.receiveShadow = true;
  earthWorld.add(pad);

  // Red Steel Launch Umbilical Tower
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 6.2, 0.9),
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.5, metalness: 0.4 })
  );
  tower.position.set(3.4, 3.3, -2.4);
  tower.castShadow = true;
  earthWorld.add(tower);

  // Swaying 3D Palm Trees (Sriharikota Coastline!)
  const palms = [];
  const palmCoords = [[-5.2, 0, -4.5, 1.1], [-6.8, 0, -1.8, 0.95], [6.2, 0, -5.2, 1.15], [7.5, 0, -2.0, 0.9]];
  palmCoords.forEach(([x, y, z, s], i) => {
    const pt = createPalmTree(s);
    pt.group.position.set(x, y, z);
    earthWorld.add(pt.group);
    palms.push({ pt, phase: i * 1.4 });
  });

  // Drifting Puffy 3D Clouds
  const clouds = [];
  [[-4.5, 8.2, -9], [2.5, 9.2, -11], [6.8, 7.6, -8]].forEach(([x, y, z], i) => {
    const cl = createCloudCluster(1.25);
    cl.position.set(x, y, z);
    earthWorld.add(cl);
    clouds.push({ cl, baseX: x, speed: 0.35 + i * 0.12 });
  });

  // 2 Expressive 3D Animated Cartoon Characters (ISRO Lead Scientist + Curious Buddy!)
  const scientist = createToonCharacter({ tunicColor: '#f8fafc', accentColor: '#2563eb', glasses: true, blinkOffset: 0.4 });
  scientist.root.position.set(-1.35, 0, 1.3);
  scientist.root.rotation.y = 0.25;
  earthWorld.add(scientist.root);

  const buddy = createToonCharacter({ tunicColor: '#ea580c', accentColor: '#facc15', blinkOffset: 1.7 });
  buddy.root.position.set(-3.0, 0, 1.7);
  buddy.root.rotation.y = 0.48;
  earthWorld.add(buddy.root);

  // 3D LVM3 Chandrayaan Rocket!
  const rocket = new THREE.Group();
  rocket.position.set(1.6, 0.65, -2.2);
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.48, 3.6, 18),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3, metalness: 0.2 })
  );
  core.position.y = 2.0;
  core.castShadow = true;
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 1.25, 18),
    new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35 })
  );
  nose.position.y = 4.4;
  // Twin solid strap-on boosters
  const bMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35 });
  const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.6, 12), bMat);
  bL.position.set(-0.68, 1.4, 0);
  const bR = bL.clone();
  bR.position.x = 0.68;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.35, 18), new THREE.MeshBasicMaterial({ color: '#16a34a' }));
  band.position.y = 2.8;
  rocket.add(core, nose, bL, bR, band);
  earthWorld.add(rocket);

  // Fiery Rocket Launch Exhaust Particles
  const fireBurst = createParticleBurst(220, '#ff7b00', 0.34);
  const smokeBurst = createParticleBurst(180, '#f1f5f9', 0.42);
  earthWorld.add(fireBurst.points, smokeBurst.points);

  // === WORLD B: 3D SPACE GRAVITY SLINGSHOT + LUNAR LANDING ===
  const spaceWorld = new THREE.Group();
  spaceWorld.visible = false;
  scene.add(spaceWorld);

  // Starfield inside spaceWorld
  const starGeo = new THREE.BufferGeometry();
  const sPos = [];
  let sd = 5151;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  for (let i = 0; i < 800; i++) {
    sPos.push((rnd() - 0.5) * 65, (rnd() - 0.5) * 65, -18 - rnd() * 35);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
  spaceWorld.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#e0f2fe', size: 0.22 })));

  // 3D Earth Sphere with Glowing Atmosphere
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 28, 24),
    new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.55, metalness: 0.1 })
  );
  earthMesh.position.set(-2.4, -2.0, 0);
  // Stylized green continents on Earth
  const cont1 = new THREE.Mesh(new THREE.SphereGeometry(2.14, 16, 14, 0.4, 1.2, 0.9, 1.1), new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.7 }));
  earthMesh.add(cont1);
  spaceWorld.add(earthMesh);

  // 3D Moon Sphere
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 24, 20),
    new THREE.MeshStandardMaterial({ map: makeProceduralTexture('concrete', { base: '#cbd5e1', repeat: 2 }), roughness: 0.92 })
  );
  moonMesh.position.set(2.5, 4.4, -0.8);
  spaceWorld.add(moonMesh);

  // Glowing Slingshot Elliptical Orbits around Earth -> Transfer Arc to Moon!
  const slingshotPts = [];
  for (let i = 0; i <= 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    slingshotPts.push([-2.4 + Math.cos(ang) * 3.1, -2.0 + Math.sin(ang) * 2.5, Math.sin(ang) * 0.7]);
  }
  const orbitFlow = createAnimatedArrowFlow(slingshotPts, { color: '#38bdf8', count: 8, speed: 0.35, scale: 0.7 });
  spaceWorld.add(orbitFlow.group);

  const transferFlow = createAnimatedArrowFlow(
    [[-0.2, -0.4, 0.4], [0.8, 1.5, 0.2], [1.8, 3.1, -0.3], [2.5, 4.4, -0.8]],
    { color: '#facc15', count: 6, speed: 0.45, scale: 0.75 }
  );
  spaceWorld.add(transferFlow.group);

  // 3D Gold-Foil Vikram Lander Probe!
  const probe = new THREE.Group();
  const probeBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.65, 0.75),
    new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.8, roughness: 0.25 })
  );
  const solarL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.6 }));
  solarL.position.x = -0.82;
  const solarR = solarL.clone();
  solarR.position.x = 0.82;
  probe.add(probeBody, solarL, solarR);
  spaceWorld.add(probe);

  const skyDay = new THREE.Color('#6ec6ff');
  const skySpace = new THREE.Color('#060b18');

  return {
    update({ t, duration, amp }) {
      const p = clamp(t / Math.max(1, duration), 0, 1);

      if (p < 0.45) {
        // === ACT 1 & 2: SRIHARIKOTA CARTOON WORLD + LAUNCH ===
        earthWorld.visible = true;
        spaceWorld.visible = false;
        scene.background.copy(skyDay);
        scene.fog.color.copy(skyDay);

        palms.forEach(({ pt, phase }) => pt.update(t, phase));
        clouds.forEach(({ cl, baseX, speed }) => {
          cl.position.x = ((baseX + t * speed + 10) % 20) - 10;
        });

        const launching = p > 0.28;
        scientist.update(t, { amp, emotion: launching ? 'happy' : 'determined', pointRight: !launching, waveArm: launching });
        buddy.update(t, { amp: amp * 0.4, emotion: launching ? 'shocked' : 'neutral' });

        if (launching) {
          const lp = easeInOut((p - 0.28) / 0.17);
          rocket.position.y = 0.65 + lp * 16.0;
          rocket.position.x = 1.6 + Math.sin(t * 28) * 0.06 * (1 - lp);
          fireBurst.update(t, [rocket.position.x, rocket.position.y, -2.2], [0, -2.2, 0], 0.9, 2.8, true);
          smokeBurst.update(t, [1.6, 0.6, -2.2], [0, 0.6, 0], 2.4, 1.4, true);
        } else {
          rocket.position.set(1.6, 0.65, -2.2);
          fireBurst.update(t, [0, 0, 0], [0, -1, 0], 0.5, 1, false);
          smokeBurst.update(t, [0, 0, 0], [0, 1, 0], 0.5, 1, false);
        }

        updateCameraKeyframes(camera, p, [
          { t: 0.00, pos: [-2.6, 3.1, 10.6], look: [-0.2, 2.2, -0.8] },
          { t: 0.16, pos: [-1.8, 2.6, 8.4], look: [-0.6, 2.0, 0.0] },
          { t: 0.28, pos: [0.2, 3.6, 11.2], look: [1.0, 3.0, -1.8] },
          { t: 0.45, pos: [0.8, 7.8, 12.8], look: [1.5, 10.0, -2.2] },
        ]);
      } else {
        // === ACT 3 & 4: DEEP SPACE SLINGSHOT & MOON LANDING ===
        earthWorld.visible = false;
        spaceWorld.visible = true;
        scene.background.copy(skySpace);
        scene.fog.color.copy(skySpace);

        earthMesh.rotation.y = t * 0.35;
        moonMesh.rotation.y = t * 0.2;
        orbitFlow.update(t, true);
        const sp = (p - 0.45) / 0.55;
        transferFlow.update(t, sp > 0.35);

        if (sp < 0.45) {
          // Orbiting Earth building slingshot speed!
          const ang = sp * Math.PI * 5.2;
          probe.position.set(-2.4 + Math.cos(ang) * 3.1, -2.0 + Math.sin(ang) * 2.5, Math.sin(ang) * 0.7);
          probe.rotation.y = t * 1.5;
        } else {
          // Slingshot transfer & soft Lunar South Pole landing!
          const tp = easeInOut((sp - 0.45) / 0.55);
          probe.position.set(lerp(-0.2, 2.5, tp), lerp(-0.4, 5.85, tp), lerp(0.4, -0.8, tp));
          probe.rotation.y = t * 0.8;
        }

        updateCameraKeyframes(camera, sp, [
          { t: 0.00, pos: [-1.2, 0.5, 12.8], look: [-1.5, -1.0, 0] },
          { t: 0.45, pos: [0.2, 1.8, 13.5], look: [0.3, 1.2, -0.3] },
          { t: 1.00, pos: [2.2, 5.6, 5.5], look: [2.5, 5.2, -0.8] },
        ]);
      }
    },

    drawHud({ t, duration, camera, hud }) {
      const p = clamp(t / Math.max(1, duration), 0, 1);
      const stepIdx = p < 0.32 ? 0 : (p < 0.74 ? 1 : 2);
      hud.drawStepPills(['LAUNCH', 'SLINGSHOT', 'MOON LAND'], stepIdx);

      if (p < 0.28) {
        hud.drawCallout3D(camera, new THREE.Vector3(1.6, 3.6, -2.2), 'ISRO LVM3 ROCKET', { color: '#f97316', offsetX: -140, offsetY: -120 });
      } else if (p > 0.46 && p < 0.75) {
        hud.drawCallout3D(camera, new THREE.Vector3(-2.4, -2.0, 0), 'EARTH GRAVITY BOOST!', { color: '#38bdf8', offsetX: 170, offsetY: 110 });
      } else if (p >= 0.75) {
        hud.drawCallout3D(camera, new THREE.Vector3(2.5, 5.8, -0.8), 'LUNAR SOUTH POLE TOUCHDOWN!', { color: '#facc15', offsetX: -150, offsetY: -120 });
      }
    },
  };
}
