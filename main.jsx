import React, { useReducer } from "react";
import { createRoot } from "react-dom/client";
import { classes, roles, states, init, reduce } from "./model.mjs";
import { Wallet, sample, date } from "./wallet.jsx";
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function App() {
  const [page, go] = React.useState(0);
  const [items, save] = React.useState(() => read("expenses", sample));
  const [warning, warn] = React.useState(false);

  const [s, act] = useReducer(
    (state, cmd) => {
      const next = reduce(state, cmd);
      return next.paid && !state.paid ? { ...next, day: date() } : next;
    },
    init,
    () => read("clubBooking", init),
  );
  React.useEffect(() => {
    try {
      localStorage.setItem("clubBooking", JSON.stringify(s));
      localStorage.setItem("expenses", JSON.stringify(items));
    } catch {
      warn(true);
    }
  }, [s, items]);
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [page, s.role, s.step]);
  const { id, step: k, role: r, paid } = s;
  const [name, time, price, hall, duration] = classes[id];
  const btn = (cmd, label, alt = false, disabled = false) => (
    <button
      disabled={disabled}
      className={alt ? "light" : "primary"}
      onClick={() => act(cmd)}
    >
      {label}
    </button>
  );
  const change = (i) =>
    btn("role" + i, "Перейти в режим «" + roles[i] + "»", true);
  const coach = r === 3,
    admin = r === 1,
    acc = r === 2;
  const guidance = [
    "Выберите тренировку и ознакомьтесь с условиями.",
    "Место за вами. Осталось подтвердить оплату.",
    "Не платите повторно. Бухгалтер проверит операцию по номеру заказа.",
    "Для входа покажите администратору номер заказа.",
    "Тренировка отмечена в журнале посещений.",
    "В примере расходы клуба равны нулю. Сумма возвращена полностью.",
    "Место снова доступно.",
  ][k];
  return (
    <>
      <header>
        <div className="brand">
          <i>Р</i> Рядом <small>фитнес-клуб</small>
        </div>
        {!page && (
          <button className="reset" onClick={() => act("reset")}>
            ↻ Сначала
          </button>
        )}
      </header>
      <main>
        {warning && (
          <p>Хранилище недоступно. Изменения действуют до перезагрузки.</p>
        )}
        {page ? (
          <Wallet
            key={page}
            items={items}
            save={save}
            analysis={page === 2}
            order={
              paid
                ? { id: "P17", title: name, type: 0, value: paid, day: s.day }
                : null
            }
          />
        ) : (
          <>
            <nav aria-label="Режим просмотра">
              {roles.map((x, i) => (
                <button
                  key={x}
                  aria-pressed={i === r}
                  onClick={() => act("role" + i)}
                >
                  {x}
                </button>
              ))}
            </nav>
            <div className="grid">
              <section>
                <div className="cap">
                  {
                    [
                      "РАСПИСАНИЕ",
                      "СТОЙКА КЛУБА",
                      "СВЕРКА ПЛАТЕЖЕЙ",
                      "МОЯ ГРУППА",
                    ][r]
                  }{" "}
                  &nbsp; / &nbsp; 15 ДЕКАБРЯ
                </div>
                <h1>
                  {coach
                    ? name
                    : admin
                      ? "Допуск в зал"
                      : acc
                        ? "Операции"
                        : k
                          ? "Моя тренировка"
                          : "Выберите занятие"}
                </h1>
                {!r && !k ? (
                  <>
                    {classes.map(([n, t, p, h, d], i) => (
                      <button
                        className="slot"
                        key={n}
                        aria-pressed={i === id}
                        onClick={() => act("slot" + i)}
                      >
                        <b>{t}</b>
                        <span>
                          {n}
                          <small>
                            {h} · {d}
                          </small>
                        </span>
                        <b>{p} ₽</b>
                      </button>
                    ))}
                    <details>
                      <summary>Условия записи · редакция 1</summary>Разовое
                      занятие «{name}», 15 декабря в {time}, {hall}, {price} ₽.
                      До входа можно отменить запись в приложении. В этом
                      примере клуб возвращает полную сумму.
                    </details>
                    <label>
                      <input
                        type="checkbox"
                        checked={s.accepted}
                        onChange={() => act("agree")}
                      />{" "}
                      Принимаю условия записи
                    </label>
                    {btn(
                      "book",
                      "Забронировать за " + price + " ₽",
                      false,
                      !s.accepted,
                    )}
                  </>
                ) : (
                  <>
                    <div className="line">
                      <strong>{coach ? hall : name}</strong>
                      <b>{time}</b>
                    </div>
                    {coach ? (
                      <>
                        <h2>Участники</h2>
                        <p>
                          {k > 0 && k < 5
                            ? "Участник 01 · " +
                              (k === 4 ? "Присутствует" : "Вход не отмечен")
                            : "В группе пока нет участников."}
                        </p>
                      </>
                    ) : !k ? (
                      <>
                        <p>Пока нет записей.</p>
                        {change(0)}
                      </>
                    ) : (
                      <>
                        <h2>{states[k]}</h2>
                        {!r && (
                          <>
                            <p>{guidance}</p>
                            <details>
                              <summary>
                                Условия заказа № 103 · редакция 1
                              </summary>
                              {name}, 15 декабря, {time}, {hall}. Цена {price}{" "}
                              ₽. До входа можно отменить запись. Сумма возврата
                              до входа — {price} ₽.
                            </details>
                          </>
                        )}
                        {!r && k === 1 && (
                          <>
                            {btn("fail", "Смоделировать сбой оплаты")}
                            {btn("pay", "Оплатить без сбоя", true)}
                            {btn("cancel", "Отменить запись", true)}
                          </>
                        )}
                        {k === 2 &&
                          (acc ? (
                            <>
                              <p>
                                Выписка банка · P17 · {price} ₽ · заказ № 103
                              </p>
                              {btn("verify", "Подтвердить P17")}
                            </>
                          ) : (
                            change(2)
                          ))}
                        {k === 3 && (
                          <>
                            {acc && btn("repeat", "Повторить сообщение P17")}
                            {admin ? btn("enter", "Отметить вход") : change(1)}
                            {!r &&
                              btn(
                                "refund",
                                "Отменить и вернуть " + price + " ₽",
                                true,
                              )}
                          </>
                        )}
                        {admin && k !== 3 && (
                          <p>
                            {k === 4
                              ? "Вход уже зарегистрирован."
                              : "Доступ закрыт."}
                          </p>
                        )}
                        {k === 4 && change(3)}
                        {k > 4 && btn("reset", "Новая запись")}
                      </>
                    )}
                  </>
                )}
              </section>
              <aside>
                <div className="ticket">
                  <div className="cap">
                    {coach ? "ЗАНЯТИЕ" : k ? "ЗАКАЗ № 103" : "ВАШ ВЫБОР"}
                  </div>
                  <h2>{name}</h2>
                  <p>
                    15 декабря · {time} · {hall}
                  </p>
                  <div className="dash" />
                  {coach ? (
                    <>
                      <small>Участников</small>
                      <strong>{k > 0 && k < 5 ? 1 : 0}</strong>
                    </>
                  ) : (
                    <>
                      <small>
                        {admin
                          ? "Допуск"
                          : k
                            ? "Учтено по заказу"
                            : "Стоимость"}
                      </small>
                      <strong>
                        {admin
                          ? k === 3
                            ? "Разрешён"
                            : k === 4
                              ? "Визит отмечен"
                              : "Закрыт"
                          : (k ? paid : price) + " ₽"}
                      </strong>
                    </>
                  )}
                </div>
                {!coach && (
                  <article aria-live="polite">
                    <h3>Журнал событий</h3>
                    {!k && <p>Здесь появятся действия по заказу.</p>}
                    {s.log
                      .slice()
                      .reverse()
                      .map(([who, v], i) => (
                        <div className="event" key={i}>
                          <small>{who}</small>
                          {v}
                        </div>
                      ))}
                  </article>
                )}
              </aside>
            </div>
          </>
        )}
        <footer>
          Демо-режим. Деньги не списываются. Данные сохраняются в этом браузере.
        </footer>
      </main>
      <div className="tabs">
        {["Клуб", "Расходы", "Анализ"].map((t, i) => (
          <button key={t} aria-pressed={i === page} onClick={() => go(i)}>
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d={
                  [
                    "M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4",
                    "M20 8V5H4v15h16v-4 M4 8h17v8h-7v-5h7",
                    "M10 3a9 9 0 1 0 11 11H10z M14 2v8h8a9 9 0 0 0-8-8",
                  ][i]
                }
              />
            </svg>
            {t}
          </button>
        ))}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
