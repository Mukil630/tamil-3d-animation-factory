// =============================================================================
// TAMIL REAL 3D ANIMATION STUDIO — SHARED THREE.JS WEBGL2 TOOLKIT (V1.0)
// Supports BOTH Viral Modes:
//   Mode 1: 3D_CUTAWAY (Johnwick + Meyyarivu style mechanical/engineering 3D)
//   Mode 2: 3D_STORY_WORLD (ITHUEPDII style 3D animated world + lip-sync chars)
// 100% Procedural PBR textures, real 3D shadows, animated arrows, water,
// particles, 3D-projected callout pins, step pills, and smooth 3D cameras!
// =============================================================================

import * as THREE from '../node_modules/three/build/three.module.js';

export { THREE };

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function easeInOut(t) {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOutBack(t) {
  t = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// -----------------------------------------------------------------------------
// PROCEDURAL PBR CANVAS TEXTURES (ZERO EXTERNAL ASSETS, 100% DETERMINISTIC)
// -----------------------------------------------------------------------------
export function makeProceduralTexture(kind = 'concrete', opts = {}) {
  const c = document.createElement('canvas');
  c.width = opts.size || 256;
  c.height = opts.size || 256;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;

  // Deterministic pseudo-random
  let seed = opts.seed || 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (kind === 'concrete') {
    ctx.fillStyle = opts.base || '#9aa3ab';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const shade = Math.floor(125 + rnd() * 55);
      ctx.fillStyle = `rgba(${shade},${shade},${shade + 4},0.22)`;
      ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4);
    }
    ctx.strokeStyle = 'rgba(40,48,56,0.22)';
    ctx.lineWidth = 2;
    for (let y = 32; y < h; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  } else if (kind === 'stone') {
    ctx.fillStyle = opts.base || '#b59c7c';
    ctx.fillRect(0, 0, w, h);
    const rows = 6, cols = 4;
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const lum = Math.floor(155 + rnd() * 42);
        ctx.fillStyle = `rgb(${lum + 14},${lum - 4},${lum - 28})`;
        ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  } else if (kind === 'cracked_mud') {
    ctx.fillStyle = opts.base || '#c89b62';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5c3c1e';
    ctx.lineWidth = 3;
    const pts = [];
    for (let i = 0; i < 22; i++) pts.push([rnd() * w, rnd() * h]);
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
        if (dx * dx + dy * dy < 5200) {
          ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
        }
      }
    }
  } else if (kind === 'grass') {
    ctx.fillStyle = opts.base || '#56a64b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(130,210,85,0.35)' : 'rgba(38,96,35,0.35)';
      ctx.fillRect(rnd() * w, rnd() * h, 2, 5 + rnd() * 6);
    }
  } else if (kind === 'metal') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#cfd8e3');
    g.addColorStop(0.5, '#8a99ad');
    g.addColorStop(1, '#dce5ef');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  } else if (kind === 'grid') {
    ctx.fillStyle = opts.base || '#e8eef5';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = opts.line || 'rgba(40,80,130,0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= w; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  } else if (kind === 'earth_layers') {
    const bands = ['#6d4c32', '#5b3d26', '#7d5b3e', '#4c3422', '#64452b', '#3f2a1b'];
    const bh = h / bands.length;
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bh, w, bh + 1);
    });
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,220,175,0.15)' : 'rgba(20,10,5,0.22)';
      ctx.fillRect(rnd() * w, rnd() * h, 3, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat, opts.repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// -----------------------------------------------------------------------------
// STUDIO LIGHTING & ENVIRONMENT PRESETS
// -----------------------------------------------------------------------------
export function setupStudioLighting(scene, preset = 'cutaway_bright') {
  if (preset === 'cutaway_bright') {
    scene.background = new THREE.Color('#dfe8f2');
    scene.fog = new THREE.Fog('#dfe8f2', 32, 85);

    const hemi = new THREE.HemisphereLight('#ffffff', '#8fa4bc', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff8eb', 1.85);
    key.position.set(12, 22, 14);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 60;
    const d = 16;
    key.shadow.camera.left = -d; key.shadow.camera.right = d;
    key.shadow.camera.top = d; key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#7cc6ff', 0.85);
    rim.position.set(-14, 10, -12);
    scene.add(rim);

    // Subtle clean engineering studio floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({
        map: makeProceduralTexture('grid', { base: '#e6edf5', line: 'rgba(60,95,140,0.10)', repeat: 18 }),
        roughness: 0.88,
        metalness: 0.05,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);
    return { key, hemi, rim, floor };
  }

  if (preset === 'cartoon_day') {
    scene.background = new THREE.Color('#6ec6ff');
    scene.fog = new THREE.Fog('#9ad8ff', 28, 95);

    const hemi = new THREE.HemisphereLight('#d9f2ff', '#4b7b3e', 1.25);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff6d6', 2.0);
    sun.position.set(14, 24, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 18;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    return { sun, hemi };
  }

  if (preset === 'space_deep') {
    scene.background = new THREE.Color('#060b18');
    scene.fog = new THREE.Fog('#060b18', 40, 120);

    const hemi = new THREE.HemisphereLight('#6ab0ff', '#101b36', 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff2d4', 2.4);
    sun.position.set(20, 16, 18);
    scene.add(sun);

    const rim = new THREE.DirectionalLight('#38bdf8', 1.1);
    rim.position.set(-16, -8, -14);
    scene.add(rim);

    // 3D Starfield
    const starGeo = new THREE.BufferGeometry();
    const pos = [];
    let s = 9182;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 900; i++) {
      const r = 35 + rnd() * 55;
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      pos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#e6f3ff', size: 0.24 }));
    scene.add(stars);
    return { sun, hemi, rim, stars };
  }

  // outdoor_epic (Meyyarivu warm daylight)
  scene.background = new THREE.Color('#a8d0f0');
  scene.fog = new THREE.Fog('#c7dff2', 30, 95);
  const hemi = new THREE.HemisphereLight('#eef7ff', '#7d6852', 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d2', 2.1);
  sun.position.set(16, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);
  return { sun, hemi };
}

// -----------------------------------------------------------------------------
// MODE 1 BUILDING BLOCKS: ANIMATED 3D ARROWS, WATER, PARTICLES
// -----------------------------------------------------------------------------
export function createAnimatedArrowFlow(points3D, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(points3D.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const color = opts.color || '#38f5ff';
  const count = opts.count || 7;
  const speed = opts.speed || 0.45;
  const scale = opts.scale || 1.0;

  const group = new THREE.Group();

  // Glowing guide tube
  if (opts.showTube !== false) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.055 * scale, 8, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45 })
    );
    group.add(tube);
  }

  const arrowMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  const arrows = [];
  for (let i = 0; i < count; i++) {
    const ag = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16 * scale, 0.42 * scale, 10), arrowMat);
    cone.rotation.x = Math.PI / 2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.06 * scale, 0.34 * scale, 8), arrowMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = -0.32 * scale;
    ag.add(cone, shaft);
    group.add(ag);
    arrows.push(ag);
  }

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  return {
    group,
    update(t, visible = true) {
      group.visible = visible;
      if (!visible) return;
      for (let i = 0; i < count; i++) {
        const u = ((i / count) + t * speed) % 1.0;
        curve.getPointAt(u, tmpPos);
        curve.getTangentAt(u, tmpTan);
        arrows[i].position.copy(tmpPos);
        arrows[i].lookAt(tmpPos.clone().add(tmpTan));
      }
    },
  };
}

