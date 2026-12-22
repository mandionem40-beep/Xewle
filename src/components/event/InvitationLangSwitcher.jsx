import { Globe } from "lucide-react";
import { INVITATION_LANGS } from "@/lib/invitation-i18n";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function InvitationLangSwitcher() {
  const { lang, setLang } = useInvitation();

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-ivory/25 bg-plum-deep/40 p-1 backdrop-blur-md">
      <Globe className="ml-1.5 mr-0.5 size-3.5 text-gold" />
      {INVITATION_LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLang(item.code)}
          aria-pressed={lang === item.code}
          className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] transition ${
            lang === item.code ? "bg-gold text-plum-deep" : "text-ivory/70 hover:text-ivory"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}