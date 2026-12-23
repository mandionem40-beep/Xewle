import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Logo from "@/components/brand/Logo";
import InstallButton from "@/components/pwa/InstallButton";
import { usePwaInstall } from "@/lib/pwa";

const DISMISSED_KEY = "xewle.install.dismissed";

export default function InstallBanner() {
  const { available } = usePwaInstall();
  const [hidden, setHidden] = useState(true);

  useEffect(() => setHidden(window.localStorage.getItem(DISMISSED_KEY) === "1"), []);

  if (!available || hidden) return null;

  const dismiss = () => {
    window.localStorage.setItem(DISMISSED_KEY, "1");
    setHidden(true);
  };

  return (
    <aside className="surface-card mb-6 flex items-center gap-3 rounded-3xl p-3">
      <Logo className="size-11 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-plum">Xéwlé sur votre écran d'accueil</p>
        <p className="truncate text-[11px] text-plum/60">Plein écran, scanner à portée de main</p>
      </div>
      <InstallButton
        label="Installer"
        className="btn-plum inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[12px] font-medium text-ivory"
      />
      <button type="button" onClick={dismiss} aria-label="Masquer" className="grid size-9 shrink-0 place-items-center text-plum/50">
        <X className="size-4" />
      </button>
    </aside>
  );
}