export function createAnimatedWaterBlock(w, h, d, color = '#1ca3ec') {
  const geo = new THREE.BoxGeometry(w, h, d, 16, 2, 16);
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.35,
    transparent: true,
    opacity: 0.76,
    clearcoat: 0.8,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const basePos = Float32Array.from(geo.attributes.position.array);
  const topY = h / 2 - 0.01;

  return {
    mesh,
    setLevel(levelY, heightVal, t) {
      mesh.scale.y = Math.max(0.02, heightVal / h);
      mesh.position.y = levelY + heightVal / 2;
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const by = basePos[i * 3 + 1];
        if (by >= topY) {
          const bx = basePos[i * 3];
          const bz = basePos[i * 3 + 2];
          const wave = Math.sin(bx * 2.2 + t * 4.5) * 0.05 + Math.cos(bz * 2.5 - t * 3.8) * 0.04;
          pos.setY(i, by + wave);
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

export function createParticleBurst(count = 140, color = '#9be7ff', size = 0.14) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const seeds = [];
  let s = 4421;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < count; i++) {
    seeds.push({
      phase: rnd(),
      vx: (rnd() - 0.5) * 2.0,
      vy: 0.5 + rnd() * 2.0,
      vz: (rnd() - 0.5) * 2.0,
    });
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.85 });
  const points = new THREE.Points(geo, mat);
  return {
    points,
    update(t, origin, dir = [0, 1, 0], spread = 1.0, speed = 1.2, visible = true) {
      points.visible = visible;
      if (!visible) return;
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const sd = seeds[i];
        const age = (t * speed + sd.phase) % 1.0;
        arr[i * 3] = origin[0] + (dir[0] * age * 2.5 + sd.vx * age * spread);
        arr[i * 3 + 1] = origin[1] + (dir[1] * age * 2.5 + sd.vy * age * spread * 0.5 - age * age * 0.8);
        arr[i * 3 + 2] = origin[2] + (dir[2] * age * 2.5 + sd.vz * age * spread);
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// -----------------------------------------------------------------------------
// MODE 2 BUILDING BLOCKS: ITHUEPDII-STYLE 3D RIGGED CARTOON CHARACTERS & PROPS
// -----------------------------------------------------------------------------
export function createToonCharacter(opts = {}) {
  const root = new THREE.Group();
  const tunicColor = opts.tunicColor || '#2e8b57';
  const accentColor = opts.accentColor || '#f5c542';
  const skinColor = '#ffffff';

  const outlineMat = new THREE.MeshBasicMaterial({ color: '#11161e', side: THREE.BackSide });
  const addOutlined = (parent, geo, mat, scaleOut = 1.08) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    const o = new THREE.Mesh(geo, outlineMat);
    o.scale.setScalar(scaleOut);
    m.add(o);
    parent.add(m);
    return m;
  };

  // Torso (stylized capsule / dhoti-tunic cylinder)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.85;
  root.add(bodyGroup);

  const tunic = addOutlined(
    bodyGroup,
    new THREE.CylinderGeometry(0.28, 0.42, 0.92, 16),
    new THREE.MeshToonMaterial({ color: tunicColor }),
    1.07
  );
  tunic.position.y = 0.1;

  // Sash / Jacket Accent
  const sash = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.045, 8, 18),
    new THREE.MeshToonMaterial({ color: accentColor })
  );
  sash.rotation.x = Math.PI / 2.6;
  sash.position.y = 0.22;
  bodyGroup.add(sash);

  // Head Group (expressive round cartoon head with blinking & lip-sync!)
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.92;
  bodyGroup.add(headGroup);

  addOutlined(
    headGroup,
    new THREE.SphereGeometry(0.46, 20, 18),
    new THREE.MeshToonMaterial({ color: skinColor }),
    1.06
  );

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#11161e' });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat);
  leftEye.position.set(-0.15, 0.06, 0.42);
  rightEye.position.set(0.15, 0.06, 0.42);
  headGroup.add(leftEye, rightEye);

  // Eyebrows
  const browGeo = new THREE.BoxGeometry(0.14, 0.032, 0.03);
  const leftBrow = new THREE.Mesh(browGeo, eyeMat);
  const rightBrow = new THREE.Mesh(browGeo, eyeMat);
  leftBrow.position.set(-0.15, 0.16, 0.43);
  rightBrow.position.set(0.15, 0.16, 0.43);
  headGroup.add(leftBrow, rightBrow);

  // Lip-synced 3D Mouth!
  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#1a1a24' })
  );
  mouth.scale.set(1.25, 0.25, 0.5);
  mouth.position.set(0, -0.14, 0.42);
  headGroup.add(mouth);

  // Optional accessories: crown, glasses, hair, hat
  if (opts.crown) {
    const crown = new THREE.Group();
    crown.position.y = 0.45;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.26, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: '#f7c948', metalness: 0.6, roughness: 0.25 })
    );
    crown.add(band);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.18, 6),
        new THREE.MeshStandardMaterial({ color: '#ffd859', metalness: 0.7, roughness: 0.2 })
      );
      spike.position.set(Math.cos(ang) * 0.23, 0.14, Math.sin(ang) * 0.23);
      crown.add(spike);
    }
    headGroup.add(crown);
  }
  if (opts.glasses) {
    const gMat = new THREE.MeshBasicMaterial({ color: '#1b263b' });
    const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.018, 8, 16), gMat);
    const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.018, 8, 16), gMat);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.02, 0.02), gMat);
    lRing.position.set(-0.15, 0.06, 0.45);
    rRing.position.set(0.15, 0.06, 0.45);
    bridge.position.set(0, 0.06, 0.45);
    headGroup.add(lRing, rRing, bridge);
  }
  if (opts.hair !== false && !opts.crown) {
    const hairMat = new THREE.MeshToonMaterial({ color: '#1a1f29' });
    for (let i = 0; i < 7; i++) {
      const ang = -1.2 + (i / 6) * 2.4;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), hairMat);
      curl.position.set(Math.sin(ang) * 0.38, 0.32 + Math.cos(ang) * 0.12, -0.05);
      headGroup.add(curl);
    }
  }

  // Arms & Legs (stick limbs with crisp joints)
  const limbMat = new THREE.MeshBasicMaterial({ color: '#181d26' });
  const makeLimb = (len) => {
    const piv = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, len, 8), limbMat);
    cyl.position.y = -len / 2;
    piv.add(cyl);
    return piv;
  };
  const leftArm = makeLimb(0.56);
  leftArm.position.set(-0.34, 0.45, 0);
  const rightArm = makeLimb(0.56);
  rightArm.position.set(0.34, 0.45, 0);
  bodyGroup.add(leftArm, rightArm);

  const leftLeg = makeLimb(0.52);
  leftLeg.position.set(-0.15, -0.35, 0);
  const rightLeg = makeLimb(0.52);
  rightLeg.position.set(0.15, -0.35, 0);
  bodyGroup.add(leftLeg, rightLeg);

  return {
    root,
    headGroup,
    bodyGroup,
    update(t, state = {}) {
      const amp = clamp(state.amp || 0, 0, 1);
      const emo = state.emotion || 'neutral';
      const walk = state.walkSpeed || 0;
      const wave = state.waveArm || false;
      const point = state.pointRight || false;

      // Subtle breathing & talking head bob
      bodyGroup.position.y = 0.85 + Math.abs(Math.sin(t * (walk > 0 ? 7.0 : 2.2))) * (walk > 0 ? 0.08 : 0.025);
      headGroup.rotation.z = Math.sin(t * 2.6) * 0.05 + amp * Math.sin(t * 14) * 0.04;
      headGroup.rotation.x = amp * 0.08 * Math.sin(t * 11);

      // Blink every ~3.4s
      const blinkPhase = (t + (opts.blinkOffset || 0)) % 3.4;
      const blinkScale = (blinkPhase > 3.26 && blinkPhase < 3.38) ? 0.12 : 1.0;
      leftEye.scale.y = blinkScale;
      rightEye.scale.y = blinkScale;

      // Audio-amplitude real mouth lip-sync!
      if (emo === 'shocked') {
        mouth.scale.set(1.0, 0.95 + amp * 0.5, 0.5);
        leftBrow.position.y = 0.22; rightBrow.position.y = 0.22;
        leftBrow.rotation.z = 0.18; rightBrow.rotation.z = -0.18;
      } else if (emo === 'determined' || emo === 'angry') {
        mouth.scale.set(1.2, 0.25 + amp * 1.0, 0.5);
        leftBrow.rotation.z = -0.35; rightBrow.rotation.z = 0.35;
        leftBrow.position.y = 0.16; rightBrow.position.y = 0.16;
      } else if (emo === 'happy') {
        mouth.scale.set(1.45, 0.45 + amp * 0.95, 0.5);
        leftBrow.rotation.z = 0.12; rightBrow.rotation.z = -0.12;
        leftBrow.position.y = 0.19; rightBrow.position.y = 0.19;
      } else {
        mouth.scale.set(1.25, 0.22 + amp * 1.15, 0.5);
        leftBrow.rotation.z = 0; rightBrow.rotation.z = 0;
        leftBrow.position.y = 0.17; rightBrow.position.y = 0.17;
      }

      // Arms & legs animation
      if (walk > 0) {
        const sw = Math.sin(t * 7.0) * 0.65;
        leftLeg.rotation.x = sw; rightLeg.rotation.x = -sw;
        leftArm.rotation.x = -sw * 0.7; rightArm.rotation.x = sw * 0.7;
      } else {
        leftLeg.rotation.x = 0; rightLeg.rotation.x = 0;
        leftArm.rotation.z = 0.18 + Math.sin(t * 2.5) * 0.06;
        rightArm.rotation.z = -0.18 - Math.sin(t * 2.5) * 0.06;
      }

      if (wave) {
        rightArm.rotation.z = -2.35 + Math.sin(t * 9.5) * 0.35;
      } else if (point) {
        rightArm.rotation.z = -1.45;
        rightArm.rotation.x = -0.35;
      } else {
        rightArm.rotation.x = amp * Math.sin(t * 8.0) * 0.28;
      }
    },
  };
}

