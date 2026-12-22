import { Lock, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const PASSWORD_MIN = 8;

function Field({ id, label, icon: Icon, aside, onChange, ...props }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input id={id} onChange={(event) => onChange(event.target.value)} className="h-12 pl-10" required {...props} />
      </div>
    </div>
  );
}

export const EmailField = (props) => (
  <Field label="E-mail" icon={Mail} type="email" autoComplete="email" placeholder="vous@exemple.com" {...props} />
);

export const PasswordField = (props) => (
  <Field label="Mot de passe" icon={Lock} type="password" placeholder="••••••••" {...props} />
);

export function newPasswordError(password, confirm) {
  if (password.length < PASSWORD_MIN) return `Choisissez un mot de passe d'au moins ${PASSWORD_MIN} caractères.`;
  if (password !== confirm) return "Les deux mots de passe sont différents.";
  return "";
}
