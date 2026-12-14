export const cats = [
  "Питание",
  "Персональные тренировки",
  "Спортивные принадлежности",
];
export const icons = ["🥑", "🏋️", "🏓"];
export const colors = ["#552bb8", "#00743e", "#ad001b"];
export function money(c) {
  return (
    (c / 100)
      .toLocaleString("ru-RU", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      .replace(/^(\d)(?=\d{3},)/, "$1 ") + " ₽"
  );
}
export const day = (x) => x.time.slice(0, 10);
export const date = (x, month = "short") =>
  new Date(day(x) + "T12:00").toLocaleDateString("ru-RU", {
    day: "numeric",
    month,
    year: "numeric",
  });
export const total = (rows) => rows.reduce((n, x) => n + x.cents, 0);
export function stats(rows) {
  const dates = rows.map((x) => Date.parse(day(x)));
  return {
    days: rows.length
      ? 1 + (Math.max(...dates) - Math.min(...dates)) / 86400000
      : 0,
    types: cats.map((_, i) => i).filter((i) => rows.some((x) => x.cat === i)),
    sum: total(rows),
  };
}
export function lookup(rows, q, filter) {
  const clean = (s) => s.toLowerCase().replace(/\s/g, "").replaceAll(".", ",");
  return rows
    .filter(
      (x) =>
        (filter < 0 || x.cat === filter) &&
        clean(
          [cats[x.cat], money(x.cents), x.time, date(x)].join("|"),
        ).includes(clean(q)),
    )
    .sort((a, b) => b.time.localeCompare(a.time));
}