export function createPalmTree(scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshToonMaterial({ color: '#7d5232' });
  const leafMat = new THREE.MeshToonMaterial({ color: '#2f9e44' });

  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.14 - i * 0.012, 0.17 - i * 0.012, 0.65, 8), trunkMat);
    seg.position.set(Math.sin(i * 0.22) * 0.22, i * 0.58 + 0.32, 0);
    seg.rotation.z = -i * 0.04;
    seg.castShadow = true;
    g.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(0.28, 3.65, 0);
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.85, 5), leafMat);
    frond.scale.set(1.0, 1.0, 0.22);
    frond.position.set(Math.cos(ang) * 0.85, -0.15, Math.sin(ang) * 0.85);
    frond.rotation.z = -Math.cos(ang) * 1.15;
    frond.rotation.x = Math.sin(ang) * 1.15;
    crown.add(frond);
  }
  g.add(crown);
  g.scale.setScalar(scale);
  return {
    group: g,
    update(t, phase = 0) {
      crown.rotation.z = Math.sin(t * 1.8 + phase) * 0.07;
      crown.rotation.x = Math.cos(t * 1.4 + phase) * 0.05;
    },
  };
}

export function createCloudCluster(scale = 1.0) {
  const g = new THREE.Group();
  const mat = new THREE.MeshToonMaterial({ color: '#ffffff' });
  const puffs = [[0, 0, 0, 0.9], [0.8, -0.1, 0.1, 0.68], [-0.8, -0.12, -0.05, 0.7], [0.35, 0.42, 0, 0.65]];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

// -----------------------------------------------------------------------------
// SMOOTH 3D CAMERA KEYFRAME INTERPOLATOR
// -----------------------------------------------------------------------------
export function updateCameraKeyframes(camera, t, keyframes) {
  if (!keyframes || !keyframes.length) return;
  if (t <= keyframes[0].t) {
    camera.position.set(...keyframes[0].pos);
    camera.lookAt(...keyframes[0].look);
    return;
  }
  const last = keyframes[keyframes.length - 1];
  if (t >= last.t) {
    camera.position.set(...last.pos);
    camera.lookAt(...last.look);
    return;
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i], b = keyframes[i + 1];
    if (t >= a.t && t <= b.t) {
      const f = easeInOut((t - a.t) / Math.max(0.001, b.t - a.t));
      camera.position.set(
        lerp(a.pos[0], b.pos[0], f),
        lerp(a.pos[1], b.pos[1], f),
        lerp(a.pos[2], b.pos[2], f)
      );
      camera.lookAt(
        lerp(a.look[0], b.look[0], f),
        lerp(a.look[1], b.look[1], f),
        lerp(a.look[2], b.look[2], f)
      );
      return;
    }
  }
}

