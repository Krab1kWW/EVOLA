/* EVOLA 4.0 — procedural collectors' miniatures. Three.js r128. */
(() => {
  "use strict";

  const T = window.THREE;
  if (!T) return;

  function createCharacters() {
    const materials = new Map();
    const geometries = new Map();
    const ownedGeometries = new Set();

    function material(color, glow = false) {
      const key = color + ":" + glow;
      if (!materials.has(key)) {
        const c = new T.Color(color).convertSRGBToLinear();
        materials.set(key, glow
          ? new T.MeshBasicMaterial({ color: c })
          : new T.MeshStandardMaterial({
              color: c,
              roughness: 0.86,
              metalness: 0.015,
              flatShading: true
            }));
      }
      return materials.get(key);
    }

    function geometry(type, args) {
      const key = type + JSON.stringify(args);
      if (!geometries.has(key)) {
        let g;
        switch (type) {
          case "sphere": g = new T.SphereGeometry(...args); break;
          case "box": g = new T.BoxGeometry(...args); break;
          case "cylinder": g = new T.CylinderGeometry(...args); break;
          case "torus": g = new T.TorusGeometry(...args); break;
          case "ico": g = new T.IcosahedronGeometry(...args); break;
          default: throw new Error("Unknown geometry: " + type);
        }
        geometries.set(key, g);
      }
      return geometries.get(key);
    }

    function group(parent, x = 0, y = 0, z = 0) {
      const g = new T.Group();
      g.position.set(x, y, z);
      if (parent) parent.add(g);
      return g;
    }

    function mesh(parent, geo, color, x, y, z, glow = false) {
      const m = new T.Mesh(geo, material(color, glow));
      m.position.set(x, y, z);
      m.castShadow = !glow;
      m.receiveShadow = !glow;
      parent.add(m);
      return m;
    }

    function ball(parent, x, y, z, sx, sy, sz, color, glow = false) {
      const m = mesh(parent, geometry("sphere", [1, 14, 10]), color, x, y, z, glow);
      m.scale.set(sx, sy, sz);
      return m;
    }

    function block(parent, x, y, z, w, h, d, color) {
      return mesh(parent, geometry("box", [w, h, d]), color, x, y, z);
    }

    function cylinder(parent, x, y, z, top, bottom, h, color, n = 14) {
      return mesh(parent, geometry("cylinder", [top, bottom, h, n]), color, x, y, z);
    }

    function ring(parent, x, y, z, radius, tube, color) {
      return mesh(parent, geometry("torus", [radius, tube, 6, 18]), color, x, y, z);
    }

    /* Merge rigid meshes by material. Animated pivots remain separate groups.
       This keeps the miniatures expressive without hundreds of draw calls. */
    function mergeGeometryList(list) {
      if (!list.length) return null;
      if (list.length === 1) return list[0];
      const names = ["position", "normal", "uv"];
      const merged = new T.BufferGeometry();
      names.forEach(name => {
        const available = list.filter(g => g.attributes[name]);
        if (!available.length) return;
        const itemSize = available[0].attributes[name].itemSize;
        let length = 0;
        available.forEach(g => { length += g.attributes[name].array.length; });
        const array = new Float32Array(length);
        let offset = 0;
        available.forEach(g => {
          array.set(g.attributes[name].array, offset);
          offset += g.attributes[name].array.length;
        });
        merged.setAttribute(name, new T.Float32BufferAttribute(array, itemSize));
      });
      merged.computeBoundingSphere();
      return merged;
    }

    function mergedMesh(root, entries) {
      const buckets = new Map();
      entries.forEach(({ mesh: source, matrix }) => {
        let g = source.geometry.index
          ? source.geometry.toNonIndexed()
          : source.geometry.clone();
        if (matrix) g.applyMatrix4(matrix);
        if (!buckets.has(source.material)) buckets.set(source.material, []);
        buckets.get(source.material).push({ g, source });
      });

      buckets.forEach((items, mat) => {
        const g = mergeGeometryList(items.map(item => item.g));
        items.forEach(item => { if (item.g !== g) item.g.dispose(); });
        if (!g) return;
        ownedGeometries.add(g);
        const m = new T.Mesh(g, mat);
        m.castShadow = !mat.isMeshBasicMaterial;
        m.receiveShadow = !mat.isMeshBasicMaterial;
        root.add(m);
      });
    }

    function mergeDirect(root) {
      const entries = [];
      [...root.children].forEach(child => {
        if (!child.isMesh || Array.isArray(child.material)) return;
        child.updateMatrix();
        entries.push({ mesh: child, matrix: child.matrix.clone() });
        root.remove(child);
      });
      mergedMesh(root, entries);
    }

    function mergeRecursive(root) {
      root.updateMatrixWorld(true);
      const inverse = root.matrixWorld.clone().invert();
      const entries = [];
      root.traverse(child => {
        if (child === root || !child.isMesh || Array.isArray(child.material)) return;
        const matrix = inverse.clone().multiply(child.matrixWorld);
        entries.push({ mesh: child, matrix });
      });
      root.clear();
      mergedMesh(root, entries);
    }

    function peony(parent, x, y, z, size, palette) {
      const flower = group(parent, x, y, z);
      const colors = palette || ["#a91e49", "#d73968", "#f16b91", "#ff9fb4"];
      for (let layer = 0; layer < 3; layer++) {
        const count = 5 + layer * 2;
        const radius = 0.032 + layer * 0.025;
        for (let i = 0; i < count; i++) {
          const a = i / count * Math.PI * 2 + layer * 0.63;
          const p = ball(flower,
            Math.cos(a) * radius, 0.022 - layer * 0.012, Math.sin(a) * radius,
            0.052, 0.047, 0.067, colors[(layer + i % 2) % colors.length]);
          p.rotation.y = a;
          p.rotation.z = Math.cos(a) * 0.48;
          p.rotation.x = Math.sin(a) * 0.48;
        }
      }
      ball(flower, 0, 0.046, 0, 0.054, 0.04, 0.054, colors[3]);
      flower.scale.setScalar(size);
      return flower;
    }

    function bouquet(parent, paletteIndex = 0) {
      const root = group(parent);
      const positions = [
        [0, 0.39, 0], [-0.14, 0.34, 0.06], [0.14, 0.34, 0.06],
        [-0.09, 0.38, -0.11], [0.09, 0.38, -0.11],
        [-0.045, 0.33, 0.15], [0.08, 0.34, 0.16]
      ];
      const palettes = [
        ["#95183c", "#bd214f", "#e6557b", "#fc93af"],
        ["#db7187", "#f196ad", "#ffbdca", "#ffe1df"],
        ["#f4f0e7", "#fffaf2", "#ffffff", "#e8e4ef"],
        ["#8d79b5", "#b39bd2", "#d2bce7", "#eadff4"],
        ["#c23965", "#df4e73", "#f78ca1", "#ffc2ce"],
        ["#e9a184", "#f5b99d", "#ffd0b5", "#ffe5cd"],
        ["#e8d7b4", "#f5e7ca", "#fff3dc", "#fff9ea"],
        ["#8f1538", "#bd214f", "#e6557b", "#e8bf7b"]
      ];
      const offset = ((paletteIndex % palettes.length) + palettes.length) % palettes.length;

      positions.forEach(([x, y, z], i) => {
        const stem = cylinder(root, x * 0.5, y * 0.5, z * 0.5,
          0.009, 0.012, y, "#44774b", 6);
        stem.rotation.z = -x * 1.7;
        stem.rotation.x = z * 1.5;
        peony(root, x, y, z, 0.85, palettes[offset]);
        const leaf = ball(root, x * 1.3, y * 0.72, z,
          0.035, 0.115, 0.045, "#497b4d");
        leaf.rotation.z = i % 2 ? 0.66 : -0.66;
      });

      cylinder(root, 0, 0.115, 0, 0.2, 0.055, 0.29, "#f1daca", 10);
      cylinder(root, 0, 0.035, 0, 0.075, 0.071, 0.065, "#8c1738", 10);
      for (const side of [-1, 1]) {
        const bow = ball(root, side * 0.061, 0.034, 0.077,
          0.061, 0.033, 0.026, "#a82349");
        bow.rotation.z = side * 0.4;
      }
      mergeRecursive(root);
      return root;
    }

    const wardrobe = {
      eva: {
        cozy:   { top: "#941b40", sleeves: "#941b40", bottom: "#f3e0ca", shoes: "#f4e9dd", dress: false, coat: false, glasses: false },
        pier:   { top: "#244f46", sleeves: "#77734f", bottom: "#164f46", shoes: "#30252b", dress: true, coat: true, glasses: true },
        emerald:{ top: "#17624f", sleeves: "#17624f", bottom: "#124c41", shoes: "#f4e9dd", dress: true, coat: false, glasses: false },
        olive:  { top: "#77734f", sleeves: "#77734f", bottom: "#f3e0ca", shoes: "#30252b", dress: false, coat: true, glasses: false },
        black:  { top: "#29242d", sleeves: "#29242d", bottom: "#211e26", shoes: "#17151b", dress: true, coat: false, glasses: false },
        pajamas:{ top: "#8199b8", sleeves: "#8199b8", bottom: "#d9c9df", shoes: "#f4e9dd", dress: false, coat: false, glasses: false }
      },
      dima: {
        cozy:   { top: "#203553", sleeves: "#203553", bottom: "#293b52", shoes: "#f4e9dd", hoodie: true, jacket: true, tie: false },
        blue:   { top: "#315b88", sleeves: "#315b88", bottom: "#293b52", shoes: "#f4e9dd", hoodie: false, jacket: false, tie: false },
        winter: { top: "#243c55", sleeves: "#243c55", bottom: "#293b52", shoes: "#d7cabc", hoodie: true, jacket: true, tie: false },
        shirt:  { top: "#f3efe9", sleeves: "#f3efe9", bottom: "#293b52", shoes: "#f4e9dd", hoodie: false, jacket: false, tie: true },
        pajamas:{ top: "#71869b", sleeves: "#71869b", bottom: "#61778e", shoes: "#f4e9dd", hoodie: false, jacket: false, tie: false }
      }
    };

    function person(parent, personName, outfit = "cozy", paletteIndex = 0) {
      const eva = personName === "eva";
      const configs = wardrobe[eva ? "eva" : "dima"];
      if (!configs[outfit]) outfit = eva ? "cozy" : "cozy";
      const config = configs[outfit];
      const pier = eva && outfit === "pier";
      const dressed = eva && config.dress;
      const coated = eva && config.coat;

      const root = group(parent);
      const body = group(root);
      const head = group(body, 0, 1.79, 0);
      const skin = eva ? "#f4c6ae" : "#efbea3";
      const blush = "#ef9695";
      const hair = eva ? "#392329" : "#352720";
      const hairLight = eva ? "#50302f" : "#473129";
      const top = config.top;
      const sleeves = config.sleeves;
      const eyes = [], legs = [], arms = [], strands = [];

      for (const s of [-1, 1]) {
        const leg = group(body, s * 0.14, 0.74, 0);
        cylinder(leg, 0, -0.27, 0, 0.105, 0.092, 0.53,
          eva ? (outfit === "pajamas" ? config.bottom : "#e8bda9") : config.bottom);
        ball(leg, 0, -0.59, 0.045, 0.128, 0.112, 0.19, config.shoes);
        ball(leg, 0, -0.663, 0.045, 0.128, 0.047, 0.19,
          config.shoes === "#30252b" ? "#221e25" : "#d7cabc");
        legs.push(leg);
      }

      if (eva) {
        cylinder(body, 0, dressed ? 0.66 : 0.77, 0,
          0.235, dressed ? 0.39 : 0.35, dressed ? 0.71 : 0.41,
          config.bottom, 18);
        if (!dressed) {
          cylinder(body, 0, 0.59, 0, 0.351, 0.354, 0.037, "#e1bba9", 18);
        }
      }

      cylinder(body, 0, 1.13, 0, 0.285, 0.29, 0.57, top);
      ball(body, 0, 1.34, 0, 0.29, 0.145, 0.21, top);
      cylinder(body, 0, 1.46, 0, 0.14, 0.15, 0.21, skin);

      if (eva && outfit === "cozy") {
        cylinder(body, 0, 1.43, 0, 0.201, 0.195, 0.115, "#741332", 18);
        for (let i = -4; i <= 4; i++) {
          const x = i * 0.047;
          const z = Math.sqrt(Math.max(0, 0.285 * 0.285 - x * x));
          cylinder(body, x, 1.105, z, 0.009, 0.009, 0.38, "#a82b4c", 5);
        }
      }

      if (coated) {
        for (const s of [-1, 1]) {
          const coat = ball(body, s * 0.238, 0.98, 0.015,
            0.14, 0.49, 0.258, config.sleeves);
          coat.rotation.z = s * 0.09;
          const lapel = block(body, s * 0.18, 1.24, 0.236,
            0.105, 0.36, 0.048, outfit === "pier" ? "#8d8661" : "#8b8563");
          lapel.rotation.z = s * 0.26;
        }
      }

      if (!eva) {
        if (config.hoodie) {
          ball(body, 0, 1.17, 0.172, 0.21, 0.304, 0.107, "#f3efe9");
          const hood = ring(body, 0, 1.4, -0.055, 0.232, 0.064, "#e6dfd4");
          hood.rotation.x = Math.PI / 2;
        }
        if (config.jacket) {
          for (const s of [-1, 1]) {
            const jacket = block(body, s * 0.211, 1.135, 0.197,
              0.105, 0.51, 0.084, "#192b48");
            jacket.rotation.z = s * 0.055;
            cylinder(body, s * 0.053, 1.31, 0.282,
              0.006, 0.006, 0.137, "#bcafa0", 5);
          }
        }
        if (config.tie) {
          const tie = block(body, 0, 1.19, 0.292, 0.065, 0.31, 0.025, "#801d3d");
          tie.rotation.z = Math.PI / 4;
          block(body, 0, 1.39, 0.292, 0.09, 0.07, 0.03, "#801d3d");
        }
      }

      for (const s of [-1, 1]) {
        const arm = group(body, s * 0.291, 1.32, 0);
        ball(arm, 0, -0.197, 0, 0.112, 0.266, 0.116, sleeves);
        cylinder(arm, 0, -0.385, 0, 0.091, 0.091, 0.086,
          eva ? sleeves : (config.hoodie ? "#e9e4dd" : sleeves));
        ball(arm, 0, -0.473, 0.009, 0.09, 0.107, 0.093, skin);
        arm.rotation.z = s * 0.11;
        arms.push(arm);
      }

      ball(head, 0, 0, 0, 0.414, 0.423, 0.386, skin);
      for (const s of [-1, 1]) {
        ball(head, s * 0.397, -0.025, 0, 0.073, 0.105, 0.069, skin);
        if (eva) ring(head, s * 0.423, -0.109, 0.052, 0.042, 0.009, "#e5bd78");
      }

      for (const s of [-1, 1]) {
        const eye = group(head, s * 0.149, 0.011, 0.363);
        ball(eye, 0, 0, 0, 0.036, 0.055, 0.022, "#2c2025");
        ball(eye, -0.009, 0.019, 0.019, 0.011, 0.013, 0.006, "#fff9ed", true);
        eyes.push(eye);
        const brow = ball(head, s * 0.146, 0.11, 0.348,
          0.064, 0.014, 0.012, hair);
        brow.rotation.z = s * 0.075;
        ball(head, s * 0.223, -0.079, 0.317, 0.063, 0.028, 0.015, blush);
        if (eva) {
          const lash = block(eye, s * 0.029, 0.031, 0.009,
            0.034, 0.009, 0.008, "#392329");
          lash.rotation.z = s * 0.52;
        }
      }

      const smile = mesh(head, geometry("torus", [0.047, 0.008, 5, 15, Math.PI]),
        "#8f4e4b", 0, -0.101, 0.377);
      smile.rotation.z = Math.PI;

      if (eva) {
        ball(head, 0, 0.034, -0.146, 0.469, 0.489, 0.4, hair);
        ball(head, 0, 0.273, -0.044, 0.443, 0.258, 0.39, hair);
        for (const s of [-1, 1]) {
          const strand = group(head, s * 0.342, 0.104, 0.019);
          ball(strand, s * 0.058, -0.182, -0.041, 0.123, 0.36, 0.201, hair);
          ball(strand, s * 0.065, -0.383, 0.012, 0.129, 0.192, 0.177, hairLight);
          const front = ball(strand, s * 0.008, -0.034, 0.203,
            0.061, 0.219, 0.075, hairLight);
          front.rotation.z = s * 0.165;
          strands.push(strand);
        }
        const fringe = ball(head, -0.134, 0.278, 0.238,
          0.265, 0.127, 0.113, hairLight);
        fringe.rotation.z = 0.28;
        const fringe2 = ball(head, 0.22, 0.271, 0.202,
          0.171, 0.146, 0.116, hair);
        fringe2.rotation.z = -0.44;
      } else {
        ball(head, 0, 0.213, -0.069, 0.431, 0.288, 0.407, hair);
        for (let i = 0; i < 7; i++) {
          const a = (i - 3) * 0.095;
          const h = 0.325 + Math.cos(a * 5) * 0.048;
          const lock = ball(head, a, h, 0.136, 0.135, 0.12 + i * 0.004, 0.189,
            i % 2 ? hair : hairLight);
          lock.rotation.z = -0.32;
          lock.rotation.y = -0.24;
        }
        for (const s of [-1, 1]) {
          ball(head, s * 0.365, 0.113, -0.025, 0.074, 0.166, 0.175, hair);
        }
      }

      if (config.glasses) {
        // Fine round frames keep Eva's eyes visible; no opaque sunglass lenses.
        for (const s of [-1, 1]) {
          const frame = ring(head, s * 0.147, 0.025, 0.394,
            0.078, 0.008, "#5a4038");
          frame.scale.y = 0.82;
          block(head, s * 0.272, 0.047, 0.285, 0.014, 0.012, 0.22, "#5a4038");
        }
        block(head, 0, 0.047, 0.394, 0.074, 0.012, 0.012, "#5a4038");
      }

      const flowers = bouquet(body, paletteIndex);
      flowers.position.set(0.16, 0.99, 0.408);
      flowers.rotation.x = 0.31;
      flowers.visible = false;
      root.scale.setScalar(eva ? 1 : 1.065);

      // Rigid parts are batched; eyes, limbs, hair pivots and bouquet stay animatable.
      mergeDirect(body);
      mergeDirect(head);
      [...legs, ...arms, ...strands, ...eyes].forEach(mergeDirect);

      function animate(t, options = {}) {
        const walk = options.walk || 0;
        const hug = options.hug || 0;
        const gift = options.gift || 0;
        const dance = options.dance || 0;
        const sit = options.sit || 0;
        const phase = eva ? 0.41 : 2.18;
        body.position.y = Math.sin(t * 2.2 + phase) * 0.009 +
          Math.abs(Math.sin(t * 8)) * walk * 0.042 +
          Math.abs(Math.sin(t * 3.6)) * dance * 0.065 - sit * 0.31;
        body.rotation.z = Math.sin(t * 1.7 + phase) * 0.008 +
          Math.sin(t * 3.6 + phase) * dance * 0.055;
        head.rotation.z = Math.sin(t * 1.16 + phase) * 0.024 +
          (eva ? 1 : -1) * hug * 0.12;
        head.rotation.y = Math.sin(t * 0.9 + phase) * 0.065;
        head.rotation.x = Math.sin(t * 1.8 + phase) * 0.021 + hug * 0.035;
        const blinkTime = (t + phase) % 4.65;
        const openness = blinkTime < 0.15
          ? 1 - Math.sin(blinkTime / 0.15 * Math.PI) * 0.96 : 1;
        eyes.forEach(eye => { eye.scale.y = openness * (1 - hug * 0.82); });
        legs.forEach((leg, i) => {
          leg.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.52 * walk * (1 - sit) - sit * 1.18;
        });
        arms.forEach((arm, i) => {
          const side = i === 0 ? -1 : 1;
          arm.rotation.x = -Math.sin(t * 8 + i * Math.PI) * 0.33 * walk -
            hug * 1.36 - gift * 0.92 - dance * 0.65;
          arm.rotation.z = side * (0.11 + hug * 0.19 + dance * 0.63) +
            Math.sin(t * 2 + phase) * 0.025;
        });
        strands.forEach((strand, i) => {
          strand.rotation.z = Math.sin(t * 1.9 + i) * 0.025;
        });
        flowers.visible = gift > 0.04;
        flowers.scale.setScalar(Math.max(0.01, gift));
        flowers.rotation.z = Math.sin(t * 1.7) * 0.05;
      }

      return { root, body, head, arms, legs, flowers, animate, outfit };
    }

    function release(root) {
      root.traverse(object => {
        if (object.geometry && ownedGeometries.has(object.geometry)) {
          object.geometry.dispose();
          ownedGeometries.delete(object.geometry);
        }
      });
      if (root.parent) root.parent.remove(root);
    }

    function dispose() {
      materials.forEach(m => m.dispose());
      geometries.forEach(g => g.dispose());
      ownedGeometries.forEach(g => g.dispose());
      materials.clear();
      geometries.clear();
      ownedGeometries.clear();
    }

    return {
      person, peony, bouquet, group, ball, block, cylinder, material,
      wardrobe, merge: mergeRecursive, release, dispose
    };
  }

  window.EvolaCharacters = { create: createCharacters };
})();
