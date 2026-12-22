import { CircleUserRound, LayoutDashboard, Plus, ScanLine, Tag } from "lucide-react";
import MobileNav from "@/components/nav/MobileNav";
import { useAuth } from "@/lib/AuthContext";

// La barre n'existe que pour une personne connectée.
export default function OrganizerNav() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return null;
  return (
    <MobileNav
      action={{ to: "/evenements/nouveau", label: "Créer un événement", icon: Plus }}
      items={[
        { to: "/dashboard", label: "Espace", icon: LayoutDashboard },
        { to: "/verifier", label: "Scanner", icon: ScanLine },
        { to: "/tarifs", label: "Tarifs", icon: Tag },
        { to: "/profil", label: "Profil", icon: CircleUserRound },
      ]}
    />
  );
}