// -----------------------------------------------------------------------------
// HUD OVERLAY: 3D CALLOUT PINS, TOP STEP PILLS & KINETIC CAPTIONS
// -----------------------------------------------------------------------------
export class StudioHUD {
  constructor(width = 1080, height = 1920) {
    this.width = width;
    this.height = height;
    this.canvas = document.getElementById('hud-canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d');
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  drawTopBadge(text) {
    if (!text) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.font = '900 32px "DejaVu Sans", Arial, sans-serif';
    const tw = ctx.measureText(text).width;
    const px = (this.width - tw) / 2 - 28;
    const py = 54;
    ctx.fillStyle = 'rgba(11, 18, 32, 0.82)';
    ctx.strokeStyle = 'rgba(255, 212, 74, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, py, tw + 56, 58, 29);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, this.width / 2, py + 29);
    ctx.restore();
  }

  drawStepPills(steps, activeIdx) {
    if (!steps || !steps.length) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.font = '900 30px "DejaVu Sans", Arial, sans-serif';
    const padX = 24, gap = 14, pillH = 54;
    const widths = steps.map((s, i) => {
      const done = i < activeIdx ? ' ✓' : '';
      return ctx.measureText(`${i + 1} ${s}${done}`).width + padX * 2;
    });
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * (steps.length - 1);
    let x = (this.width - totalW) / 2;
    const y = 132;
    steps.forEach((s, i) => {
      const done = i < activeIdx;
      const active = i === activeIdx;
      const label = `${i + 1} ${s}${done ? ' ✓' : ''}`;
      const pw = widths[i];
      ctx.fillStyle = active ? '#ffbe0b' : (done ? '#16a34a' : 'rgba(248,250,252,0.92)');
      ctx.strokeStyle = active ? '#111827' : 'rgba(15,23,42,0.35)';
      ctx.lineWidth = active ? 4 : 2;
      ctx.beginPath();
      ctx.roundRect(x, y, pw, pillH, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? '#111827' : (done ? '#ffffff' : '#1e293b');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + pw / 2, y + pillH / 2 + 1);
      x += pw + gap;
    });
    ctx.restore();
  }

  drawCallout3D(camera, worldVec3, label, opts = {}) {
    if (!label) return;
    const v = worldVec3.clone().project(camera);
    if (v.z > 1) return;
    const sx = (v.x * 0.5 + 0.5) * this.width;
    const sy = (-v.y * 0.5 + 0.5) * this.height;
    const ctx = this.ctx;
    ctx.save();
    ctx.font = '900 30px "DejaVu Sans", Arial, sans-serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 38, ph = 54;
    const halfW = pw / 2 + 28;
    const dx = opts.offsetX ?? (sx > this.width * 0.55 ? -180 : 180);
    const dy = opts.offsetY ?? -110;
    const lx = clamp(sx + dx, halfW, this.width - halfW);
    const ly = clamp(sy + dy, 245, 1320);
    const accent = opts.color || '#38bdf8';

    // Leader line + glowing anchor dot
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lx, ly); ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Label pill
    ctx.fillStyle = 'rgba(255, 252, 236, 0.96)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx, ly + 1);
    ctx.restore();
  }

