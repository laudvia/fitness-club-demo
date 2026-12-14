export const classes = [
  ["Пилатес", "19:00", 900, "Зал 2", "50 мин"],
  ["Йога", "18:00", 750, "Зал 1", "60 мин"],
  ["Стретчинг", "20:15", 650, "Зал 2", "45 мин"],
];
export const roles = ["Клиент", "Администратор", "Бухгалтер", "Тренер"];
export const states = [
  "Выберите занятие",
  "Место забронировано",
  "Платёж на проверке",
  "Оплата подтверждена",
  "Визит отмечен",
  "Возврат выполнен",
  "Запись отменена",
];
export const init = {
  role: 0,
  id: 0,
  step: 0,
  log: [],
  paid: 0,
  accepted: false,
};
const rules = {
  book: [0, 0, 1, "Бронь № 103 создана. Условия v1 приняты"],
  pay: [0, 1, 3, "Платёж P17 подтверждён"],
  fail: [0, 1, 2, "Нет ответа платёжного сервиса. Бронь сохранена"],
  cancel: [0, 1, 6, "Бронь отменена до оплаты"],
  verify: [2, 2, 3, "Сверка завершена. Платёж P17 найден"],
  repeat: [2, 3, 3, "Повтор P17 пропущен. Сумма не изменилась"],
  enter: [1, 3, 4, "Вход зарегистрирован"],
  refund: [0, 3, 5, "Занятие отменено. Выполнен полный возврат"],
};
export function reduce(s, a) {
  if (a === "reset") return init;
  if (a.startsWith("role") && roles[+a[4]]) return { ...s, role: +a[4] };
  if (!s.step && !s.role && a.startsWith("slot") && classes[+a[4]])
    return { ...s, id: +a[4], accepted: false };
  if (a === "agree" && !s.step && !s.role)
    return { ...s, accepted: !s.accepted };
  const r = rules[a];
  if (!r || s.role !== r[0] || s.step !== r[1] || (a === "book" && !s.accepted))
    return s;
  const paid = r[2] === 3 || r[2] === 4 ? classes[s.id][2] : 0;
  return { ...s, paid, step: r[2], log: [...s.log, [roles[s.role], r[3]]] };
}
