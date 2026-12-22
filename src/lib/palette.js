// Palette conseillée selon le type d'événement, accordée à la photo quand il y en a une.
export const PALETTE_BY_TYPE = {
  mariage: { primary: "#5B1A3A", accent: "#D4AF61", surface: "#F7F1E6", label: "Prune & or" },
  ceremonie: { primary: "#4A1530", accent: "#D4AF61", surface: "#F7F1E6", label: "Prune profond" },
  bapteme: { primary: "#33556B", accent: "#C2A57A", surface: "#F1F6F8", label: "Bleu doux" },
  anniversaire: { primary: "#4E2A63", accent: "#E39B4D", surface: "#FCF5E9", label: "Violet festif" },
  concert: { primary: "#3B0A4F", accent: "#F0B429", surface: "#FBF3FF", label: "Nuit électrique" },
  match: { primary: "#7A1220", accent: "#DCAE4E", surface: "#F8F2E7", label: "Stade" },
  kermesse: { primary: "#0F4C81", accent: "#EFA13C", surface: "#FFF8EA", label: "Kermesse" },
  soiree: { primary: "#1B1033", accent: "#D4AF61", surface: "#F4EFE6", label: "Nuit indigo" },
  association: { primary: "#3E2A56", accent: "#D4AF61", surface: "#F7F1E6", label: "Association" },
  coaching: { primary: "#1F2933", accent: "#C8A45C", surface: "#F6F4EF", label: "Sobre" },
  entrepreneuriat: { primary: "#1F2933", accent: "#C8A45C", surface: "#F6F4EF", label: "Pro" },
  ndogou: { primary: "#12304A", accent: "#E0B252", surface: "#F6F3EA", label: "Nuit de Ramadan" },
  conference: { primary: "#174A38", accent: "#D9B45B", surface: "#F3F6EE", label: "Vert solidaire" },
  journee_culturelle: { primary: "#0F4C81", accent: "#EFA13C", surface: "#FFF8EA", label: "École en fête" },
  projet_ecole: { primary: "#0F4C81", accent: "#EFA13C", surface: "#FFF8EA", label: "École" },
  action_association: { primary: "#174A38", accent: "#D9B45B", surface: "#F3F6EE", label: "Vert solidaire" },
  autre: { primary: "#5B1A3A", accent: "#D4AF61", surface: "#F7F1E6", label: "Prune & or" },
};

const hex = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const channel = (n) => {
    const k = (n + h * 12) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

function load(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

// Teinte dominante de la photo : chaque pixel compte selon sa saturation, les gris ne comptent pas.
async function dominantHue(url) {
  const image = await load(url);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, 48, 48);
  const { data } = context.getImageData(0, 0, 48, 48);
  const weights = new Array(24).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
    const max = Math.max(r, g, b);
    const range = max - Math.min(r, g, b);
    if (range < 0.12) continue;
    const hue = max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
    weights[Math.floor(hue * 4) % 24] += range;
  }
  const best = Math.max(...weights);
  return best > 12 ? (weights.indexOf(best) + 0.5) / 24 : null;
}

export async function suggestPalette({ eventType, coverImage }) {
  const base = PALETTE_BY_TYPE[eventType] ?? PALETTE_BY_TYPE.autre;
  if (!coverImage) return { palette: base, fromPhoto: false };
  try {
    const hue = await dominantHue(coverImage);
    if (hue === null) return { palette: base, fromPhoto: false };
    return {
      palette: { primary: hex(hue, 0.52, 0.21), accent: base.accent, surface: hex(hue, 0.35, 0.96), label: "Couleurs de la photo" },
      fromPhoto: true,
    };
  } catch {
    return { palette: base, fromPhoto: false };
  }
}
