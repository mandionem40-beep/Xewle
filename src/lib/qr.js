import { encode } from "uqr";

const INK = "#4A1530";
const slugify = (text) =>
  String(text || "xewle").normalize("NFD").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60);

// QR dessiné sur place : aucun code de billet ne part chez un service extérieur.
export function qrImage(text) {
  const { size, data } = encode(text, { ecc: "M", border: 2 });
  let path = "";
  data.forEach((row, y) => row.forEach((dark, x) => (path += dark ? `M${x} ${y}h1v1h-1z` : "")));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="${INK}" d="${path}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function drawQr(context, text, left, top, width) {
  const { size, data } = encode(text, { ecc: "M", border: 2 });
  const cell = Math.floor(width / size);
  const offset = Math.floor((width - cell * size) / 2);
  context.fillStyle = "#fff";
  context.fillRect(left, top, width, width);
  context.fillStyle = INK;
  data.forEach((row, y) =>
    row.forEach((dark, x) => dark && context.fillRect(left + offset + x * cell, top + offset + y * cell, cell, cell)),
  );
}

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")];
}

async function save(canvas, name) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Image non créée");
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}.png` });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadQr(text, name) {
  const [canvas, context] = makeCanvas(1200, 1200);
  drawQr(context, text, 0, 0, 1200);
  await save(canvas, `qr-${slugify(name)}`);
}

function wrap(context, text, width, limit) {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (context.measureText(next).width <= width || !lines.at(-1)) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  if (lines.length > limit) {
    lines.length = limit;
    lines[limit - 1] += "…";
  }
  return lines;
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

// Affiche prête à imprimer (format A5) : nom, date et QR de la page.
export async function downloadPoster({ url, name, date, place, invite }) {
  const styles = getComputedStyle(document.body);
  const display = getComputedStyle(document.querySelector("h1.font-display") ?? document.body).fontFamily;
  const [canvas, context] = makeCanvas(1240, 1748);
  await Promise.all([document.fonts?.load(`600 90px ${display}`), document.fonts?.load(`400 40px ${styles.fontFamily}`)]);
  const logo = await loadImage("/icons/icon-192.png");
  const center = 620;

  context.fillStyle = INK;
  context.fillRect(0, 0, 1240, 1748);
  context.strokeStyle = "#D4AF61";
  context.lineWidth = 3;
  context.strokeRect(42, 42, 1156, 1664);
  context.textAlign = "center";

  context.fillStyle = "#FBF4EA";
  let size = 104;
  let lines;
  do {
    size -= 8;
    context.font = `600 ${size}px ${display}`;
    lines = wrap(context, name, 1000, 3);
  } while (size > 56 && (lines.length > 2 || lines.some((line) => context.measureText(line).width > 1000)));
  let y = 190 + (3 - lines.length) * 34;
  for (const line of lines) {
    context.fillText(line, center, y, 1040);
    y += size * 1.12;
  }
  context.fillStyle = "#E5C98A";
  context.font = `400 40px ${styles.fontFamily}`;
  for (const line of [date, place].filter(Boolean)) {
    context.fillText(line, center, y + 14, 1040);
    y += 58;
  }

  context.fillStyle = "#fff";
  context.beginPath();
  context.roundRect(220, 600, 800, 800, 48);
  context.fill();
  drawQr(context, url, 250, 630, 740);

  context.fillStyle = "#FBF4EA";
  context.font = `600 48px ${display}`;
  context.fillText(invite, center, 1500, 1040);
  if (logo) context.drawImage(logo, 500, 1558, 80, 80);
  context.textAlign = "left";
  context.font = `600 52px ${display}`;
  context.fillText("Xéwlé", 600, 1616);
  await save(canvas, `affiche-${slugify(name)}`);
}
