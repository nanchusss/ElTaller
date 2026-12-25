const assertOpenBookingSlot = (reserva, schedule, now = new Date()) => {
  const date = String(reserva?.dateKey || "");
  const time = String(reserva?.horario || "").match(/\d{1,2}:\d{2}/)?.[0];
  const today = now.toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
  const open = /^\d{4}-\d{2}-\d{2}$/.test(date) && date > today &&
    (schedule?.slots || []).some((slot) =>
      slot.date === date && slot.time === time && slot.enabled !== false
    );

  if (!open) {
    const error = new Error("Este horario no está disponible. Elige otro turno en el calendario.");
    error.code = "SLOT_NOT_AVAILABLE";
    throw error;
  }
};

module.exports = { assertOpenBookingSlot };
