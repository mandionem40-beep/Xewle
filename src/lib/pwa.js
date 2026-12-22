import { useEffect, useState } from "react";

const CHANGE = "xewle:install";

// Chrome propose l'installation avant que React soit prêt : ce script, posé dans le document,
// garde la proposition pour que le bouton « Installer » la déclenche d'un seul geste.
export const INSTALL_CAPTURE = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__xewleInstall=e;dispatchEvent(new Event("${CHANGE}"))});addEventListener("appinstalled",function(){window.__xewleInstall=null;window.__xewleInstalled=true;dispatchEvent(new Event("${CHANGE}"))})`;

function readMode() {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone || window.__xewleInstalled) return "installed";
  if (window.__xewleInstall) return "prompt";
  const agent = window.navigator.userAgent;
  const isIpad = /Macintosh/.test(agent) && window.navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(agent) || isIpad) return "ios";
  return /Android/.test(agent) ? "android" : "unsupported";
}

// "prompt" : installation directe. "ios" / "android" : étapes à suivre dans le navigateur.
export function usePwaInstall() {
  const [mode, setMode] = useState("unknown");

  useEffect(() => {
    const update = () => setMode(readMode());
    update();
    window.addEventListener(CHANGE, update);
    return () => window.removeEventListener(CHANGE, update);
  }, []);

  const install = async () => {
    const proposal = window.__xewleInstall;
    if (!proposal) return;
    window.__xewleInstall = null;
    await proposal.prompt();
    await proposal.userChoice;
    setMode(readMode());
  };

  return { mode, install, available: ["prompt", "ios", "android"].includes(mode) };
}

export function useServiceWorker() {
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);
}
