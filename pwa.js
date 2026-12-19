/* Register offline support only where service workers are allowed. */
(() => {
  "use strict";
  let deferredInstall = null;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstall = event;
    window.dispatchEvent(new CustomEvent("evola:pwa-installable"));
  });

  window.EVOLA.install = async () => {
    if (!deferredInstall) return false;
    deferredInstall.prompt();
    const choice = await deferredInstall.userChoice;
    deferredInstall = null;
    return choice.outcome === "accepted";
  };

  window.addEventListener("load", () => {
    const local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!("serviceWorker" in navigator) || (location.protocol !== "https:" && !local)) return;
    navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
      .then(registration => {
        window.dispatchEvent(new CustomEvent("evola:pwa-ready", { detail: { registration } }));
      })
      .catch(error => console.warn("EVOLA: offline registration failed", error));
  });
})();
