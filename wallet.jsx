import React, { useState } from "react";
const types = ["Занятия", "Питание", "Инвентарь", "Тренер"];
const colors = ["#175952", "#a5d850", "#f99469", "#8377df"];
const money = (x) => x.toLocaleString("ru-RU") + " ₽";
function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const sample = [
  ["Персональная тренировка", 2500, 3, 0],
  ["Протеиновый коктейль", 300, 1, 0],
  ["Коврик для йоги", 1200, 2, 1],
  ["Стретчинг", 650, 0, 2],
  ["Обед", 459, 1, 3],
].map(([title, value, type, day], id) => ({
  title,
  value,
  type,
  id,
  day: date(day),
}));
export function Wallet({ items, save, analysis, order }) {
  const [edit, set] = useState(null),
    [q, search] = useState(""),
    [filter, select] = useState(-1),
    [period, range] = useState(0);
  const list = (order ? [order, ...items] : items)
    .filter(
      (x) =>
        (!period || x.day >= date(period - 1)) &&
        (x.title + " " + types[x.type] + " " + x.value)
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => b.day.localeCompare(a.day));
  const sums = types.map((_, i) =>
    list.reduce((v, x) => v + (x.type === i ? x.value : 0), 0),
  );
  const visible = list.filter((x) => filter === -1 || x.type === filter);
  const total = sums.reduce((a, b) => a + b, 0);
  function update(rows) {
    save(rows);
    set(null);
    search("");
    select(-1);
    range(0);
  }
  if (edit)
    return (
      <section className="wallet">
        <button className="back" onClick={() => set(null)}>
          ‹ Назад
        </button>
        <h1>{edit.id == null ? "Новый расход" : "Изменить расход"}</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!edit.title.trim()) return;
            update([
              {
                ...edit,
                title: edit.title.trim(),
                value: Number(edit.value),
                id: edit.id ?? Date.now(),
              },
              ...items.filter((x) => x.id !== edit.id),
            ]);
          }}
        >
          <label>
            Название
            <input
              required
              maxLength={54}
              pattern=".*\S.*"
              value={edit.title}
              onChange={(e) => set({ ...edit, title: e.target.value })}
            />
          </label>
          <label>
            Сумма, ₽
            <input
              required
              type="number"
              inputMode="numeric"
              min="1"
              max="9999999"
              value={edit.value}
              onChange={(e) => set({ ...edit, value: e.target.value })}
            />
          </label>
          <label>
            Категория
            <select
              value={edit.type}
              onChange={(e) => set({ ...edit, type: +e.target.value })}
            >
              {types.map((t, i) => (
                <option key={t} value={i}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label>
            Дата
            <input
              required
              type="date"
              min="2000-01-01"
              max={date()}
              value={edit.day}
              onChange={(e) => set({ ...edit, day: e.target.value })}
            />
          </label>
          <button className="primary">Сохранить</button>
          {edit.id != null && (
            <button
              type="button"
              className="light"
              onClick={() => {
                if (confirm("Удалить расход?"))
                  update(items.filter((x) => x.id !== edit.id));
              }}
            >
              Удалить
            </button>
          )}
        </form>
      </section>
    );
  return (
    <section className="wallet">
      <div className="line">
        <h1>{analysis ? "Анализ расходов" : "Расходы"}</h1>
        {!analysis && (
          <button
            className="plus"
            aria-label="Добавить расход"
            onClick={() => set({ title: "", value: "", type: 0, day: date() })}
          >
            +
          </button>
        )}
      </div>
      {!analysis && (
        <input
          type="search"
          placeholder="Поиск по расходам"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      )}
      <div className="choices">
        {[0, 7, 30].map((p, i) => (
          <button key={p} aria-pressed={period === p} onClick={() => range(p)}>
            {["Всё время", "7 дней", "30 дней"][i]}
          </button>
        ))}
      </div>
      {analysis ? (
        <>
          <div className="ring">
            <svg viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#edf1ee"
                strokeWidth="15"
              />
              {sums.map(
                (v, i) =>
                  v > 0 && (
                    <circle
                      key={i}
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke={colors[i]}
                      opacity={filter < 0 || filter === i ? 1 : 0.22}
                      strokeWidth="15"
                      pathLength="100"
                      strokeDasharray={(100 * v) / total + " 100"}
                      strokeDashoffset={
                        (-100 * sums.slice(0, i).reduce((a, b) => a + b, 0)) /
                        total
                      }
                      transform="rotate(-90 60 60)"
                      onClick={() => select(filter === i ? -1 : i)}
                    />
                  ),
              )}
            </svg>
            <div>
              <small>{types[filter] || "Всего"}</small>
              {money(filter < 0 ? total : sums[filter])}
            </div>
          </div>
          {types.map((t, i) => (
            <button
              className="row"
              key={t}
              aria-pressed={filter === i}
              onClick={() => select(filter === i ? -1 : i)}
            >
              <i style={{ background: colors[i] }} />
              {t}
              <small>{total ? Math.round((sums[i] * 100) / total) : 0}%</small>
              <b>{money(sums[i])}</b>
            </button>
          ))}
        </>
      ) : (
        <div className="balance">
          <small>Всего по выборке</small>
          {money(total)}
        </div>
      )}
      {(!analysis || filter >= 0) &&
        visible.map((x, i) => (
          <React.Fragment key={x.id}>
            {visible[i - 1]?.day !== x.day && (
              <h3>
                {new Date(x.day + "T12:00").toLocaleDateString("ru-RU", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </h3>
            )}
            <button
              disabled={x === order}
              className="row"
              onClick={() => set(x)}
            >
              <i style={{ background: colors[x.type] }} />
              <span>
                {x.title}
                <small>{x === order ? "Заказ № 103" : types[x.type]}</small>
              </span>
              <b>{money(x.value)}</b>
              {x !== order && " ›"}
            </button>
          </React.Fragment>
        ))}
      {!visible.length && <p>Расходов нет</p>}
    </section>
  );
}
export { date };
