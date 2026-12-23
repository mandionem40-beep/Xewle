import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import Logo from "@/components/brand/Logo";
import InstallButton from "@/components/pwa/InstallButton";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { to: "/", hash: "fonctionnalites", label: "Fonctionnalités" },
  { to: "/", hash: "exemples", label: "Exemples" },
  { to: "/tarifs", label: "Tarifs" },
  { to: "/", hash: "etapes", label: "Comment ça marche" },
  { to: "/", hash: "faq", label: "Questions" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const close = () => setOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5">
        <div className={`glass mx-auto max-w-6xl p-1.5 pl-3 ${open ? "rounded-[1.75rem]" : "rounded-full"}`}>
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="flex min-w-0 items-center gap-2" onClick={close}>
              <Logo title="" className="size-9 shrink-0 min-[360px]:size-10" />
              <span className="truncate font-display text-xl font-semibold min-[360px]:text-2xl tracking-tight text-plum">Xéwlé</span>
            </Link>

            <nav className="hidden items-center gap-7 text-[13px] text-plum/70 lg:flex">
              {NAV.map((item) => (
                <Link key={item.label} to={item.to} hash={item.hash} className="transition hover:text-plum">
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                to={isAuthenticated ? "/dashboard" : "/login"}
                className="btn-glass inline-flex h-11 items-center whitespace-nowrap rounded-full border border-plum/10 px-3 min-[360px]:px-4 text-[13px] font-medium text-plum"
              >
                {isAuthenticated ? "Mon espace" : "Se connecter"}
              </Link>
              <Link
                to="/evenements/nouveau"
                className="btn-plum hidden h-11 items-center rounded-full px-5 text-[13px] font-medium text-ivory sm:inline-flex"
              >
                Créer un événement
              </Link>
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-label="Menu"
                className="grid size-11 place-items-center rounded-full text-plum transition active:scale-90 lg:hidden"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>

          {open ? (
            <nav className="animate-fade-up flex flex-col px-1 pb-3 pt-2 lg:hidden">
              {NAV.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  hash={item.hash}
                  onClick={close}
                  className="border-b border-plum/10 py-3.5 text-[15px] text-plum"
                >
                  {item.label}
                </Link>
              ))}
              <InstallButton className="btn-gold mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-gold text-[14px] font-medium text-plum-deep" />
            </nav>
          ) : null}
        </div>
      </header>
    </>
  );
}
