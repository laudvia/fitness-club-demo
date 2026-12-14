import test from "node:test";
import assert from "node:assert/strict";
import { init, reduce } from "./model.mjs";
const b = ["agree", "book"],
  pending = [...b, "fail"],
  paid = [...pending, "role2", "verify"];
for (const [name, seq, step, total] of [
  ["Условия обязательны", ["book"], 0, 0],
  ["Отмена до оплаты", [...b, "cancel"], 6, 0],
  ["Оплата йоги", ["slot1", ...b, "pay"], 3, 750],
  ["Оплата стретчинга", ["slot2", ...b, "pay"], 3, 650],
  ["Закрытый вход до сверки", [...pending, "role1", "enter"], 2, 0],
  ["Клиент не может провести сверку", [...pending, "verify"], 2, 0],
  ["Повторная оплата недоступна", [...pending, "pay"], 2, 0],
  ["Бухгалтер нашёл платёж", paid, 3, 900],
  ["Дубликат сообщения", [...paid, "repeat"], 3, 900],
  ["Возврат до входа", [...paid, "role0", "refund"], 5, 0],
  ["Регистрация визита", [...paid, "role1", "enter"], 4, 900],
  ["Сброс", [...paid, "reset"], 0, 0],
])
  test(name, () => {
    const s = seq.reduce(reduce, init);
    assert.deepEqual([s.step, s.paid], [step, total]);
  });
