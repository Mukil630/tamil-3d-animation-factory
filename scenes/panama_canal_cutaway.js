// =============================================================================
// FLAGSHIP MODE 1 SCENE (3D_CUTAWAY — Johnwick + Meyyarivu Style):
// PANAMA CANAL GRAVITY WATER LOCKS — ZERO PUMPS, +26 METER SHIP LIFT!
// 100% Real 30fps Three.js PBR 3D Cutaway Animation + Callout Pins + Step Pills
// =============================================================================

export function createScene({ THREE, Toolkit, scene, camera }) {
  const {
    setupStudioLighting,
    makeProceduralTexture,
    createAnimatedArrowFlow,
    createAnimatedWaterBlock,
    createParticleBurst,
    updateCameraKeyframes,
    lerp,
    easeInOut,
    clamp,
  } = Toolkit;

  setupStudioLighting(scene, 'cutaway_bright');

  const root = new THREE.Group();
  scene.add(root);

  const concreteTex = makeProceduralTexture('concrete', { base: '#9da6b0', repeat: 2 });
  const earthTex = makeProceduralTexture('earth_layers', { repeat: 2 });
  const metalTex = makeProceduralTexture('metal', { repeat: 1 });

  const concreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.08 });
  const darkConcreteMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: '#6b7582', roughness: 0.84 });
  const earthMat = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.92 });
  const steelMat = new THREE.MeshStandardMaterial({ map: metalTex, color: '#334155', roughness: 0.35, metalness: 0.72 });
  const glassFrontMat = new THREE.MeshPhysicalMaterial({
    color: '#dff4ff',
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.72,
    transparent: true,
    opacity: 0.24,
  });

  // Earth Cutaway Base Block (3 stepped elevations: Sea -> Chamber 1 -> Chamber 2 -> Gatun Lake)
  const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.2, 6.2), earthMat);
  baseBlock.position.set(0, 1.1, 0);
  baseBlock.receiveShadow = true;
  root.add(baseBlock);

  // Back Concrete Lock Wall (stepped upward left to right!)
  const wallBack1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 0.7), concreteMat);
  wallBack1.position.set(-4.8, 4.4, -2.0);
  wallBack1.castShadow = true; wallBack1.receiveShadow = true;
  root.add(wallBack1);

  const wallBack2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 6.0, 0.7), concreteMat);
  wallBack2.position.set(0.4, 5.2, -2.0);
  wallBack2.castShadow = true; wallBack2.receiveShadow = true;
  root.add(wallBack2);

  const wallBack3 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 7.4, 0.7), concreteMat);
  wallBack3.position.set(5.4, 5.9, -2.0);
  wallBack3.castShadow = true; wallBack3.receiveShadow = true;
  root.add(wallBack3);

  // Concrete Channel Floor Steps
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 3.6), darkConcreteMat);
  step1.position.set(-4.8, 2.45, 0);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 3.6), darkConcreteMat);
  step2.position.set(0.4, 3.25, 0);
  const step3 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.5, 3.6), darkConcreteMat);
  step3.position.set(5.4, 3.95, 0);
  root.add(step1, step2, step3);

  // Underground Gravity Culvert Pipe (visible right through front cutaway!)
  const culvertPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 13.6, 16),
    new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.42, roughness: 0.15 })
  );
  culvertPipe.rotation.z = Math.PI / 2;
  culvertPipe.position.set(0.3, 1.55, 1.55);
  root.add(culvertPipe);

  // Vertical riser shafts feeding Chambers 1 & 2 from underground gravity culvert
  const riser1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 1.4, 12),
    new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.5 })
  );
  riser1.position.set(-4.6, 2.1, 1.2);
  const riser2 = riser1.clone();
  riser2.position.set(0.4, 2.7, 1.2);
  riser2.scale.y = 1.6;
  const riserLake = riser1.clone();
  riserLake.position.set(5.8, 3.5, 1.2);
  riserLake.scale.y = 3.0;
  root.add(riser1, riser2, riserLake);

  // Mechanical Rotating Culvert Valve Wheel (glows green when open, red when closed!)
  const valveGroup = new THREE.Group();
  valveGroup.position.set(-2.1, 1.55, 2.05);
  const valveRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.075, 10, 20),
    new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.3, metalness: 0.5 })
  );
  const spoke1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.88, 8), valveRing.material);
  const spoke2 = spoke1.clone();
  spoke2.rotation.z = Math.PI / 2;
  valveGroup.add(valveRing, spoke1, spoke2);
  root.add(valveGroup);

  // Transparent Acrylic Front Cutaway Glass Wall (Johnwick style!)
  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(16.2, 6.2, 0.12), glassFrontMat);
  glassFront.position.set(0.1, 5.2, 1.82);
  root.add(glassFront);

  // Glowing Blueprint Cutaway Edge Frame
  const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(16.2, 6.2, 0.14));
  const edgeLines = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: '#38bdf8' }));
  edgeLines.position.copy(glassFront.position);
  root.add(edgeLines);

  // Twin Hinged Steel V-Miter Lock Gates (Gate A between Chamber 1 & 2, Gate B between Chamber 2 & Gatun Lake)
  const makeMiterGate = (xPos, baseY, h) => {
    const g = new THREE.Group();
    g.position.set(xPos, baseY, 0);
    const leftLeafPivot = new THREE.Group();
    leftLeafPivot.position.set(0, 0, -1.65);
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 1.72), steelMat);
    leftLeaf.position.set(0, h / 2, 0.86);
    leftLeaf.castShadow = true;
    leftLeafPivot.add(leftLeaf);

    const rightLeafPivot = new THREE.Group();
    rightLeafPivot.position.set(0, 0, 1.65);
    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 1.72), steelMat);
    rightLeaf.position.set(0, h / 2, -0.86);
    rightLeaf.castShadow = true;
    rightLeafPivot.add(rightLeaf);

    // Yellow industrial safety stripes on top of gate
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
    const stL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 1.68), stripeMat);
    stL.position.set(0, h + 0.04, 0.86);
    leftLeafPivot.add(stL);
    const stR = stL.clone();
    stR.position.z = -0.86;
    rightLeafPivot.add(stR);

    g.add(leftLeafPivot, rightLeafPivot);
    root.add(g);
    return {
      group: g,
      setOpen(openFactor) {
        const ang = lerp(0.18, 1.48, easeInOut(openFactor));
        leftLeafPivot.rotation.y = ang;
        rightLeafPivot.rotation.y = -ang;
      },
    };
  };

  const gateA = makeMiterGate(-2.2, 2.7, 3.9);
  const gateB = makeMiterGate(2.9, 4.2, 4.0);

  // 3 Animated 3D Water Volumes (Chamber 1, Chamber 2, Gatun Lake Reservoir!)
  const water1 = createAnimatedWaterBlock(4.9, 3.6, 3.3, '#0ea5e9');
  water1.mesh.position.x = -4.8;
  root.add(water1.mesh);

  const water2 = createAnimatedWaterBlock(4.9, 3.8, 3.3, '#0284c7');
  water2.mesh.position.x = 0.35;
  root.add(water2.mesh);

  const waterLake = createAnimatedWaterBlock(5.3, 3.2, 3.3, '#0369a1');
  waterLake.mesh.position.x = 5.55;
  root.add(waterLake.mesh);

  // Detailed 3D Mega Container Cargo Ship (100,000-Ton Panamax Ship!)
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.45, metalness: 0.25 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65 });
  const bridgeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 1.45), hullMat);
  hull.position.y = 0.28;
  hull.castShadow = true;
  ship.add(hull);

  // Pointed ship bow
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.05, 4), hullMat);
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.scale.set(0.65, 1.0, 1.05);
  bow.position.set(2.1, 0.30, 0);
  ship.add(bow);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.14, 1.42), deckMat);
  deck.position.y = 0.68;
  ship.add(deck);

  // Colorful stacked shipping containers
  const contCols = ['#2563eb', '#f59e0b', '#10b981', '#e11d48', '#0284c7', '#f97316'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const c = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.34, 0.56),
        new THREE.MeshStandardMaterial({ color: contCols[(row * 3 + col) % contCols.length], roughness: 0.4 })
      );
      c.position.set(-0.3 + col * 0.74, 0.92 + row * 0.36, (col % 2 === 0 ? -0.28 : 0.28));
      c.castShadow = true;
      ship.add(c);
      const c2 = c.clone();
      c2.position.z = -c.position.z;
      ship.add(c2);
    }
  }

  // White Ship Control Bridge Tower at stern
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 1.15), bridgeMat);
  bridge.position.set(-1.25, 1.38, 0);
  bridge.castShadow = true;
  ship.add(bridge);
  const windowBand = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.22, 1.05), new THREE.MeshBasicMaterial({ color: '#0ea5e9' }));
  windowBand.position.set(-1.25, 1.75, 0);
  ship.add(windowBand);
  root.add(ship);

  // Animated 3D Gravity Water-Flow Arrows (Gatun Lake -> Underground Culvert -> Up into Chambers!)
  const gravityFlow1 = createAnimatedArrowFlow(
    [[5.8, 6.2, 1.15], [5.8, 1.55, 1.55], [0.4, 1.55, 1.55], [-4.6, 1.55, 1.55], [-4.6, 4.4, 1.15]],
    { color: '#22d3ee', count: 10, speed: 0.38, scale: 0.85 }
  );
  root.add(gravityFlow1.group);

  const gravityFlow2 = createAnimatedArrowFlow(
    [[5.8, 6.2, 1.15], [5.8, 1.55, 1.55], [0.4, 1.55, 1.55], [0.4, 6.2, 1.15]],
    { color: '#34d399', count: 8, speed: 0.42, scale: 0.85 }
  );
  root.add(gravityFlow2.group);

  // Water Inflow Splash Particles
  const splash1 = createParticleBurst(110, '#7dd3fc', 0.16);
  const splash2 = createParticleBurst(110, '#6ee7b7', 0.16);
  root.add(splash1.points, splash2.points);

  // Glowing Height Elevation Ruler Bar (+26m)
  const rulerMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
  const rulerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 8), rulerMat);
  rulerPole.position.set(7.9, 5.1, -1.2);
  root.add(rulerPole);

  let activeStep = 0;
  let shipWorldPos = new THREE.Vector3(-4.8, 4.0, 0);

  return {
    update({ t, duration }) {
      const p = clamp(t / Math.max(1, duration), 0, 1);

      // Smooth 7-Act 3D Choreography synced across the Short:
      // 0.00-0.18: Establishing wide orbit, ship enters Chamber 1 low water (Sea Level)
      // 0.18-0.42: Culvert valve opens -> Gravity water floods Chamber 1 -> Ship rises +12m!
      // 0.42-0.56: Gate A swings open -> Ship sails into Chamber 2!
      // 0.56-0.78: Gate A closes -> Gravity floods Chamber 2 -> Ship rises to +26m Gatun Lake level!
      // 0.78-1.00: Gate B swings open -> Ship glides victoriously onto high mountain Gatun Lake!

      const flood1 = easeInOut(clamp((p - 0.16) / 0.24, 0, 1));
      const gateAOpen = p > 0.40 && p < 0.58 ? easeInOut(Math.min((p - 0.40) / 0.05, (0.58 - p) / 0.05)) : 0;
      const move1To2 = easeInOut(clamp((p - 0.44) / 0.12, 0, 1));
      const flood2 = easeInOut(clamp((p - 0.58) / 0.20, 0, 1));
      const gateBOpen = p > 0.78 ? easeInOut(clamp((p - 0.78) / 0.06, 0, 1)) : 0;
      const move2ToLake = easeInOut(clamp((p - 0.81) / 0.17, 0, 1));

      // Step Pills progression (Johnwick style: 1 FLOOD | 2 LIFT | 3 SAIL)
      if (p < 0.35) activeStep = 0;
      else if (p < 0.76) activeStep = 1;
      else activeStep = 2;

      // Water heights
      const h1 = lerp(1.3, 3.25, flood1);
      const h2 = lerp(1.7, 3.35, flood2);
      water1.setLevel(2.7, h1, t);
      water2.setLevel(4.3, h2, t);
      waterLake.setLevel(5.7, 2.05, t);

      // Miter gates
      gateA.setOpen(gateAOpen);
      gateB.setOpen(gateBOpen);

      // Valve wheel spins when flooding!
      const isFlooding1 = p > 0.16 && p < 0.40;
      const isFlooding2 = p > 0.58 && p < 0.78;
      if (isFlooding1 || isFlooding2) {
        valveGroup.rotation.z = -t * 5.0;
        valveRing.material.color.set('#22c55e');
      } else {
        valveRing.material.color.set('#ef4444');
      }

      // Ship position + realistic water bobbing & gentle roll!
      let sx = -4.8;
      let sy = 2.7 + h1 - 0.18;
      if (move1To2 > 0) {
        sx = lerp(-4.8, 0.35, move1To2);
        sy = lerp(2.7 + h1 - 0.18, 4.3 + h2 - 0.18, move1To2);
      }
      if (move2ToLake > 0) {
        sx = lerp(0.35, 5.4, move2ToLake);
        sy = lerp(4.3 + h2 - 0.18, 5.7 + 2.05 - 0.18, move2ToLake);
      }
      ship.position.set(sx, sy + Math.sin(t * 3.1) * 0.05, 0);
      ship.rotation.z = Math.sin(t * 2.4) * 0.025;
      ship.rotation.x = Math.cos(t * 2.0) * 0.02;
      shipWorldPos.copy(ship.position).add(new THREE.Vector3(0, 1.5, 0));

      // Gravity flow arrows & splashes
      gravityFlow1.update(t, isFlooding1);
      gravityFlow2.update(t, isFlooding2);
      splash1.update(t, [-4.6, 2.7 + h1 - 0.15, 0.8], [0, 1.2, 0], 1.1, 1.6, isFlooding1);
      splash2.update(t, [0.4, 4.3 + h2 - 0.15, 0.8], [0, 1.2, 0], 1.1, 1.6, isFlooding2);

      // Smooth Cinematic 3D Isometric Orbiting Camera Keyframes (full diorama view — zero edge clipping!)
      updateCameraKeyframes(camera, p, [
        { t: 0.00, pos: [-11.5, 11.8, 22.5], look: [-0.8, 4.4, 0] },
        { t: 0.18, pos: [-6.8, 9.2, 18.8], look: [-2.6, 3.8, 0.4] },
        { t: 0.38, pos: [-2.8, 9.6, 19.8], look: [-1.4, 4.4, 0] },
        { t: 0.56, pos: [1.8, 10.4, 19.6], look: [0.4, 5.0, 0] },
        { t: 0.78, pos: [6.2, 11.2, 20.5], look: [2.2, 5.6, 0] },
        { t: 1.00, pos: [11.5, 13.0, 22.5], look: [1.5, 5.4, 0] },
      ]);
    },

    drawHud({ t, duration, camera, hud }) {
      const p = clamp(t / Math.max(1, duration), 0, 1);
      hud.drawStepPills(['FLOOD', 'LIFT +26M', 'SAIL'], activeStep);

      if (p < 0.22) {
        hud.drawCallout3D(camera, shipWorldPos, '100,000-TON SHIP', { color: '#ef4444', offsetX: 160, offsetY: -120 });
      } else if (p < 0.42) {
        hud.drawCallout3D(camera, new THREE.Vector3(-2.1, 1.55, 2.05), 'GRAVITY VALVE (ZERO PUMPS!)', { color: '#22c55e', offsetX: 170, offsetY: 110 });
        hud.drawCallout3D(camera, new THREE.Vector3(-4.6, 4.2, 1.2), 'CHAMBER 1 FLOODING', { color: '#0ea5e9', offsetX: -140, offsetY: -130 });
      } else if (p < 0.58) {
        hud.drawCallout3D(camera, new THREE.Vector3(-2.2, 6.5, 0), 'STEEL MITER GATE', { color: '#f59e0b', offsetX: -150, offsetY: -120 });
      } else if (p < 0.80) {
        hud.drawCallout3D(camera, new THREE.Vector3(5.6, 7.4, 0), 'GATUN LAKE RESERVOIR', { color: '#0284c7', offsetX: -170, offsetY: -130 });
        hud.drawCallout3D(camera, shipWorldPos, 'RISING TO +26 METERS!', { color: '#10b981', offsetX: -140, offsetY: -150 });
      } else {
        hud.drawCallout3D(camera, shipWorldPos, 'ZERO ELECTRICITY LIFT!', { color: '#10b981', offsetX: -160, offsetY: -140 });
      }
    },
  };
}
