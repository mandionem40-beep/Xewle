import { useState } from "react";
import { Download } from "lucide-react";
import { usePwaInstall } from "@/lib/pwa";
import InstallSteps from "@/components/pwa/InstallSteps";

export default function InstallButton({ className = "", label = "Installer l'app" }) {
  const { mode, install, available } = usePwaInstall();
  const [open, setOpen] = useState(false);

  if (!available) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => (mode === "prompt" ? install() : setOpen(true))}
        className={className}
      >
        <Download className="size-4 shrink-0" />
        {label}
      </button>
      <InstallSteps open={open} onOpenChange={setOpen} mode={mode} />
    </>
  );
}
