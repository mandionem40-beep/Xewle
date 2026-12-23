import { useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const PASSWORD_MIN = 8;

function Field({ id, label, icon: Icon, aside, trailing, onChange, ...props }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input id={id} onChange={(event) => onChange(event.target.value)} className={`h-12 pl-10 ${trailing ? "pr-12" : ""}`} required {...props} />
        {trailing}
      </div>
    </div>
  );
}

export const EmailField = (props) => (
  <Field label="E-mail" icon={Mail} type="email" autoComplete="email" placeholder="vous@exemple.com" {...props} />
);

export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field
      label="Mot de passe"
      icon={Lock}
      type={visible ? "text" : "password"}
      placeholder="••••••••"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-controls={props.id}
          className="absolute right-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-plum/60 transition hover:text-plum active:scale-90"
        >
          <Icon className="size-[1.15rem]" />
        </button>
      }
      {...props}
    />
  );
}

export function newPasswordError(password, confirm) {
  if (password.length < PASSWORD_MIN) return `Choisissez un mot de passe d'au moins ${PASSWORD_MIN} caractères.`;
  if (password !== confirm) return "Les deux mots de passe sont différents.";
  return "";
}
