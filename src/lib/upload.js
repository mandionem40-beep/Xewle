import { supabase } from "@/lib/supabase";

const MAX_SIDE = 1600;

// Une photo de téléphone pèse souvent 4 à 8 Mo : on la réduit avant l'envoi. En cas d'échec, l'original part tel quel.
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400_000) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function uploadImage(file) {
  const photo = await shrink(file);
  const extension = EXTENSIONS[photo.type];
  if (!extension) throw new Error("Choisissez une photo JPG, PNG ou WebP.");
  const { data } = await supabase().auth.getSession();
  if (!data.session) throw new Error("Reconnectez-vous pour ajouter une photo.");
  const bucket = supabase().storage.from("photos");
  const path = `${data.session.user.id}/${crypto.randomUUID()}.${extension}`;
  const { error } = await bucket.upload(path, photo, { contentType: photo.type, cacheControl: "31536000" });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
