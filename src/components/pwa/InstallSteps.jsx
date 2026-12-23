import { EllipsisVertical, Share, SquarePlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const STEPS = {
  ios: [
    { icon: Share, text: "Dans Safari, touchez le bouton Partager." },
    { icon: SquarePlus, text: "Choisissez « Sur l'écran d'accueil », puis Ajouter." },
  ],
  android: [
    { icon: EllipsisVertical, text: "Dans Chrome, ouvrez le menu en haut à droite." },
    { icon: SquarePlus, text: "Choisissez « Ajouter à l'écran d'accueil », puis Installer." },
  ],
};

export default function InstallSteps({ open, onOpenChange, mode }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[22rem] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-plum">Installer Xéwlé</DialogTitle>
          <DialogDescription>Deux gestes, et l'app s'ouvre depuis votre écran d'accueil.</DialogDescription>
        </DialogHeader>
        <ol className="space-y-3">
          {(STEPS[mode] ?? STEPS.android).map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-plum/5 p-3 text-[13px] text-plum">
              <span className="btn-plum grid size-10 shrink-0 place-items-center rounded-xl text-gold-soft">
                <Icon className="size-5" />
              </span>
              {text}
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
