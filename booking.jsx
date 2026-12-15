import React, { useEffect, useState } from "react";

const storageKey = "fitness.tracker.bookings.v1";
const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Moscow",
});
const moscowDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Moscow",
});
const classes = [
  { title: "Йога", time: "09:00", hall: 1, duration: 60 },
  { title: "Пилатес", time: "18:30", hall: 2, duration: 50 },
  { title: "Стретчинг", time: "20:00", hall: 2, duration: 45 },
];

function startsAt(slot) {
  return new Date(slot.day + "T" + slot.time + ":00+03:00").getTime();
}

function loadBookings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function SlotDetails({ slot, showDate }) {
  return (
    <div>
      <h3>{slot.title}</h3>
      <small>
        {showDate && dateFormatter.format(startsAt(slot)) + " · "}
        {slot.time} · зал {slot.hall} · {slot.duration} мин
      </small>
    </div>
  );
}

export function Booking() {
  const [bookings, setBookings] = useState(loadBookings);
  const [now, setNow] = useState(Date.now);
  const [selected, select] = useState(0);
  const [myBookings, showBookings] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === storageKey || event.key === null)
        setBookings(loadBookings());
    };
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    window.addEventListener("storage", onStorage);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const today = Date.parse(moscowDay.format(now) + "T00:00:00+03:00");
  const days = [0, 1, 2].map((offset) => {
    const stamp = today + offset * 86_400_000;
    return { stamp, day: moscowDay.format(stamp) };
  });
  const slots = classes
    .map((item) => ({
      ...item,
      day: days[selected].day,
      id: days[selected].day + "-" + item.time,
    }))
    .filter((slot) => startsAt(slot) > now);

  function changeBooking(slot, cancel) {
    if (!cancel && startsAt(slot) <= Date.now()) {
      setNow(Date.now());
      setStatus("Тренировка уже началась.");
      return;
    }
    const saved = loadBookings();
    const remaining = saved.filter((item) => item.id !== slot.id);
    const updated = cancel ? remaining : [...remaining, slot];
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      setBookings(updated);
      setStatus(
        cancel
          ? "Запись отменена."
          : "Вы записаны на занятие «" + slot.title + "».",
      );
    } catch {
      setStatus("Не удалось сохранить запись в браузере.");
    }
  }

  return (
    <main className="booking">
      <div className="booking-switch" aria-label="Разделы тренировок">
        <button aria-pressed={!myBookings} onClick={() => showBookings(false)}>
          Расписание
        </button>
        <button aria-pressed={myBookings} onClick={() => showBookings(true)}>
          Мои записи ({bookings.length})
        </button>
      </div>
      <p className="booking-note">Учебное расписание · время московское</p>
      {!myBookings && (
        <div className="booking-days" aria-label="День тренировки">
          {days.map(({ stamp, day }, index) => (
            <button
              key={day}
              aria-pressed={selected === index}
              onClick={() => select(index)}
            >
              {["Сегодня", "Завтра", "Послезавтра"][index]}
              <small>{dateFormatter.format(stamp).split(", ")[1]}</small>
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite" className="booking-status">
        {status}
      </div>
      {myBookings ? (
        bookings.length ? (
          [...bookings]
            .sort((a, b) => startsAt(a) - startsAt(b))
            .map((slot) => (
              <article className="booking-card" key={slot.id}>
                <SlotDetails slot={slot} showDate />
                <button onClick={() => changeBooking(slot, true)}>
                  Отменить запись
                </button>
              </article>
            ))
        ) : (
          <p>У вас пока нет записей. Выберите занятие в расписании.</p>
        )
      ) : slots.length ? (
        slots.map((slot) => {
          const booked = bookings.some((item) => item.id === slot.id);
          return (
            <article className="booking-card" key={slot.id}>
              <SlotDetails slot={slot} />
              <button
                className="book"
                disabled={booked}
                onClick={() => changeBooking(slot, false)}
              >
                {booked ? "Вы записаны" : "Записаться"}
              </button>
            </article>
          );
        })
      ) : (
        <p>Сегодня занятия закончились. Выберите следующий день.</p>
      )}
    </main>
  );
}