  drawKineticCaption(caption, beatProgress = 0.5) {
    if (!caption) return;
    const words = caption.trim().split(/\s+/);
    if (!words.length) return;
    // Show 3-word pop chunks synchronized with beat progress!
    const chunkSize = 3;
    const chunks = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize));
    }
    const idx = Math.min(chunks.length - 1, Math.floor(clamp(beatProgress, 0, 0.999) * chunks.length));
    const localP = (clamp(beatProgress, 0, 0.999) * chunks.length) - idx;
    const popScale = localP < 0.18 ? lerp(0.86, 1.06, localP / 0.18) : (localP < 0.32 ? lerp(1.06, 1.0, (localP - 0.18) / 0.14) : 1.0);
    const activeChunk = chunks[idx];

    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.width / 2, 1560);
    ctx.scale(popScale, popScale);
    ctx.font = '900 66px "DejaVu Sans", Arial, sans-serif';
    ctx.textBaseline = 'middle';

    // Highlight power word (last word or number word) in bright gold like Meyyarivu!
    const hiIdx = activeChunk.findIndex(w => /\d|%|!|ZERO|LOCK|GRAVITY|LIFT|MOON|SAFE|CRASH/i.test(w));
    const targetHi = hiIdx >= 0 ? hiIdx : Math.max(0, activeChunk.length - 1);

    const spaceW = ctx.measureText(' ').width;
    const wordWidths = activeChunk.map(w => ctx.measureText(w).width);
    const totalW = wordWidths.reduce((a, b) => a + b, 0) + spaceW * (activeChunk.length - 1);

    // Subtle dark pill backing for instant mobile readability
    ctx.fillStyle = 'rgba(8, 13, 24, 0.62)';
    ctx.beginPath();
    ctx.roundRect(-totalW / 2 - 34, -52, totalW + 68, 104, 22);
    ctx.fill();

    let cx = -totalW / 2;
    ctx.textAlign = 'left';
    activeChunk.forEach((w, i) => {
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#000000';
      ctx.lineJoin = 'round';
      ctx.strokeText(w, cx, 0);
      ctx.fillStyle = (i === targetHi) ? '#ffd43b' : '#ffffff';
      ctx.fillText(w, cx, 0);
      cx += wordWidths[i] + spaceW;
    });
    ctx.restore();
  }
}
