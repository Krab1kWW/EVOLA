/* EVOLA — shared local-only state, storage and events. No backend. */
(() => {
  "use strict";

  const PREFIX = "evola_";
  const listeners = new Map();
  const existing = window.EVOLA && typeof window.EVOLA === "object" ? window.EVOLA : {};

  const events = {
    on(name, handler) {
      if (typeof handler !== "function") return () => {};
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(handler);
      return () => events.off(name, handler);
    },
    off(name, handler) {
      const group = listeners.get(name);
      if (!group) return;
      group.delete(handler);
      if (!group.size) listeners.delete(name);
    },
    emit(name, detail) {
      const group = listeners.get(name);
      if (!group) return;
      [...group].forEach(handler => {
        try { handler(detail); }
        catch (error) { console.error("EVOLA event " + name, error); }
      });
    }
  };

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  }
  function set(key, value) {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,80}$/.test(key)) return false;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      events.emit("storage-change", { key, value });
      return true;
    } catch (error) {
      console.warn("EVOLA: не удалось сохранить", key, error);
      return false;
    }
  }
  function remove(key) {
    try { localStorage.removeItem(PREFIX + key); return true; }
    catch { return false; }
  }
  function entries() {
    const result = Object.create(null);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const fullKey = localStorage.key(i);
        if (!fullKey || !fullKey.startsWith(PREFIX)) continue;
        const key = fullKey.slice(PREFIX.length);
        if (key === "importBackup") continue;
        const raw = localStorage.getItem(fullKey);
        try { result[key] = JSON.parse(raw); }
        catch { result[key] = raw; }
      }
    } catch (error) { console.warn("EVOLA storage", error); }
    return result;
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
  function exportProgress() {
    const payload = {
      application: "EVOLA",
      version: 4,
      exportedAt: new Date().toISOString(),
      data: entries()
    };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
      `EVOLA-progress-${new Date().toISOString().slice(0, 10)}.json`);
    return payload;
  }
  async function importProgress(file) {
    if (!file || file.size > 2000000) throw new Error("Файл слишком большой или не выбран.");
    const parsed = JSON.parse(await file.text());
    if (!parsed || parsed.application !== "EVOLA" || !parsed.data ||
        typeof parsed.data !== "object" || Array.isArray(parsed.data)) {
      throw new Error("Это не файл сохранения EVOLA.");
    }
    const keys = Object.keys(parsed.data);
    if (keys.length > 150) throw new Error("Слишком много ключей в сохранении.");
    keys.forEach(key => {
      if (!/^[A-Za-z][A-Za-z0-9_-]{0,80}$/.test(key) ||
          ["__proto__", "prototype", "constructor", "importBackup"].includes(key)) {
        throw new Error("Некорректный ключ сохранения.");
      }
    });
    const before = entries();
    if (!set("importBackup", { date: new Date().toISOString(), data: before })) {
      throw new Error("Не удалось создать резервную копию. Импорт отменён.");
    }
    let applied = 0;
    try {
      keys.forEach(key => {
        if (!set(key, parsed.data[key])) throw new Error("Не удалось записать ключ " + key);
        applied++;
      });
    } catch (error) {
      // Roll back only keys touched by this import; never clear unrelated saves.
      keys.forEach(key => {
        if (Object.prototype.hasOwnProperty.call(before, key)) set(key, before[key]);
        else remove(key);
      });
      throw new Error("Импорт отменён: хранилище недоступно или переполнено. Предыдущие сохранения восстановлены.");
    }
    events.emit("progress-imported", { count: applied });
    return applied;
  }

  const state = {
    worldSuspended: false,
    scene: "planet",
    get options() { return get("definitiveOptions", {}); }
  };

  function setWorldSuspended(value, scene = "planet") {
    state.worldSuspended = !!value;
    state.scene = value ? scene : "planet";
    document.body.classList.toggle("evola-scene-open", !!value);
    if (value && typeof points !== "undefined" && points && typeof points.clear === "function") {
      points.clear();
    }
    events.emit("world-suspension", { suspended: !!value, scene: state.scene });
  }

  window.addEventListener("evola:together-open", () => setWorldSuspended(true, "together"));
  window.addEventListener("evola:together-close", () => setWorldSuspended(false));

  const api = Object.assign(existing, {
    version: "4.0",
    state,
    events,
    storage: { get, set, remove, entries, exportProgress, importProgress, prefix: PREFIX },
    utils: { downloadBlob },
    ui: {
      toast: text => { if (typeof toast === "function") toast(text); },
      openModal: html => { if (typeof openModal === "function") openModal(html); },
      closeModal: () => { if (typeof closeModal === "function") closeModal(); }
    },
    world: {
      get renderer() { return typeof renderer !== "undefined" ? renderer : null; },
      get scene() { return typeof scene !== "undefined" ? scene : null; },
      get camera() { return typeof camera !== "undefined" ? camera : null; },
      get root() { return typeof world !== "undefined" ? world : null; },
      get planet() { return typeof planet !== "undefined" ? planet : null; },
      get metrics() {
        if (typeof renderer === "undefined" || !renderer) return null;
        return {
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          pixelRatio: renderer.getPixelRatio()
        };
      },
      setSuspended: setWorldSuspended
    },
    camera: {
      get yaw() { return typeof yaw !== "undefined" ? yaw : 0; },
      get elevation() { return typeof elevation !== "undefined" ? elevation : 0; },
      get zoom() { return typeof zoom !== "undefined" ? zoom : 1; }
    },
    audio: existing.audio || {},
    weather: existing.weather || {},
    pets: existing.pets || {},
    characters: existing.characters || {},
    together: existing.together || {},
    album: existing.album || {},
    garden: existing.garden || {}
  });

  window.EVOLA = api;
})();
