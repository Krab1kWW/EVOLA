/* EVOLA — static rigid-mesh batching for the existing planet.
   Draw calls are reduced without replacing the planet or adding a render loop.
   Triangle ranges retain the original interactive targets after merging. */
(() => {
  "use strict";

  const T = window.THREE;
  if (!T || !window.EVOLA || typeof world === "undefined") return;

  const dynamic = new Set();
  const add = object => { if (object && object.isObject3D) dynamic.add(object); };
  const mark = (collection, key) => {
    if (typeof collection === "undefined" || !collection) return;
    collection.forEach(entry => add(key ? entry[key] : entry));
  };
  const optional = (name, value) => { if (typeof value !== "undefined") add(value); };

  // Directly transformed by the original/upgrade animation loops.
  optional("dog", typeof dog !== "undefined" ? dog : undefined);
  optional("dogHead", typeof dogHead !== "undefined" ? dogHead : undefined);
  optional("dogTail", typeof dogTail !== "undefined" ? dogTail : undefined);
  optional("catHead", typeof catHead !== "undefined" ? catHead : undefined);
  optional("catTail", typeof catTail !== "undefined" ? catTail : undefined);
  optional("duck", typeof duck !== "undefined" ? duck : undefined);
  optional("swingSeat", typeof swingSeat !== "undefined" ? swingSeat : undefined);
  optional("balloonOrbit", typeof balloonOrbit !== "undefined" ? balloonOrbit : undefined);
  optional("balloon", typeof balloon !== "undefined" ? balloon : undefined);
  optional("secretStar", typeof secretStar !== "undefined" ? secretStar : undefined);
  mark(typeof dogLegs !== "undefined" ? dogLegs : null);
  mark(typeof flowers !== "undefined" ? flowers : null, "g");
  mark(typeof extraFlowers !== "undefined" ? extraFlowers : null, "head");
  mark(typeof fallingPetals !== "undefined" ? fallingPetals : null, "mesh");
  mark(typeof clouds !== "undefined" ? clouds : null, "g");
  mark(typeof smoke !== "undefined" ? smoke : null);
  mark(typeof flames !== "undefined" ? flames : null);
  mark(typeof windows !== "undefined" ? windows : null);
  mark(typeof flies !== "undefined" ? flies : null, "orb");
  mark(typeof wishTags !== "undefined" ? wishTags : null, "g");
  if (typeof butterflies !== "undefined") {
    butterflies.forEach(entry => { add(entry.body); add(entry.left); add(entry.right); });
  }
  world.traverse(object => { if (object.userData.evolaDynamic) dynamic.add(object); });

  const removedGeometries = new Set();
  const optimizedGeometries = new Set();
  let batchCount = 0;

  function eligible(mesh) {
    return mesh.isMesh && !mesh.isInstancedMesh && !Array.isArray(mesh.material) &&
      mesh.material && !mesh.material.transparent && !mesh.material.map &&
      !mesh.material.vertexColors && mesh.geometry && mesh.geometry.attributes.position;
  }

  function nearestAction(object) {
    let current = object;
    while (current && current !== world) {
      if (current.userData.action) return current;
      current = current.parent;
    }
    return null;
  }

  function merge(root, entries) {
    const buckets = new Map();
    entries.forEach(entry => {
      const mesh = entry.mesh;
      if (!buckets.has(mesh.material)) buckets.set(mesh.material, []);
      buckets.get(mesh.material).push(entry);
    });
    const inverse = new T.Matrix4().copy(root.matrixWorld).invert();
    const local = new T.Matrix4();

    buckets.forEach((items, material) => {
      if (items.length < 2) return;
      const geometries = [];
      const ranges = [];
      let triangleOffset = 0;
      items.forEach(({ mesh, action }) => {
        const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        local.multiplyMatrices(inverse, mesh.matrixWorld);
        geometry.applyMatrix4(local);
        if (!geometry.attributes.normal) geometry.computeVertexNormals();
        geometries.push(geometry);
        const triangles = geometry.attributes.position.count / 3;
        if (action) ranges.push({ start: triangleOffset, end: triangleOffset + triangles, target: action });
        triangleOffset += triangles;
      });
      const merged = new T.BufferGeometry();
      ["position", "normal", "uv"].forEach(name => {
        if (!geometries.every(geometry => geometry.attributes[name])) return;
        const itemSize = geometries[0].attributes[name].itemSize;
        const length = geometries.reduce((sum, geometry) => sum + geometry.attributes[name].array.length, 0);
        const array = new Float32Array(length);
        let offset = 0;
        geometries.forEach(geometry => {
          array.set(geometry.attributes[name].array, offset);
          offset += geometry.attributes[name].array.length;
        });
        merged.setAttribute(name, new T.Float32BufferAttribute(array, itemSize));
      });
      merged.computeBoundingSphere();
      merged.computeBoundingBox();
      const combined = new T.Mesh(merged, material);
      combined.castShadow = items.some(({ mesh }) => mesh.castShadow) && !material.isMeshBasicMaterial;
      combined.receiveShadow = items.some(({ mesh }) => mesh.receiveShadow) && !material.isMeshBasicMaterial;
      combined.userData.evolaOptimized = true;
      if (ranges.length) combined.userData.evolaHitRanges = ranges;
      items.forEach(({ mesh }) => {
        removedGeometries.add(mesh.geometry);
        mesh.parent.remove(mesh);
      });
      geometries.forEach(geometry => geometry.dispose());
      root.add(combined);
      optimizedGeometries.add(merged);
      batchCount++;
    });
  }

  // Batch inside an animated pivot while retaining that pivot and its transform.
  function optimizeLocal(root) {
    if (!root.isGroup) return;
    root.updateWorldMatrix(true, true);
    const entries = [];
    const nested = [];
    function visit(object, action) {
      if (object !== root && dynamic.has(object)) { nested.push(object); return; }
      const nextAction = object.userData.action ? object : action;
      if (eligible(object)) entries.push({ mesh: object, action: nextAction });
      object.children.forEach(child => visit(child, nextAction));
    }
    const inherited = nearestAction(root);
    root.children.forEach(child => visit(child, root.userData.action ? root : inherited));
    merge(root, entries);
    nested.forEach(object => optimizeLocal(object));
  }

  world.updateWorldMatrix(true, true);
  [...dynamic].forEach(object => optimizeLocal(object));

  // Merge static geometry across decorative groups. Each triangle range points
  // back to its original action target, so picking continues to work.
  world.updateWorldMatrix(true, true);
  const entries = [];
  function collect(object, action) {
    if (object !== world && dynamic.has(object)) return;
    const nextAction = object.userData.action ? object : action;
    if (eligible(object)) entries.push({ mesh: object, action: nextAction });
    object.children.forEach(child => collect(child, nextAction));
  }
  world.children.forEach(child => collect(child, null));
  merge(world, entries);

  const retained = new Set();
  world.traverse(object => { if (object.geometry) retained.add(object.geometry); });
  removedGeometries.forEach(geometry => { if (!retained.has(geometry)) geometry.dispose(); });

  EVOLA.world.optimize = { batches: batchCount, optimizedGeometries, dynamic };
  window.dispatchEvent(new CustomEvent("evola:planet-optimized", { detail: { batches: batchCount } }));
})();
