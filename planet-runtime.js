/* EVOLA — shared runtime for additional local low-poly worlds. Three.js r128. */
(() => {
  "use strict";
  if (!window.EVOLA || window.EvolaPlanetRuntime) return;
  const T = window.THREE;
  if (!T) return;
  const UP = new T.Vector3(0, 1, 0);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const paths = {
      back: '<path d="M19 12H5M12 5l-7 7 7 7"/>',
      camera: '<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
      music: '<path d="M9 18V5l10-2v13M9 8l10-2"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
      worlds: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="19" cy="5" r="1.5"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.worlds}</svg>`;
  }

  function createKit() {
    const materials = new Map();
    const geometries = new Map();
    const ownedMaterials = new Set();
    const ownedGeometries = new Set();
    const ownedTextures = new Set();
    const api = {
      ownedMaterials, ownedGeometries, ownedTextures,
      material(color, basic = false, opacity = 1, side = T.FrontSide) {
        const key = [color, basic, opacity, side].join('/');
        if (!materials.has(key)) {
          const c = new T.Color(color).convertSRGBToLinear();
          const options = { color: c, transparent: opacity < 1, opacity, side, depthWrite: opacity >= 1 };
          const material = basic ? new T.MeshBasicMaterial(options) : new T.MeshStandardMaterial(Object.assign(options, {
            roughness: .88, metalness: 0, flatShading: true
          }));
          materials.set(key, material); ownedMaterials.add(material);
        }
        return materials.get(key);
      },
      geometry(key, create) {
        if (!geometries.has(key)) {
          const geometry = create(); geometries.set(key, geometry); ownedGeometries.add(geometry);
        }
        return geometries.get(key);
      },
      trackMaterial(material) { ownedMaterials.add(material); return material; },
      trackGeometry(geometry) { ownedGeometries.add(geometry); return geometry; },
      trackTexture(texture) { ownedTextures.add(texture); return texture; },
      group(parent, x = 0, y = 0, z = 0) {
        const group = new T.Group(); group.position.set(x, y, z);
        if (parent) parent.add(group); return group;
      },
      mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
        const mesh = new T.Mesh(geometry, material); mesh.position.set(x, y, z);
        mesh.castShadow = !material.isMeshBasicMaterial && !material.transparent;
        mesh.receiveShadow = !material.isMeshBasicMaterial;
        parent.add(mesh); return mesh;
      },
      box(parent, x, y, z, w, h, d, color, basic = false, opacity = 1) {
        const mesh = api.mesh(parent, api.geometry('box', () => new T.BoxGeometry(1, 1, 1)), api.material(color, basic, opacity), x, y, z);
        mesh.scale.set(w, h, d); return mesh;
      },
      ball(parent, x, y, z, w, h, d, color, basic = false, opacity = 1, detail = 12) {
        const key = `ball-${detail}`;
        const mesh = api.mesh(parent, api.geometry(key, () => new T.SphereGeometry(1, detail, Math.max(6, detail - 2))), api.material(color, basic, opacity), x, y, z);
        mesh.scale.set(w, h, d); return mesh;
      },
      cylinder(parent, x, y, z, top, bottom, height, color, segments = 12, basic = false, opacity = 1, open = false) {
        const key = `cyl-${top}-${bottom}-${height}-${segments}-${open}`;
        return api.mesh(parent, api.geometry(key, () => new T.CylinderGeometry(top, bottom, height, segments, 1, open)), api.material(color, basic, opacity), x, y, z);
      },
      cone(parent, x, y, z, radius, height, color, segments = 8, basic = false, opacity = 1, open = false) {
        const key = `cone-${radius}-${height}-${segments}-${open}`;
        return api.mesh(parent, api.geometry(key, () => new T.ConeGeometry(radius, height, segments, 1, open)), api.material(color, basic, opacity), x, y, z);
      },
      torus(parent, x, y, z, radius, tube, color, arc = Math.PI * 2, basic = false, opacity = 1) {
        const key = `torus-${radius}-${tube}-${arc}`;
        return api.mesh(parent, api.geometry(key, () => new T.TorusGeometry(radius, tube, 6, 28, arc)), api.material(color, basic, opacity), x, y, z);
      },
      beam(parent, a, b, radius, color, segments = 8) {
        const start = new T.Vector3(...a), end = new T.Vector3(...b);
        const direction = end.clone().sub(start); const length = direction.length();
        const mesh = api.mesh(parent, api.geometry(`beam-${segments}`, () => new T.CylinderGeometry(1, 1, 1, segments)), api.material(color), ...start.clone().add(end).multiplyScalar(.5).toArray());
        mesh.scale.set(radius, length, radius);
        mesh.quaternion.setFromUnitVectors(UP, direction.normalize()); return mesh;
      },
      dispose() {
        ownedGeometries.forEach(geometry => geometry.dispose());
        ownedMaterials.forEach(material => material.dispose());
        ownedTextures.forEach(texture => texture.dispose());
        ownedGeometries.clear(); ownedMaterials.clear(); ownedTextures.clear();
      }
    };
    return api;
  }

  function eligible(mesh) {
    return mesh.isMesh && !mesh.isInstancedMesh && !Array.isArray(mesh.material) &&
      mesh.material && !mesh.material.transparent && !mesh.material.map &&
      !mesh.material.vertexColors && mesh.geometry && mesh.geometry.attributes.position;
  }

  function nearestAction(object, root) {
    let current = object;
    while (current && current !== root) {
      if (current.userData.action) return current;
      current = current.parent;
    }
    return null;
  }

  // Merge static meshes by material. Triangle ranges preserve every original action.
  function batchStatic(root, kit) {
    const dynamic = [];
    root.traverse(object => { if (object.userData.evolaDynamic) dynamic.push(object); });
    function batchRoot(currentRoot) {
      currentRoot.updateWorldMatrix(true, true);
      const entries = [];
      function visit(object, action) {
        if (object !== currentRoot && object.userData.evolaDynamic) return;
        const nextAction = object.userData.action ? object : action;
        if (eligible(object)) entries.push({ mesh: object, action: nextAction });
        object.children.forEach(child => visit(child, nextAction));
      }
      const inherited = nearestAction(currentRoot, root);
      currentRoot.children.forEach(child => visit(child, currentRoot.userData.action ? currentRoot : inherited));
      const buckets = new Map();
      entries.forEach(entry => {
        if (!buckets.has(entry.mesh.material)) buckets.set(entry.mesh.material, []);
        buckets.get(entry.mesh.material).push(entry);
      });
      const inverse = new T.Matrix4().copy(currentRoot.matrixWorld).invert();
      const local = new T.Matrix4();
      buckets.forEach((items, material) => {
        if (items.length < 2) return;
        const geometries = [], ranges = [];
        let triangleOffset = 0;
        items.forEach(({ mesh, action }) => {
          const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
          local.multiplyMatrices(inverse, mesh.matrixWorld); geometry.applyMatrix4(local);
          if (!geometry.attributes.normal) geometry.computeVertexNormals();
          geometries.push(geometry);
          const triangles = geometry.attributes.position.count / 3;
          if (action) ranges.push({ start: triangleOffset, end: triangleOffset + triangles, target: action });
          triangleOffset += triangles;
        });
        const merged = new T.BufferGeometry();
        ['position', 'normal', 'uv'].forEach(name => {
          if (!geometries.every(geometry => geometry.attributes[name])) return;
          const size = geometries[0].attributes[name].itemSize;
          const length = geometries.reduce((sum, geometry) => sum + geometry.attributes[name].array.length, 0);
          const array = new Float32Array(length); let offset = 0;
          geometries.forEach(geometry => { array.set(geometry.attributes[name].array, offset); offset += geometry.attributes[name].array.length; });
          merged.setAttribute(name, new T.Float32BufferAttribute(array, size));
        });
        merged.computeBoundingSphere(); merged.computeBoundingBox(); kit.trackGeometry(merged);
        const combined = new T.Mesh(merged, material);
        combined.castShadow = items.some(({ mesh }) => mesh.castShadow) && !material.isMeshBasicMaterial;
        combined.receiveShadow = items.some(({ mesh }) => mesh.receiveShadow) && !material.isMeshBasicMaterial;
        if (ranges.length) combined.userData.evolaHitRanges = ranges;
        items.forEach(({ mesh }) => mesh.parent.remove(mesh));
        geometries.forEach(geometry => geometry.dispose()); currentRoot.add(combined);
      });
    }
    dynamic.filter(object => object.isGroup).forEach(batchRoot);
    batchRoot(root);
  }

  function create(meta, builder, hooks = {}) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const root = el('section', 'ev-planet-world');
    root.style.setProperty('--world-accent', meta.accent);
    root.style.setProperty('--world-bg', meta.background);
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', meta.title);
    root.innerHTML = `
      <header class="ev-planet-header">
        <button type="button" class="ev-planet-round" data-planet-back aria-label="Вернуться к главной планете">${icon('back')}</button>
        <div class="ev-planet-brand"><small>${meta.eyebrow}</small><strong>${meta.title}</strong></div>
        <div class="ev-planet-header-actions">
          <button type="button" class="ev-planet-round" data-planet-music aria-label="Включить музыку" aria-pressed="false">${icon('music')}</button>
          <button type="button" class="ev-planet-round" data-planet-worlds aria-label="Другие планеты" title="Другие планеты">${icon('worlds')}</button>
          <button type="button" class="ev-planet-round" data-planet-camera aria-label="Сохранить PNG-снимок">${icon('camera')}</button>
        </div>
      </header>
      <div class="ev-planet-stage">
        <div class="ev-planet-location">${meta.location}</div>
        <div class="ev-planet-caption" role="status" aria-live="polite"></div>
      </div>
      <footer class="ev-planet-panel"></footer>`;
    document.body.appendChild(root); document.body.style.overflow = 'hidden';
    document.body.classList.add('ev-world-open');
    const $ = selector => root.querySelector(selector);
    const stage = $('.ev-planet-stage'), panel = $('.ev-planet-panel'), captionNode = $('.ev-planet-caption');
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (error) {
      root.remove(); document.body.style.overflow = previousOverflow; document.body.classList.remove('ev-world-open'); throw error;
    }
    const low = (EVOLA.storage.get('definitiveOptions', {}) || {}).quality === 'low';
    const compact = innerWidth < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1 : compact ? 1.25 : 1.5));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
    renderer.shadowMap.enabled = !low; renderer.shadowMap.type = T.PCFSoftShadowMap;
    stage.prepend(renderer.domElement);
    renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', `${meta.title}: вращаемая 3D-сцена`);
    const scene = new T.Scene(); scene.background = new T.Color(meta.background);
    const camera = new T.PerspectiveCamera(40, 1, .2, 160);
    const world = new T.Group(); scene.add(world);
    const planet = new T.Group(); world.add(planet);
    const kit = createKit();
    const frameHandlers = [], resizeHandlers = [];
    let disposed = false, frame = 0, last = performance.now(), elapsed = 0;
    let theta = meta.theta ?? .55, phi = meta.phi ?? 1.1, targetTheta = theta, targetPhi = phi;
    let zoom = 1, targetZoom = 1, baseRadius = 12, observer = null;
    const minZoom = meta.minZoom || .76;
    const raycaster = new T.Raycaster(), pointer = new T.Vector2(), pointers = new Map();
    let drag = null, pinchDistance = 0;

    scene.add(new T.HemisphereLight(meta.heaven || 0xffe8da, meta.ground || 0x29304c, meta.hemi ?? 1.3));
    const key = new T.DirectionalLight(meta.keyLight || 0xffdfc7, meta.keyIntensity ?? 1.45);
    key.position.set(5, 9, 7); key.castShadow = !low;
    const shadowSize = low || compact ? 512 : 1024;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.left = -7; key.shadow.camera.right = 7; key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
    scene.add(key);
    const fill = new T.DirectionalLight(meta.fillLight || 0x91b8ff, .65); fill.position.set(-5, 2, 4); scene.add(fill);

    function notify(text) {
      const detail = { world: meta.id, text };
      EVOLA.events.emit('world-notify', detail);
      captionNode.textContent = detail.text;
    }
    function note(frequency = 660) {
      if (window.evoSoundtrack && evoSoundtrack.playNote) evoSoundtrack.playNote(frequency, .32);
      else if (window.evoSoundtrack && evoSoundtrack.playInteraction) evoSoundtrack.playInteraction('heart');
    }
    function heartBurst() {
      for (let i = 0; i < 5; i++) {
        const heart = el('span', 'ev-planet-heart');
        heart.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7.7a4.3 4.3 0 0 1 8.5 1.6C20.5 15.4 12 20 12 20Z"/></svg>';
        heart.style.left = `${43 + Math.random() * 14}%`; heart.style.setProperty('--drift', `${-35 + Math.random() * 70}px`);
        heart.style.animationDelay = `${i * 80}ms`; stage.appendChild(heart); setTimeout(() => heart.remove(), 1700);
      }
    }
    function pet(type) {
      const keyName = type === 'dog' ? 'dogPets' : 'catPets';
      const count = (Number(EVOLA.storage.get(keyName, 0)) || 0) + 1; EVOLA.storage.set(keyName, count);
      if (typeof discover === 'function') discover(type === 'dog' ? 1 : 2);
      notify(type === 'dog' ? 'Бублик виляет хвостом. Здесь ему очень понравилось.' : 'Плюша мурлычет и рассматривает этот маленький мир.');
      heartBurst(); note(type === 'dog' ? 392 : 493.88);
    }
    function surface(parent, x, z, height = 0) {
      const radius = ctx.radius, distance = Math.sqrt(x * x + z * z), angle = distance / radius;
      const normal = distance === 0 ? new T.Vector3(0, 1, 0) : new T.Vector3(Math.sin(angle) * x / distance, Math.cos(angle), Math.sin(angle) * z / distance);
      const group = kit.group(parent || planet); group.position.copy(normal).multiplyScalar(radius + height);
      group.quaternion.setFromUnitVectors(UP, normal); return group;
    }
    function makeBase(palette, radius = meta.radius || 3.1) {
      ctx.radius = radius;
      let geometry = new T.IcosahedronGeometry(radius, 3);
      if (geometry.index) { const nonIndexed = geometry.toNonIndexed(); geometry.dispose(); geometry = nonIndexed; }
      kit.trackGeometry(geometry);
      const positions = geometry.attributes.position, colors = new Float32Array(positions.count * 3);
      const color = new T.Color();
      for (let i = 0; i < positions.count; i += 3) {
        const y = (positions.getY(i) + positions.getY(i + 1) + positions.getY(i + 2)) / 3 / radius;
        const band = y > .35 ? 0 : y > -.2 ? 1 : y > -.65 ? 2 : 3;
        const choices = palette[Math.min(band, palette.length - 1)];
        color.set(choices[(i / 3 + band) % choices.length | 0]).convertSRGBToLinear();
        for (let v = 0; v < 3; v++) { colors[(i + v) * 3] = color.r; colors[(i + v) * 3 + 1] = color.g; colors[(i + v) * 3 + 2] = color.b; }
      }
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const material = kit.trackMaterial(new T.MeshStandardMaterial({ vertexColors: true, roughness: .96, metalness: 0, flatShading: true }));
      const base = kit.mesh(planet, geometry, material); base.castShadow = false; base.receiveShadow = true; ctx.baseMesh = base;
      return base;
    }
    function makeStars(count = 650, color = '#fff1d4', size = .045) {
      let seed = 2311; const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const radius = 60 + random() * 35, angle = random() * Math.PI * 2, y = random() * 2 - 1, horizontal = Math.sqrt(1 - y * y);
        positions[i * 3] = Math.cos(angle) * horizontal * radius; positions[i * 3 + 1] = y * radius; positions[i * 3 + 2] = Math.sin(angle) * horizontal * radius;
      }
      const geometry = kit.trackGeometry(new T.BufferGeometry()); geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
      const material = kit.trackMaterial(new T.PointsMaterial({ color: new T.Color(color), size: Math.max(1, size * 22), sizeAttenuation: false, transparent: true, opacity: .82, depthWrite: false }));
      const points = new T.Points(geometry, material); scene.add(points); return points;
    }
    function makeGlow(color) {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
      const context = canvas.getContext('2d'), gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64);
      gradient.addColorStop(0, color + '55'); gradient.addColorStop(.45, color + '24'); gradient.addColorStop(1, color + '00');
      context.fillStyle = gradient; context.fillRect(0, 0, 128, 128);
      const texture = kit.trackTexture(new T.CanvasTexture(canvas));
      const material = kit.trackMaterial(new T.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, opacity: .85 }));
      const sprite = new T.Sprite(material); sprite.scale.set(11, 11, 1); sprite.renderOrder = -1; world.add(sprite); return sprite;
    }
    function makeOrbiters(color, count = 8, radius = 4.4) {
      const geometry = kit.trackGeometry(new T.IcosahedronGeometry(.16, 0));
      const material = kit.material(color); const mesh = new T.InstancedMesh(geometry, material, count);
      mesh.frustumCulled = false; mesh.castShadow = false; world.add(mesh);
      const dummy = new T.Object3D();
      ctx.onFrame(({ t }) => {
        for (let i = 0; i < count; i++) {
          const angle = i * Math.PI * 2 / count + t * (.035 + i % 3 * .008);
          dummy.position.set(Math.cos(angle) * (radius + i % 2 * .45), Math.sin(i * 2.1) * 1.3 + Math.sin(t * .35 + i) * .15, Math.sin(angle) * (radius + i % 2 * .45));
          dummy.rotation.set(t * .1 + i, t * .13, 0); dummy.scale.setScalar(.65 + i % 3 * .25); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      });
      return mesh;
    }
    function makePet(type, x, z) {
      const rootPet = surface(planet, x, z, .03); rootPet.scale.setScalar(.72);
      const dog = type === 'dog', fur = dog ? '#d99a56' : '#9a94a8', light = dog ? '#f2d09a' : '#c9c2d2';
      kit.ball(rootPet, 0, .38, 0, .38, .3, .5, fur);
      for (const lx of [-.22, .22]) for (const lz of [-.28, .28]) kit.cylinder(rootPet, lx, .12, lz, .07, .08, .32, fur, 8);
      const head = kit.group(rootPet, 0, .7, .34); ctx.dynamic(head);
      kit.ball(head, 0, 0, 0, .3, .28, .28, fur);
      kit.ball(head, 0, -.08, .25, dog ? .18 : .12, .12, .14, light);
      for (const side of [-1, 1]) {
        kit.ball(head, side * .11, .04, .25, .028, .038, .022, '#2d2328', true);
        if (dog) { const ear = kit.ball(head, side * .27, .01, 0, .11, .23, .1, '#a96d3e'); ear.rotation.z = side * .35; }
        else kit.cone(head, side * .17, .25, 0, .11, .24, fur, 3);
      }
      kit.ball(head, 0, -.04, dog ? .4 : .32, .045, .035, .03, dog ? '#3b2a2c' : '#d89aa5', true);
      const tail = kit.group(rootPet, 0, .48, -.43); ctx.dynamic(tail);
      if (dog) { const mesh = kit.cylinder(tail, 0, .16, 0, .035, .055, .4, fur, 8); mesh.rotation.z = -.55; }
      else { const mesh = kit.torus(tail, 0, .12, 0, .25, .035, fur, Math.PI * 1.3); mesh.rotation.y = Math.PI / 2; }
      let petUntil = -10; const headY = head.position.y;
      rootPet.userData.actionName = dog ? "Бублик" : "Плюша";
      rootPet.userData.action = () => { petUntil = elapsed + 2.2; pet(type); };
      ctx.onFrame(({ t }) => {
        const petting = petUntil > elapsed;
        head.rotation.z = Math.sin(t * (dog ? 1.4 : .9)) * .04 + (petting ? (dog ? .12 : -.12) : 0);
        head.position.y = headY + (petting ? Math.abs(Math.sin(t * 7)) * .035 : 0);
        tail.rotation.z = Math.sin(t * (dog ? (petting ? 12 : 4) : 1.8)) * (dog ? .45 : .18);
      });
      return rootPet;
    }

    const ctx = {
      T, meta, root, stage, panel, scene, camera, renderer, world, planet, kit, radius: meta.radius || 3.1,
      baseMesh: null, notify, note, heartBurst, pet, surface, makeBase, makeStars, makeGlow, makeOrbiters, makePet,
      group: (...args) => kit.group(...args),
      dynamic(object) { object.userData.evolaDynamic = true; return object; },
      onFrame(handler) { frameHandlers.push(handler); }, onResize(handler) { resizeHandlers.push(handler); },
      get elapsed() { return elapsed; },
      setView(view = {}) {
        if (Number.isFinite(view.theta)) targetTheta = view.theta;
        if (Number.isFinite(view.phi)) targetPhi = clamp(view.phi, .65, 1.42);
        if (Number.isFinite(view.zoom)) targetZoom = clamp(view.zoom, minZoom, 1.35);
      },
      setPanel(...nodes) { panel.replaceChildren(...nodes); }
    };

    try {
      builder(ctx); batchStatic(world, kit);
    } catch (error) {
      kit.dispose(); renderer.dispose(); renderer.forceContextLoss(); root.remove(); document.body.style.overflow = previousOverflow; document.body.classList.remove('ev-world-open'); throw error;
    }

    function resize() {
      const width = Math.max(1, stage.clientWidth), height = Math.max(1, stage.clientHeight);
      renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
      const fit = meta.fitWidth || 8.4;
      baseRadius = Math.max(meta.minRadius || 10.8, fit / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
      baseRadius = Math.min(baseRadius, meta.maxRadius || 22);
      resizeHandlers.forEach(handler => handler({ width, height, aspect: camera.aspect }));
    }
    function tick(now) {
      if (disposed) return; frame = requestAnimationFrame(tick);
      if (document.hidden) { last = now; return; }
      // Allow one timing quantum of jitter; otherwise a 30 Hz rAF can render at 15 FPS.
      if (now - last < 1000 / 30 - 2) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; elapsed += dt;
      const t = reduced ? 0 : elapsed, ease = 1 - Math.exp(-dt * 7);
      theta += (targetTheta - theta) * ease; phi += (targetPhi - phi) * ease; zoom += (targetZoom - zoom) * ease;
      const radius = baseRadius * zoom;
      camera.position.set(radius * Math.sin(phi) * Math.sin(theta), (meta.lookY ?? .35) + radius * Math.cos(phi), radius * Math.sin(phi) * Math.cos(theta));
      camera.lookAt(0, meta.lookY ?? .35, 0);
      if (!reduced) world.rotation.y = Math.sin(t * .12) * .035;
      frameHandlers.forEach(handler => handler({ t, dt, elapsed }));
      renderer.render(scene, camera);
    }
    function resolveHit(hit) {
      const ranges = hit.object.userData.evolaHitRanges;
      if (ranges && Number.isInteger(hit.faceIndex)) {
        const range = ranges.find(item => hit.faceIndex >= item.start && hit.faceIndex < item.end);
        if (range) return range.target;
      }
      let object = hit.object;
      while (object && object !== world) { if (object.userData.action) return object; object = object.parent; }
      return null;
    }
    function pick(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((clientX - rect.left) / rect.width * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera); const hits = raycaster.intersectObjects(world.children, true);
      for (const hit of hits) {
        if (hit.object === ctx.baseMesh) break;
        const target = resolveHit(hit);
        if (target && target.userData.action) { target.userData.action.call(target, clientX, clientY); return; }
      }
    }
    function pointerDown(event) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      renderer.domElement.setPointerCapture?.(event.pointerId);
      if (pointers.size === 1) drag = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false };
      else { drag = null; pinchDistance = pointerDistance(); }
    }
    function pointerDistance() { const values = [...pointers.values()]; return values.length > 1 ? Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y) : 0; }
    function pointerMove(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size > 1) { const distance = pointerDistance(); if (pinchDistance) targetZoom = clamp(targetZoom * pinchDistance / distance, minZoom, 1.35); pinchDistance = distance; return; }
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.lastX, dy = event.clientY - drag.lastY;
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) drag.moved = true;
      targetTheta -= dx * .005; targetPhi = clamp(targetPhi - dy * .004, .65, 1.42);
      drag.lastX = event.clientX; drag.lastY = event.clientY;
    }
    function pointerUp(event) {
      const current = drag; pointers.delete(event.pointerId);
      if (current && current.id === event.pointerId && !current.moved && pointers.size === 0) pick(event.clientX, event.clientY);
      if (pointers.size === 0) { drag = null; pinchDistance = 0; }
    }
    function wheel(event) { event.preventDefault(); targetZoom = clamp(targetZoom * Math.exp(event.deltaY * .001), minZoom, 1.35); }
    function onKey(event) {
      const externalModal = document.getElementById('modal');
      if (externalModal && externalModal.classList.contains('open')) return;
      const map = root.querySelector('.ev-world-map');
      if (map && event.key === 'Escape') {
        event.preventDefault(); event.stopImmediatePropagation(); map.remove();
        $('[data-planet-worlds]').focus(); return;
      }
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); api.close(true); return; }
      if (event.key !== 'Tab') return;
      const focusScope = map || root;
      const focusable = [...focusScope.querySelectorAll('button:not([disabled]),input:not([disabled])')].filter(node => node.getClientRects().length);
      const first = focusable[0], lastNode = focusable[focusable.length - 1]; if (!first) return;
      if (!focusScope.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? lastNode : first).focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); lastNode.focus(); }
      else if (!event.shiftKey && document.activeElement === lastNode) { event.preventDefault(); first.focus(); }
    }
    async function capture() {
      if (disposed) return null;
      renderer.render(scene, camera);
      const source = renderer.domElement, canvas = document.createElement('canvas');
      const width = Math.min(1800, Math.max(1000, source.width)), border = Math.round(width * .035), footer = Math.round(width * .17);
      const height = Math.round(width * source.height / source.width);
      canvas.width = width + border * 2; canvas.height = height + footer + border;
      const context = canvas.getContext('2d'); context.fillStyle = '#fff5e9'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, border, border, width, height);
      context.textAlign = 'center'; context.fillStyle = '#841d3d'; context.font = `600 ${Math.round(width * .055)}px "Cormorant Garamond", Georgia, serif`;
      context.fillText(meta.title, canvas.width / 2, height + border + width * .075);
      context.fillStyle = '#9c6470'; context.font = `500 ${Math.round(width * .021)}px "Manrope", sans-serif`;
      context.fillText(`EVOLA · ${meta.location} · 23.11.2026`, canvas.width / 2, height + border + width * .13);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) { notify('Не получилось создать PNG.'); return null; }
      EVOLA.utils.downloadBlob(blob, `EVOLA-${meta.id}-${Date.now()}.png`);
      let record = null;
      if (EVOLA.album && EVOLA.album.add) {
        try { record = await EVOLA.album.add(blob, { title: meta.title, kind: 'planet', caption: 'Локальный мир EVOLA · 23.11.2026' }); }
        catch (_) { notify('PNG сохранён. Альбом сейчас недоступен.'); return { blob, record }; }
      }
      notify(record && record.volatile ? 'PNG сохранён; снимок в альбоме до перезагрузки.' : 'PNG сохранён и добавлен в альбом «Мы».'); note(880);
      return { blob, record };
    }
    function close(resume = true) {
      if (disposed) return; disposed = true; cancelAnimationFrame(frame);
      const openModalNode = document.getElementById('modal');
      if (openModalNode && openModalNode.classList.contains('open') && window.EVOLA) EVOLA.ui.closeModal();
      window.removeEventListener('keydown', onKey, true);
      if (observer) observer.disconnect(); else window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', pointerDown); renderer.domElement.removeEventListener('pointermove', pointerMove);
      renderer.domElement.removeEventListener('pointerup', pointerUp); renderer.domElement.removeEventListener('pointercancel', pointerUp); renderer.domElement.removeEventListener('wheel', wheel);
      kit.dispose(); renderer.dispose(); renderer.forceContextLoss(); root.remove(); document.body.style.overflow = previousOverflow; document.body.classList.remove('ev-world-open');
      if (hooks.onClosed) hooks.onClosed(meta.id, resume !== false);
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    }

    const api = {
      id: meta.id, root, ctx, capture, close,
      start() { resize(); frame = requestAnimationFrame(tick); },
      get metrics() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, pixelRatio: renderer.getPixelRatio() }; },
      get disposed() { return disposed; }
    };
    const musicButton = $('[data-planet-music]');
    function syncMusic() {
      const playing = !!(window.evoSoundtrack && evoSoundtrack.playing);
      musicButton.classList.toggle('active', playing);
      musicButton.setAttribute('aria-pressed', String(playing));
      musicButton.setAttribute('aria-label', playing ? 'Выключить музыку' : 'Включить музыку');
      musicButton.title = window.evoSoundtrack && evoSoundtrack.playing ? evoSoundtrack.song : 'Музыкальная шкатулка';
    }
    musicButton.onclick = async () => {
      if (!window.evoSoundtrack) { notify('Музыкальная шкатулка недоступна.'); return; }
      await evoSoundtrack.toggle(); syncMusic();
    };
    syncMusic();
    $('[data-planet-back]').onclick = () => api.close(true);
    $('[data-planet-worlds]').onclick = () => { if (hooks.onWorlds) hooks.onWorlds(api); };
    $('[data-planet-camera]').onclick = () => { capture(); };
    renderer.domElement.addEventListener('pointerdown', pointerDown); renderer.domElement.addEventListener('pointermove', pointerMove);
    renderer.domElement.addEventListener('pointerup', pointerUp); renderer.domElement.addEventListener('pointercancel', pointerUp); renderer.domElement.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', onKey, true);
    observer = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(stage); else window.addEventListener('resize', resize);
    notify(meta.welcome); resize();
    $('[data-planet-back]').focus({ preventScroll: true });
    EVOLA.events.emit('world-created', api);
    return api;
  }

  window.EvolaPlanetRuntime = { create, el };
})();
