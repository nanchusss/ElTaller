const test = require("node:test");
const assert = require("node:assert/strict");
const { assertOpenBookingSlot } = require("./booking-schedule");

const now = new Date("2026-12-25T12:00:00Z");
const schedule = { slots: [
  { date: "2027-01-16", time: "11:00", enabled: true },
  { date: "2027-03-13", time: "11:00", enabled: false },
  { date: "2026-12-25", time: "16:30", enabled: true },
] };

test("accepts a future slot that is open in the agenda", () => {
  assert.doesNotThrow(() => assertOpenBookingSlot({ dateKey: "2027-01-16", horario: "11:00" }, schedule, now));
});

for (const [name, reserva] of [
  ["closed slot", { dateKey: "2027-03-13", horario: "11:00" }],
  ["date absent from agenda", { dateKey: "2027-03-14", horario: "11:00" }],
  ["time absent from agenda", { dateKey: "2027-01-16", horario: "12:00" }],
  ["today", { dateKey: "2026-12-25", horario: "16:30" }],
  ["missing date", { horario: "11:00" }],
]) {
  test(`rejects ${name} before creating a payment`, () => {
    assert.throws(() => assertOpenBookingSlot(reserva, schedule, now), { code: "SLOT_NOT_AVAILABLE" });
  });
}

test("uses the workshop's Madrid date near midnight", () => {
  const localToday = { slots: [{ date: "2027-01-16", time: "11:00", enabled: true }] };
  assert.throws(() => assertOpenBookingSlot({ dateKey: "2027-01-16", horario: "11:00" }, localToday,
    new Date("2027-01-15T23:30:00Z")), { code: "SLOT_NOT_AVAILABLE" });
});
