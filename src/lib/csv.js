// Fichier lisible par Excel en français : point-virgule, accents conservés, formules neutralisées.
const cell = (value) => {
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) && !/^-?\d+([.,]\d+)?$/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

export function downloadCsv(name, columns, rows) {
  const lines = [columns.map(([label]) => cell(label)), ...rows.map((row) => columns.map(([, read]) => cell(read(row))))];
  const url = URL.createObjectURL(new Blob([`\uFEFF${lines.map((line) => line.join(";")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
