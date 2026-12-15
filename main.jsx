import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { cats, icons, day, date, total, money, lookup } from "./model.mjs";
import { Form, Chart } from "./wallet.jsx";
import { Booking } from "./booking.jsx";
const key = "fitness.tracker.v1";
function App() {
  const [rows, store] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? [];
    } catch {
      return [];
    }
  });
  const [warning, warn] = useState(false),
    [modal, show] = useState(null),
    [page, go] = useState(location.hash),
    [q, search] = useState(""),
    [filter, select] = useState(-1);
  useEffect(() => {
    const change = () => {
      go(location.hash);
      show(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") show(null);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const current = rows.find((x) => page === "#item" + x.id),
    analysis = page === "#analysis";
  const training = page === "#training";
  const related = current ? lookup(rows, "", current.cat) : [];
  const list = current
    ? related.filter((x) => x !== current)
    : lookup(rows, q, filter);
  function nav(hash) {
    show(null);
    location.hash = hash;
  }
  function update(data) {
    store(data);
    try {
      localStorage.setItem(key, JSON.stringify(data));
      warn(false);
    } catch {
      warn(true);
    }
    show(null);
  }
  function add() {
    const d = new Date();
    show({
      form: {
        time: new Date(+d - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16),
        cat: Math.max(filter, 0),
      },
    });
  }
  function remove(x) {
    if (confirm("Удалить расход " + money(x.cents) + "?")) {
      update(rows.filter((y) => y !== x));
      if (current === x) nav("list");
    }
  }
  return (
    <>
      <header>
        <div className="bar">
          <button
            className="start"
            aria-label={current ? "Назад" : "Меню"}
            onClick={() => (current ? nav("list") : show("menu"))}
          >
            {current ? (
              "←"
            ) : (
              <svg width="20" height="18" stroke="currentColor">
                <path d="M1 4h18M1 9h18M1 14h18" />
              </svg>
            )}
          </button>
          {current
            ? date(current, "long") + " в " + current.time.slice(11)
            : analysis
              ? "Анализ"
              : ""}
        </div>
        {!current && (
          <nav className="app-nav" aria-label="Разделы приложения">
            <button
              aria-current={training ? "page" : undefined}
              onClick={() => nav("training")}
            >
              Тренировки
            </button>
            <button
              aria-current={!training && !analysis ? "page" : undefined}
              onClick={() => nav("list")}
            >
              Расходы
            </button>
            <button
              aria-current={analysis ? "page" : undefined}
              onClick={() => nav("analysis")}
            >
              Анализ
            </button>
          </nav>
        )}
        {training && <h1>Запись на тренировку</h1>}
        {!training && !analysis && !current && (
          <>
            <h1>
              Расходы
              <button className="plus" aria-label="Добавить" onClick={add}>
                +
              </button>
            </h1>
            <div className="search">
              <input
                type="search"
                value={q}
                placeholder="Поиск"
                onChange={(e) => search(e.target.value)}
              />
              <button
                aria-label="Фильтр"
                aria-pressed={filter >= 0}
                onClick={() => show("filter")}
              >
                <svg width="18" height="16" stroke="currentColor">
                  <path d="M1 3h16M4 8h10M7 13h4" />
                </svg>
              </button>
            </div>
          </>
        )}
      </header>
      {warning && <p>Не удалось сохранить данные на устройстве.</p>}
      {training ? (
        <Booking />
      ) : analysis ? (
        <Chart rows={rows} />
      ) : (
        <main>
          {current && (
            <section>
              <h2>{money(current.cents)}</h2>
              {icons[current.cat]} {cats[current.cat]}
              <p>Всего в этой категории: {money(total(related))}</p>
              <div className="actions">
                <button onClick={() => remove(current)}>
                  <svg width="20" height="20" fill="none" stroke="currentColor">
                    <path d="M2 5h16M7 5V2h6v3M5 5l1 13h8l1-13M9 8v7M11 8v7" />
                  </svg>
                  <span>Удалить</span>
                </button>
                <button onClick={() => show({ form: current })}>
                  <span>✎</span>
                  <span>Изменить</span>
                </button>
              </div>
            </section>
          )}
          {list.map((x, i) => (
            <React.Fragment key={x.id}>
              {!current && (!i || day(x) !== day(list[i - 1])) && (
                <h3>{date(x)}</h3>
              )}
              <div className="row">
                <button className="item" onClick={() => nav("item" + x.id)}>
                  <b>{icons[x.cat]}</b>
                  <span>
                    {money(x.cents)}
                    <small>{current ? date(x) : x.time.slice(11)}</small>
                  </span>
                  {current && <em>›</em>}
                </button>
                {!current && (
                  <button
                    aria-label="Действия"
                    onClick={() => show({ options: x })}
                  >
                    •••
                  </button>
                )}
              </div>
            </React.Fragment>
          ))}
          {!current && !list.length && <p>Нет расходов</p>}
        </main>
      )}
      {modal && (
        <div className="overlay" onClick={() => show(null)}>
          <div
            className={modal === "menu" ? "drawer" : "sheet"}
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            {modal === "menu" ? (
              <>
                <div className="bar">
                  ⚡　Fitness Tracker
                  <button className="end" onClick={() => show(null)}>
                    ×
                  </button>
                </div>
                <button onClick={() => nav("training")}>Тренировки</button>
                <button onClick={() => nav("list")}>▣　 Расходы</button>
                <button onClick={() => nav("analysis")}>◷　 Анализ</button>
              </>
            ) : modal === "filter" ? (
              ["Все категории", ...cats].map((t, i) => (
                <button
                  className="choice"
                  key={t}
                  aria-pressed={filter === i - 1}
                  onClick={() => {
                    select(i - 1);
                    show(null);
                  }}
                >
                  {t}
                </button>
              ))
            ) : modal.options ? (
              <>
                <button
                  className="choice"
                  onClick={() => show({ form: modal.options })}
                >
                  Изменить
                </button>
                <button
                  className="choice"
                  onClick={() => remove(modal.options)}
                >
                  Удалить
                </button>
              </>
            ) : (
              <Form
                item={modal.form}
                close={() => show(null)}
                save={(x) => {
                  update([x, ...rows.filter((y) => y.id !== x.id)]);
                  search("");
                  select(-1);
                }}
              />
            )}
          </div>
        </div>
      )}
      <div className="splash">⚡</div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
