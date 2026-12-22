import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { INVITATION_STORAGE_KEY, translate } from "@/lib/invitation-i18n";

const InvitationLangContext = createContext(null);

const fallback = {
  lang: "fr",
  setLang: () => {},
  t: (key, vars) => translate("fr", key, vars),
};

export const useInvitation = () => useContext(InvitationLangContext) ?? fallback;

export default function InvitationLangProvider({ kind, children }) {
  const [lang, setLang] = useState("fr");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(INVITATION_STORAGE_KEY);
      if (stored) setLang(stored);
    } catch (error) {
      /* stockage local indisponible */
    }
  }, []);

  const change = useCallback((next) => {
    setLang(next);
    try {
      window.localStorage.setItem(INVITATION_STORAGE_KEY, next);
    } catch (error) {
      /* stockage local indisponible */
    }
  }, []);

  const value = useMemo(
    () => ({ lang, setLang: change, t: (key, vars) => translate(lang, key, vars, kind) }),
    [lang, change, kind],
  );

  return (
    <InvitationLangContext.Provider value={value}>{children}</InvitationLangContext.Provider>
  );
}