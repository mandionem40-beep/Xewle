import { toast } from "sonner";

export async function copyText(text, success) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(success);
    return true;
  } catch {
    toast.error("La copie a échoué. Appuyez longuement sur le texte pour le copier.");
    return false;
  }
}
