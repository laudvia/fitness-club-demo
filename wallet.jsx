import React, { useState } from "react";
import { stats, cats, colors, icons, money } from "./model.mjs";
export function Chart({ rows }) {
  const { days, types, sum } = stats(rows);
  const [active, pick] = useState(null);
  const toggle = (i) => pick(i === active ? null : i);
  const part = 100 / types.length;
  return (
    <main className="chart" onClick={() => pick(null)}>
      <h1>Расходы</h1>
      <h2>{days ? money(sum) + " за " + days + " дн." : "0 ₽"}</h2>
      {types.length ? (
        <>
          <div className="donut">
            <svg viewBox="0 0 120 120">
              {types.map((i, j) => (
                <circle
                  key={i}
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke={
                    active == null || active === i ? colors[i] : "#cecccf"
                  }
                  strokeWidth="13"
                  pathLength="100"
                  strokeDasharray={part + " 100"}
                  strokeDashoffset={-part * j}
                  transform="scale(1 -1) translate(0 -120)"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(i);
                  }}
                />
              ))}
            </svg>
            {active != null && (
              <div className="tip">
                <i style={{ background: colors[active] }} />
                {cats[active]}
                <p>
                  1 <span>{part.toFixed(2)}%</span>
                </p>
              </div>
            )}
          </div>
          <div className="legend">
            {types.map((i) => (
              <button
                key={i}
                aria-pressed={i === active}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(i);
                }}
              >
                <i style={{ background: colors[i] }} />
                {cats[i]} 1
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>Нет расходов</p>
      )}
    </main>
  );
}
export function Form({ item, close, save }) {
  const [cat, set] = useState(item.cat);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const cents = Math.round(
          Number(f.get("amount").replace(",", ".")) * 100,
        );
        if (!cents) return;
        save({
          ...item,
          cat,
          cents,
          time: f.get("time"),
          id: item.id ?? Date.now(),
        });
      }}
    >
      <div className="bar">
        {item.id == null ? "Добавить" : "Изменить"}
        <button
          type="button"
          className="end"
          aria-label="Закрыть"
          onClick={close}
        >
          ×
        </button>
      </div>
      <label>
        Сумма<small>Обязательное</small>
        <input
          name="amount"
          required
          inputMode="decimal"
          pattern="(?!0+([.,]0+)?$)[0-9]{1,9}([.,][0-9]{1,2})?"
          title="Положительная сумма, до двух знаков после запятой"
          defaultValue={item.cents ? item.cents / 100 : ""}
        />
      </label>
      Категория
      <div className="options">
        {icons.map((icon, i) => (
          <button
            type="button"
            key={i}
            aria-label={cats[i]}
            aria-pressed={cat === i}
            onClick={() => set(i)}
          >
            {icon}
          </button>
        ))}
      </div>
      <label>
        Дата и время<small>Обязательное</small>
        <input
          required
          name="time"
          type="datetime-local"
          defaultValue={item.time}
        />
      </label>
      <div className="actions">
        <button type="button" onClick={close}>
          Отменить
        </button>
        <button className="submit">Отправить</button>
      </div>
    </form>
  );
}
