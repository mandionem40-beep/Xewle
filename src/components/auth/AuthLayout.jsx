import { Link } from "@tanstack/react-router";
import Logo from "@/components/brand/Logo";

// Le cadre commun des pages de compte.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="paper grain grain-soft flex min-h-screen justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-plum sm:items-center">
      <div className="relative w-full max-w-md">
        <Link to="/" aria-label="Accueil Xéwlé" className="mx-auto flex w-fit flex-col items-center gap-2">
          <Logo className="size-20 rounded-[1.35rem] shadow-[0_18px_36px_-18px_rgba(74,21,48,0.7)]" />
          <span className="font-display text-3xl font-semibold">Xéwlé</span>
        </Link>
        <div className="mb-6 mt-7 text-center">
          <h1 className="font-display text-[2rem] leading-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-[14px] text-plum/65">{subtitle}</p>}
        </div>
        <div className="surface-card rounded-3xl p-5 sm:p-8">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-plum/65">{footer}</p>}
      </div>
    </div>
  );
}
