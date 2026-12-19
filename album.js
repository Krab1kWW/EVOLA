/* EVOLA — локальный альбом «Мы». Изображения хранятся только в IndexedDB. */
(() => {
  "use strict";

  const DB_NAME = "evola-local-album";
  const STORE = "photos";
  let dbPromise = null;
  let memory = [];
  let memoryId = 1;
  let available = true;
  let objectUrls = new Set();

  function openDatabase() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
          store.createIndex("created", "created");
          store.createIndex("kind", "kind");
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error("IndexedDB error"));
      request.onblocked = () => reject(new Error("IndexedDB blocked"));
    }).catch(error => {
      available = false;
      console.warn("EVOLA: альбом будет доступен только до перезагрузки.", error);
      throw error;
    });
    return dbPromise;
  }

  function request(mode, operation) {
    return openDatabase().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let result;
      try { result = operation(store); }
      catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(result && typeof result === "object" && "result" in result ? result.result : result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    }));
  }

  function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  function loadImage(blob) {
    if (window.createImageBitmap) {
      return createImageBitmap(blob).catch(() => fallbackImage(blob));
    }
    return fallbackImage(blob);
  }
  function fallbackImage(blob) {
    return blobToDataURL(blob).then(url => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Не удалось прочитать изображение"));
      image.src = url;
    }));
  }
  function canvasBlob(canvas, type = "image/jpeg") {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image encoding failed")), type, .87);
    });
  }

  async function normalize(blob) {
    if (!blob || !(blob instanceof Blob) || !blob.type.startsWith("image/")) {
      throw new Error("Нужен файл изображения.");
    }
    if (blob.size > 20000000) throw new Error("Фотография больше 20 МБ.");
    const image = await loadImage(blob);
    const sourceWidth = image.width || image.naturalWidth;
    const sourceHeight = image.height || image.naturalHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("Пустое изображение.");
    const scale = Math.min(1, 1600 / Math.max(sourceWidth, sourceHeight), Math.sqrt(2600000 / (sourceWidth * sourceHeight)));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff5e9";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
    if (image.close) image.close();
    const normalized = await canvasBlob(canvas, blob.type === "image/png" ? "image/png" : "image/jpeg");
    return { blob: normalized, width, height };
  }

  function cleanMeta(meta = {}) {
    const allowedKinds = new Set(["planet", "pier", "hug", "dance", "picnic", "zero", "bouquet", "user", "walk", "received", "arrived", "intro", "together"]);
    return {
      title: String(meta.title || "Наш момент").slice(0, 100),
      caption: String(meta.caption || "").slice(0, 500),
      kind: allowedKinds.has(meta.kind) ? meta.kind : "user",
      created: Number.isFinite(meta.created) ? meta.created : Date.now()
    };
  }

  async function add(blob, meta = {}) {
    const image = await normalize(blob);
    const record = Object.assign(cleanMeta(meta), image, { volatile: false });
    try {
      const id = await request("readwrite", store => store.add(record));
      record.id = id;
    } catch (error) {
      record.id = Date.now() * 1000 + (memoryId++ % 1000);
      record.volatile = true;
      memory.push(record);
      console.warn("EVOLA: снимок сохранён только в памяти вкладки.", error);
    }
    window.dispatchEvent(new CustomEvent("evola:album-change", { detail: { action: "add", id: record.id } }));
    return record;
  }

  async function list() {
    try {
      const records = await request("readonly", store => store.getAll());
      return (records || []).sort((a, b) => a.created - b.created);
    } catch {
      return [...memory].sort((a, b) => a.created - b.created);
    }
  }
  async function get(id) {
    try { return await request("readonly", store => store.get(id)); }
    catch { return memory.find(record => record.id === id) || null; }
  }
  async function remove(id) {
    try { await request("readwrite", store => store.delete(id)); }
    catch { memory = memory.filter(record => record.id !== id); }
    window.dispatchEvent(new CustomEvent("evola:album-change", { detail: { action: "remove", id } }));
  }
  async function update(id, patch = {}) {
    const record = await get(id);
    if (!record) throw new Error("Фотография не найдена.");
    record.caption = String(patch.caption || "").slice(0, 500);
    record.title = String(patch.title || record.title).slice(0, 100);
    try { await request("readwrite", store => store.put(record)); }
    catch {
      const index = memory.findIndex(item => item.id === id);
      if (index >= 0) memory[index] = record;
    }
    window.dispatchEvent(new CustomEvent("evola:album-change", { detail: { action: "update", id } }));
    return record;
  }

  function cleanupUrls() {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls.clear();
  }
  function imageUrl(blob) {
    const url = URL.createObjectURL(blob);
    objectUrls.add(url);
    return url;
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, className, handler) {
    const node = element("button", className, label);
    node.type = "button";
    node.onclick = handler;
    return node;
  }

  async function exportAlbum() {
    const records = await list();
    if (!records.length) throw new Error("В альбоме пока нет фотографий.");
    const photos = [];
    for (const record of records) {
      photos.push({
        title: record.title, caption: record.caption, kind: record.kind,
        created: record.created, width: record.width, height: record.height,
        type: record.blob.type, data: await blobToDataURL(record.blob)
      });
    }
    const payload = { application: "EVOLA_ALBUM", version: 1, exportedAt: new Date().toISOString(), photos };
    EVOLA.utils.downloadBlob(new Blob([JSON.stringify(payload)], { type: "application/json" }),
      `EVOLA-album-${new Date().toISOString().slice(0, 10)}.json`);
    return photos.length;
  }

  async function open() {
    cleanupUrls();
    openModal(`
      <div class="album-cover">
        <div class="album-cover-heart">♡</div>
        <div class="album-cover-title">Мы.</div>
        <div class="album-cover-names">Димочка &amp; Евочка</div>
        <div class="album-cover-date">23.11.2026</div>
      </div>
      <div id="albumContent" class="album-content" aria-live="polite">
        <p>Открываем альбом…</p>
      </div>
      <div class="album-toolbar">
        <button type="button" id="albumUpload" class="evo-secondary">Добавить фотографию</button>
        <button type="button" id="albumExport" class="evo-secondary">Экспорт альбома</button>
      </div>
      <input type="file" id="albumFile" accept="image/*" multiple hidden>
      <p class="evo-quiet album-local-note">Фотографии остаются только в этом браузере и никуда не отправляются.</p>
    `);

    const content = document.getElementById("albumContent");
    const fileInput = document.getElementById("albumFile");
    document.getElementById("albumUpload").onclick = () => fileInput.click();
    document.getElementById("albumExport").onclick = async () => {
      try {
        const count = await exportAlbum();
        toast(`Альбом экспортирован: ${count} фото.`, 2600);
      } catch (error) { toast(error.message || "Не удалось экспортировать альбом."); }
    };
    fileInput.onchange = async () => {
      const files = [...fileInput.files].slice(0, 6);
      if (!files.length) return;
      content.textContent = "Сохраняем фотографии…";
      let added = 0;
      for (const file of files) {
        try {
          await add(file, {
            title: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Наша фотография",
            caption: "Здесь однажды появимся настоящие мы.",
            kind: "user"
          });
          added++;
        } catch (error) { toast(error.message || "Эту фотографию не удалось добавить."); }
      }
      fileInput.value = "";
      toast(added ? `Добавлено фотографий: ${added}` : "Фотографии не добавлены.");
      renderGallery();
    };
    await renderGallery();
  }

  async function renderGallery() {
    const content = document.getElementById("albumContent");
    if (!content) return;
    const records = await list();
    if (!document.getElementById("albumContent")) return;
    cleanupUrls();
    content.replaceChildren();

    if (!available || records.some(record => record.volatile)) {
      content.appendChild(element("p", "evo-quiet", "Часть снимков доступна только до перезагрузки: IndexedDB сейчас недоступен."));
    }
    if (!records.length) {
      const empty = element("div", "album-empty");
      empty.appendChild(element("div", "album-empty-symbol", "✧"));
      empty.appendChild(element("h3", "", "Здесь появятся наши моменты."));
      empty.appendChild(element("p", "", "Сделай снимок на планете или на Тихой пристани — он автоматически попадёт сюда."));
      content.appendChild(empty);
    } else {
      const grid = element("div", "album-grid");
      records.forEach((record, index) => {
        const card = button("", "album-photo-card", () => showPhoto(index));
        const image = element("img");
        image.src = imageUrl(record.blob);
        image.alt = record.title;
        image.loading = "lazy";
        card.appendChild(image);
        card.appendChild(element("span", "", record.title));
        grid.appendChild(card);
      });
      content.appendChild(grid);
    }

    const lastPage = element("div", "album-last-page");
    lastPage.appendChild(element("div", "album-empty-frame", "♡"));
    lastPage.appendChild(element("h3", "", "Здесь однажды появимся настоящие мы."));
    lastPage.appendChild(button("Добавить настоящую фотографию", "evo-secondary", () => {
      const input = document.getElementById("albumFile");
      if (input) input.click();
    }));
    content.appendChild(lastPage);
  }

  async function showPhoto(index) {
    const content = document.getElementById("albumContent");
    if (!content) return;
    const records = await list();
    if (!records.length) { renderGallery(); return; }
    index = (index + records.length) % records.length;
    const record = records[index];
    cleanupUrls();
    content.replaceChildren();

    const viewer = element("div", "album-viewer");
    const image = element("img", "album-full-photo");
    image.src = imageUrl(record.blob);
    image.alt = record.title;
    viewer.appendChild(image);
    viewer.appendChild(element("h3", "", record.title));
    const caption = element("textarea", "evo-note album-caption");
    caption.value = record.caption;
    caption.maxLength = 500;
    caption.setAttribute("aria-label", "Подпись к фотографии");
    viewer.appendChild(caption);

    const nav = element("div", "album-viewer-nav");
    nav.appendChild(button("←", "album-round", () => showPhoto(index - 1)));
    nav.appendChild(element("span", "", `${index + 1} / ${records.length}`));
    nav.appendChild(button("→", "album-round", () => showPhoto(index + 1)));
    viewer.appendChild(nav);

    const tools = element("div", "album-photo-tools");
    tools.appendChild(button("Сохранить подпись", "evo-secondary", async () => {
      await update(record.id, { caption: caption.value, title: record.title });
      toast("Подпись сохранена.");
    }));
    tools.appendChild(button("Скачать", "evo-secondary", () => {
      const extension = record.blob.type === "image/png" ? "png" : "jpg";
      EVOLA.utils.downloadBlob(record.blob, `EVOLA-${record.kind}-${record.id}.${extension}`);
    }));
    tools.appendChild(button("Удалить", "evo-secondary album-delete", async () => {
      if (!window.confirm("Удалить эту фотографию из альбома?")) return;
      await remove(record.id);
      toast("Фотография удалена.");
      renderGallery();
    }));
    tools.appendChild(button("Все страницы", "evo-secondary", renderGallery));
    viewer.appendChild(tools);
    content.appendChild(viewer);
  }

  window.addEventListener("evola:modal-close", cleanupUrls);
  window.addEventListener("evola:modal-open", () => {
    if (!document.getElementById("albumContent")) cleanupUrls();
  });

  EVOLA.album = Object.assign(EVOLA.album || {}, {
    add, list, get, remove, update, open,
    export: exportAlbum,
    get available() { return available; }
  });
})();
