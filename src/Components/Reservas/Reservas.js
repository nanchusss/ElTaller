import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { FaCalendarAlt, FaClock } from "react-icons/fa";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowLeft, Coffee } from "lucide-react";
import { useTranslation } from "react-i18next";

import paintingPhoto from "../Experiencias/Images/pintando2.jpeg";
import winePhoto from "../Experiencias/Images/vino.png";
import makingPhoto from "../Home/Images/PiezasCreadas/proceso-ceramica-uno.jpg";

const BookingLayout = styled.div`
  width:min(100%,1040px);margin:0 auto;display:grid;gap:1.25rem;
  @media(min-width:900px){grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:1.5rem;align-items:start;}
`;
const BookingIntro = styled.aside`
  display:grid;gap:1rem;align-content:start;padding:1.25rem;background:#fffaf2;
  border:1px solid rgba(54,79,56,.12);border-radius:24px;
  @media(min-width:900px){padding:1.5rem;}
`;
const BookingEyebrow = styled.p`margin:0;color:#a55535;font:700 .7rem/1.3 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;`;
const PhotoFrame = styled.figure`
  display:none;margin:0;padding:.65rem;background:#eee8db;border-radius:20px;
  @media(min-width:900px){display:flex;align-items:center;justify-content:center;}
`;
const BookingPhoto = styled.img`display:block;width:auto;max-width:100%;height:auto;max-height:240px;border-radius:14px;`;
const BookingMeta = styled.p`display:flex;align-items:center;gap:.5rem;margin:0;color:#355d4d;font:500 .85rem/1.5 Arial,sans-serif;svg{flex-shrink:0;}`;
const IntroPrice = styled.p`margin:0;padding-top:.85rem;border-top:1px solid #e6e3d7;color:#234d3e;font:600 1rem/1.4 Arial,sans-serif;`;
const BookingSteps = styled.div`
  display:flex;gap:.5rem;margin-bottom:1.1rem;font:600 .8rem/1.2 Arial,sans-serif;
  span{padding:.55rem .75rem;border-radius:100px;background:#f0ede4;color:#746b60;}
  span[aria-current="step"]{background:#e5ebd2;color:#234c3e;}
`;
const Legend = styled.div`
  display:flex;flex-wrap:wrap;gap:.5rem 1rem;margin-top:1rem;color:#667061;font:400 .78rem/1.4 Arial,sans-serif;
  span{display:inline-flex;align-items:center;gap:.4rem;}
  span::before{content:"";width:10px;height:10px;border-radius:4px;background:#dce8c0;}
  span:last-child::before{background:#f1dfca;border:1px dashed #bb9166;}
`;
const ChangeDate = styled.button`
  display:inline-flex;align-items:center;gap:.4rem;border:0;background:none;color:#355d4d;
  font:600 .85rem/1.2 Arial,sans-serif;padding:0 0 .75rem;min-height:36px;cursor:pointer;
  svg{width:16px;height:16px;}
  &:focus-visible{outline:2px solid #173f35;outline-offset:3px;}
`;

const Section = styled.section`min-height:100svh;background:#f3ecdf;padding:6.25rem 1rem 2rem;text-align:left;@media(min-width:900px){padding:7rem 4vw 2rem;}
`;

const Title = styled.h1`margin:0;max-width:18ch;font-size:clamp(2rem,3vw,2.5rem);color:#214a3f;font-weight:450;line-height:1.06;letter-spacing:-.04em;text-wrap:balance;
`;

const SubText = styled.p`margin:0;color:#70665b;font:400 1rem/1.55 Arial,sans-serif;max-width:44ch;
`;
const Text = styled.p`color:#355d4d;font:700 .75rem/1.3 Arial,sans-serif;letter-spacing:.07em;text-transform:uppercase;margin:0 0 .65rem;padding:0;
`;

const StepTitle = styled.h3`display:flex;align-items:center;gap:.65rem;color:#224e43;font-size:1.85rem;font-weight:500;line-height:1.15;letter-spacing:-.025em;margin:0 0 .4rem;svg{width:24px;height:24px;}
`;

const StepHeader = styled.div`margin-bottom:1.25rem;
`;

const StepHint = styled.p`color:#776c60;font:400 .9rem/1.45 Arial,sans-serif;margin:0;
`;

const AvailabilityNotice = styled.div`
  margin:1rem 0;padding:1rem;border-radius:16px;background:#f7ecdf;border:1px solid #dfbfa1;
  color:#66442e;font:400 .95rem/1.5 Arial,sans-serif;
  strong{display:block;color:#173f35;margin-bottom:.35rem;font-weight:700;}
  p{margin:.35rem 0 0;}ul{margin:.5rem 0;padding-left:1.2rem;}
`;

const ActivityPill = styled.div`display:none;
`;

const SummaryCard = styled.div`background:#edf0df;border:0;padding:1rem;border-radius:16px;margin:0 0 1rem;display:grid;grid-template-columns:1fr 1fr;gap:.4rem 1rem;align-items:center;
`;

const SummaryDate = styled.strong`font-size:1.55rem;color:#234d3e;display:block;line-height:1.15;letter-spacing:-.02em;margin:0;
`;

const PriceLine = styled.p`color:#70665a;font:400 .8rem/1.4 Arial,sans-serif;margin:0;
`;

const PriceStrong = styled.span`
  color: #1f4b40;
  font-weight: 800;
`;

const TimeNotice = styled.div`display:flex;align-items:center;justify-content:flex-end;gap:.4rem;color:#355d4d;padding:0;background:none;border:0;svg{width:16px;height:16px;}
`;

const TimeText = styled.span`font-size:1rem;font-weight:600;line-height:1.3;
`;

const CalendarContainer = styled.div`width:100%;margin:0;background:#fffaf2;padding:1.25rem;border:1px solid rgba(54,79,56,.12);
  border-radius:24px;box-shadow:0 10px 40px rgba(58,46,24,.045);
  @media(min-width:900px){padding:1.5rem;}

`;

const CustomCalendarWrapper = styled.div`display:flex;justify-content:center;
  .react-calendar{width:100%;max-width:none;padding:0;border:0;background:none;font-family:Arial,sans-serif;}
  .react-calendar__navigation{height:44px;margin-bottom:.75rem;gap:4px;}
  .react-calendar__navigation button{border-radius:12px;min-width:36px;background:none;color:#244c3e;font:600 1rem Arial,sans-serif;}
  .react-calendar__navigation button svg{width:19px;height:19px;margin:auto;display:block;}
  .react-calendar__navigation button:enabled:hover{background:#eeeadd;}
  .react-calendar__month-view__weekdays{font:600 .75rem Arial,sans-serif;color:#887e70;margin-bottom:.65rem;}
  .react-calendar__month-view__weekdays abbr{text-decoration:none;}
  .react-calendar__month-view__days{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;}
  .react-calendar__tile{height:44px;padding:.3rem;display:flex;align-items:center;justify-content:center;border-radius:12px;background:transparent;color:#a6a092;font:400 1rem Arial,sans-serif;}
  .react-calendar__tile:disabled{background:transparent;color:#aaa495;}
  .react-calendar__tile.other-activity{background:#f1dfca;color:#795638;border:1px dashed #bb9166;}
  .react-calendar__tile.other-activity:enabled:hover{background:#e8cdb0;}
  .react-calendar__tile.available{background:#e4eccf;color:#254d3d;font-weight:700;}
  .react-calendar__tile.available:enabled:hover{background:#cfdfae;color:#173f35;}
  .react-calendar__tile--now{border:1px solid #c9c4b5;}
  .react-calendar__tile--active{background:#234d3e!important;color:#fff!important;}
  .react-calendar__tile:focus-visible{outline:2px solid #234d3e;outline-offset:1px;}
  @media(min-width:900px){.react-calendar__tile{height:46px;}.react-calendar__month-view__days{gap:6px;}}

`;

const Button = styled.button`display:inline-flex;align-items:center;justify-content:center;width:fit-content;max-width:100%;min-height:48px;justify-self:start;align-self:start;margin:.2rem 0 0;padding:.85rem 1.25rem;border:0;border-radius:12px;background:#234d3e;color:#fffaf1;font:600 1rem/1.2 Arial,sans-serif;cursor:pointer;&:hover{background:#386652;}&:focus-visible{outline:2px solid #234d3e;outline-offset:3px;}&:disabled{opacity:.6;cursor:not-allowed;}
`;

const Form = styled.form`display:grid;grid-template-columns:minmax(0,1fr);gap:.65rem;width:100%;max-width:none;margin:0;
  select{appearance:none;min-height:46px;border:1px solid #d5d9c9;border-radius:12px;background-color:#fffdf8;color:#284f41;padding:.75rem 2rem .75rem .85rem!important;font:400 1rem Arial,sans-serif!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23284f41' stroke-width='1.8'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right .7rem center;}
  @media(min-width:600px){grid-template-columns:repeat(2,minmax(0,1fr));input,p,button{grid-column:1 / -1;}}

`;

const Input = styled.input`padding:.75rem .85rem;min-height:46px;width:100%;border-radius:12px;border:1px solid #d5d9c9;background:#fffdf8;color:#234d3e;font:400 1rem Arial,sans-serif;&::placeholder{color:#8e8477;}&:focus{outline:2px solid #557c55;outline-offset:1px;}
`;

const FieldError = styled.p`
  margin: -0.2rem 0 0.1rem;
  text-align: left;
  color: #b24b2f;
  font-size: 0.84rem;
  line-height: 1.35;
  padding-left: 0.35rem;
`;

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:4242";

const Reservas = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const saved = localStorage.getItem("experienciaSeleccionada");

  const experienciaInicial =
    location.state || (saved ? JSON.parse(saved) : null);

  const [tipoSeleccionado] = useState(experienciaInicial);
  const minPersonas = tipoSeleccionado?.minPersonas || (tipoSeleccionado?.slug === "ceramica-y-vino-granollers" ? 4 : 1);
  const [step, setStep] = useState(1);
  const [fecha, setFecha] = useState(null);
  const [noticeDate, setNoticeDate] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(null);
  const [horario, setHorario] = useState("");
  const [availability, setAvailability] = useState({ capacity: 9, slots: {} });
  const [scheduleSlots, setScheduleSlots] = useState([]);

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    personas: String(experienciaInicial?.minPersonas || (experienciaInicial?.slug === "ceramica-y-vino-granollers" ? 4 : 1)),
  });

  const loadAvailability = async () => {
    try {
      const [availabilityResponse, scheduleResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/booking-availability`),
        fetch(`${API_BASE_URL}/api/voucher-slots`),
      ]);
      if (!availabilityResponse.ok || !scheduleResponse.ok) throw new Error("availability unavailable");
      const [data, schedule] = await Promise.all([availabilityResponse.json(), scheduleResponse.json()]);
      setAvailability({ capacity: data.capacity || 9, slots: data.slots || {} });
      setScheduleSlots(schedule.slots || []);
    } catch (_error) {
      // El servidor vuelve a validar antes de aceptar la reserva.
    }
  };

  useEffect(() => { loadAvailability(); }, []);

  const toDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const getSlotAvailability = (date, horario) => {
    const startTime = String(horario || "").match(/\d{1,2}:\d{2}/)?.[0];
    if (!date || !startTime) return { available: false, remaining: 0 };
    const occupied = availability.slots[`${toDateKey(date)}|${startTime}`];
    if (!occupied) return { available: true, remaining: availability.capacity };
    const sameActivity = occupied.slug === tipoSeleccionado?.slug;
    return { available: sameActivity && occupied.personas < availability.capacity, remaining: sameActivity ? Math.max(0, availability.capacity - occupied.personas) : 0 };
  };
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    nombre: "",
    email: "",
    telefono: "",
  });

  const nombreValido = (nombre) => /^[A-Za-zÀ-ÿ' -]{2,}$/.test(nombre.trim());
  const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const telefonoValido = (telefono) => /^\+?[0-9\s-]{9,15}$/.test(telefono.trim());

  const validateField = (field, rawValue) => {
    const value = rawValue.trim();

    if (field === "nombre") {
      if (!value) return t("reservas.errorNombreFalta");
      if (!nombreValido(value)) return t("reservas.errorNombreInvalido");
      return "";
    }

    if (field === "email") {
      if (!value) return t("reservas.errorEmailFalta");
      if (!emailValido(value)) return t("reservas.errorEmailInvalido");
      return "";
    }

    if (field === "telefono") {
      if (!value) return t("reservas.errorTelefonoFalta");
      if (!telefonoValido(value)) return t("reservas.errorTelefonoInvalido");
      return "";
    }

    return "";
  };

  const validateForm = (data) => ({
    nombre: validateField("nombre", data.nombre),
    email: validateField("email", data.email),
    telefono: validateField("telefono", data.telefono),
  });

  const hasErrors = (errors) => Object.values(errors).some(Boolean);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateField(field, value),
    }));

    if (formError) setFormError("");
  };
  const isStrictlyFuture = (date) => {
    const selected = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return selected > startOfToday;
  };

  const isAvailable = (date) => {
    // Solo permitir reservas en fechas futuras.
    if (!isStrictlyFuture(date)) return false;

    return getHorarios(date).length > 0;
  };

  const conflictingSlots = (date) => {
    if (!date || !isStrictlyFuture(date)) return [];
    return scheduleSlots.filter(slot => slot.date === toDateKey(date) && slot.enabled !== false)
      .map(slot => ({ time: slot.time, occupied: availability.slots[`${slot.date}|${slot.time}`] }))
      .filter(slot => slot.occupied?.slug && slot.occupied.slug !== tipoSeleccionado?.slug);
  };
  const isDisabledDay = ({ date }) => !isAvailable(date) && !conflictingSlots(date).length;

  const getHorarios = (selectedDate = fecha) => {
    if (!selectedDate) return [];
    const key = toDateKey(selectedDate);
    return scheduleSlots
      .filter((slot) => slot.date === key && slot.enabled !== false && getSlotAvailability(selectedDate, slot.time).available && getSlotAvailability(selectedDate, slot.time).remaining >= minPersonas)
      .map((slot) => slot.time)
      .sort();
  };

  const formatHorarioVisible = (value) => {
    if (!value) return "Sin horario";
    return value.includes("-") ? value : `${value}h`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm(formData);
    setFieldErrors(errors);

    if (hasErrors(errors)) {
      setFormError(t("reservas.errorRevisaCampos"));
      return;
    }

    // Validación: todos los campos obligatorios deben estar presentes
    if (!fecha) {
      setFormError(t("reservas.errorFecha"));
      return;
    }

    setFormError("");

    const horarioFinal = horario;

    if (!horarioFinal) {
      setFormError(t("reservas.errorHorario"));
      return;
    }

    if (!tipoSeleccionado?.slug) {
      alert(t("reservas.errorExperiencia"));
      return;
    }

    if (Number(formData.personas) < minPersonas) {
      setFormError(isCatalan ? `Aquesta activitat requereix un mínim de ${minPersonas} persones.` : `Esta actividad requiere un mínimo de ${minPersonas} personas.`);
      return;
    }

    const reserva = {
      nombre: formData.nombre.trim(),
      email: formData.email.trim(),
      telefono: formData.telefono.trim(),
      personas: Number(formData.personas),
      fecha: fecha?.toLocaleDateString(),
      dateKey: toDateKey(fecha),
      horario: horarioFinal,
      tipo: tipoSeleccionado?.tipo || tipoSeleccionado?.titulo || "",
      precio: tipoSeleccionado?.precio || "",
      slug: tipoSeleccionado?.slug || "",
    };

    localStorage.setItem("reservaPendiente", JSON.stringify(reserva));

    try {
      const response = await fetch(`${API_BASE_URL}/api/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reserva }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudo crear la sesión de pago");
      }

      if (!data?.url) {
        throw new Error("No se recibio la URL de pago");
      }

      window.location.href = data.url;
    } catch (error) {
      await loadAvailability();
      setFormError(error.message || t("reservas.errorPago"));
    }
  };

  const firstOpenDay = [...new Set(scheduleSlots.map(slot => slot.date))].sort()
    .map(key => new Date(`${key}T12:00:00`)).find(date => isAvailable(date));
  const isCatalan = i18n.language?.startsWith("ca");
  const activityNames = isCatalan ? {
    "pinta-tu-ceramica-granollers": "Pinta la teva ceràmica",
    "crea-tu-ceramica-y-decorala": "Crea la teva peça",
    "ceramica-y-vino-granollers": "Ceràmica i vi",
  } : {
    "pinta-tu-ceramica-granollers": "Pinta tu cerámica",
    "crea-tu-ceramica-y-decorala": "Crea tu pieza",
    "ceramica-y-vino-granollers": "Cerámica y vino",
  };
  const conflicts = conflictingSlots(noticeDate);
  const availabilityNotice = conflicts.length > 0 && <AvailabilityNotice role="status" aria-live="polite">
    <strong>{isAvailable(noticeDate)
      ? (isCatalan ? "Alguns torns estan reservats per a una altra activitat" : "Algunos turnos están reservados para otra actividad")
      : (isCatalan ? "La teva activitat no està disponible aquest dia" : "Tu actividad no está disponible este día")}</strong>
    <span>{noticeDate.toLocaleDateString(isCatalan ? "ca-ES" : "es-ES", { day: "numeric", month: "long" })}</span>
    <ul>{conflicts.map(slot => <li key={slot.time}>{formatHorarioVisible(slot.time)} · {activityNames[slot.occupied.slug] || (isCatalan ? "Una altra activitat" : "Otra actividad")}{slot.occupied.personas >= availability.capacity ? (isCatalan ? " · Complet" : " · Completo") : ""}</li>)}</ul>
    <p>{isAvailable(noticeDate)
      ? (isCatalan ? "Tria un dels horaris disponibles per a la teva activitat o un altre dia." : "Elige uno de los horarios disponibles para tu actividad u otro día.")
      : (isCatalan ? "Aquest dia, els torns indicats són exclusius de les activitats mostrades. Tria un altre dia per reservar la teva." : "Este día, los turnos indicados son exclusivos de las actividades mostradas. Elige otro día para reservar la tuya.")}</p>
  </AvailabilityNotice>;
  const photo = tipoSeleccionado?.slug === "ceramica-y-vino-granollers" ? winePhoto
    : tipoSeleccionado?.slug === "crea-tu-ceramica-y-decorala" ? makingPhoto : paintingPhoto;

  if (!tipoSeleccionado || tipoSeleccionado.slug === "taller-ceramica-clases-granollers") {
    return (
      <Section>
        <Title>{t("reservas.seleccionaExperiencia")}</Title>
        <SubText>
          {t("reservas.primeroExperiencia")}
        </SubText>
        <Button onClick={() => navigate("/experiencias-ceramica-granollers")}>
          {t("reservas.verExperiencias")}
        </Button>
      </Section>
    );
  }

  return (
    <Section>
      <BookingLayout>
      <BookingIntro>
        <BookingEyebrow>{isCatalan ? "Ens veiem a El Taller" : "Nos vemos en El Taller"}</BookingEyebrow>
        <Title>{tipoSeleccionado?.tipo || tipoSeleccionado?.titulo}</Title>
        <SubText>{tipoSeleccionado?.descripcion || t("reservas.eligeExperiencia")}</SubText>
        <PhotoFrame><BookingPhoto src={photo} alt={tipoSeleccionado?.tipo || tipoSeleccionado?.titulo} /></PhotoFrame>
        <BookingMeta><Coffee size={18} aria-hidden="true" />{isCatalan ? "Materials i coffee corner inclosos" : "Materiales y coffee corner incluidos"}</BookingMeta>
        <IntroPrice>{tipoSeleccionado.precio}</IntroPrice>
      </BookingIntro>
      <CalendarContainer $details={step === 2}>
        <BookingSteps aria-label={isCatalan ? "Passos de la reserva" : "Pasos de la reserva"}>
          <span aria-current={step === 1 ? "step" : undefined}>1 · {isCatalan ? "El dia" : "El día"}</span>
          <span aria-current={step === 2 ? "step" : undefined}>2 · {isCatalan ? "Les teves dades" : "Tus datos"}</span>
        </BookingSteps>
        {step === 1 && (
          <>
            <StepHeader>
              <StepTitle>
                <FaCalendarAlt />
                {t("reservas.eligeDia")}
              </StepTitle>
              <StepHint>{isCatalan ? "Tria una data i després el teu horari." : "Selecciona una fecha y después tu horario."}</StepHint>
              <ActivityPill>{tipoSeleccionado.tipo || tipoSeleccionado.titulo}</ActivityPill>
            </StepHeader>

            <CustomCalendarWrapper>
              <Calendar
                locale={i18n.language?.startsWith("ca") ? "ca-ES" : "es-ES"}
                activeStartDate={calendarMonth || (firstOpenDay ? new Date(firstOpenDay.getFullYear(), firstOpenDay.getMonth(), 1) : undefined)}
                onActiveStartDateChange={({ activeStartDate }) => setCalendarMonth(activeStartDate)}
                prevLabel={<ChevronLeft aria-label="Mes anterior" />}
                nextLabel={<ChevronRight aria-label="Mes siguiente" />}
                prev2Label={<ChevronsLeft aria-label="Año anterior" />}
                next2Label={<ChevronsRight aria-label="Año siguiente" />}
                onChange={(value) => {
                  setNoticeDate(value);
                  if (!isAvailable(value)) return;
                  setFecha(value);
                  setHorario("");
                  setStep(2);
                }}
                value={fecha}
                tileDisabled={isDisabledDay}
                tileClassName={({ date }) =>
                  isAvailable(date) ? "available" : conflictingSlots(date).length ? "other-activity" : null
                }
              />
            </CustomCalendarWrapper>
            <Legend aria-label={isCatalan ? "Llegenda del calendari" : "Leyenda del calendario"}><span>{isCatalan ? "Places disponibles" : "Plazas disponibles"}</span><span>{isCatalan ? "Una altra activitat · prem per veure" : "Otra actividad · pulsa para ver"}</span></Legend>
            {availabilityNotice}
          </>
        )}

        {step === 2 && (
          <>
            <ChangeDate type="button" onClick={() => setStep(1)}><ArrowLeft aria-hidden="true" />{isCatalan ? "Canviar el dia" : "Cambiar el día"}</ChangeDate>
            <Text>{t("reservas.unPaso")}</Text>

            <SummaryCard>
              <SummaryDate>{fecha?.toLocaleDateString(isCatalan ? "ca-ES" : "es-ES", { day: "numeric", month: "short", year: "numeric" })}</SummaryDate>
              <TimeNotice>
                <FaClock />
                <TimeText>{horario ? formatHorarioVisible(horario) : "Elige un horario"}</TimeText>
              </TimeNotice>
              <PriceLine>
                {t("reservas.precioLabel")} <PriceStrong>{tipoSeleccionado.precio}</PriceStrong>
              </PriceLine>
              <PriceLine>{minPersonas > 1 ? `Mínimo ${minPersonas} personas · máximo 9 por horario` : "Máximo 9 personas por horario · una sola actividad"}</PriceLine>
            </SummaryCard>

            {availabilityNotice}
            <Form onSubmit={handleSubmit} noValidate>
              <select aria-label={isCatalan ? "Horari" : "Horario"} required value={horario} onChange={(e)=>setHorario(e.target.value)} style={{padding:".96rem",fontSize:"1rem"}}>
                <option value="">Seleccionar horario</option>
                {getHorarios(fecha).map((time)=><option key={time} value={time}>{formatHorarioVisible(time)} · {getSlotAvailability(fecha,time).remaining} plazas</option>)}
              </select>
              <select aria-label={isCatalan ? "Persones" : "Personas"} required value={formData.personas} onChange={(e)=>setFormData({...formData,personas:e.target.value})} style={{padding:".96rem",fontSize:"1rem"}}>
                {Array.from({length:Math.max(0,(horario?getSlotAvailability(fecha,horario).remaining:9)-minPersonas+1)},(_,i)=>i+minPersonas).map((count)=><option key={count} value={count}>{count} {count===1?"persona":"personas"}</option>)}
              </select>
              <Input
                type="text"
                aria-label={t("reservas.placeholderNombreCorto")}
                placeholder={t("reservas.placeholderNombreCorto")}
                value={formData.nombre}
                onChange={(e) => handleInputChange("nombre", e.target.value)}
                onBlur={(e) =>
                  setFieldErrors((prev) => ({
                    ...prev,
                    nombre: validateField("nombre", e.target.value),
                  }))
                }
                aria-invalid={!!fieldErrors.nombre}
              />
              {fieldErrors.nombre && <FieldError>{fieldErrors.nombre}</FieldError>}

              <Input
                type="email"
                aria-label={t("reservas.placeholderEmailCorto")}
                placeholder={t("reservas.placeholderEmailCorto")}
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                onBlur={(e) =>
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateField("email", e.target.value),
                  }))
                }
                aria-invalid={!!fieldErrors.email}
              />
              {fieldErrors.email && <FieldError>{fieldErrors.email}</FieldError>}

              <Input
                type="tel"
                aria-label={t("reservas.placeholderTelefonoCorto")}
                placeholder={t("reservas.placeholderTelefonoCorto")}
                value={formData.telefono}
                onChange={(e) => handleInputChange("telefono", e.target.value)}
                onBlur={(e) =>
                  setFieldErrors((prev) => ({
                    ...prev,
                    telefono: validateField("telefono", e.target.value),
                  }))
                }
                aria-invalid={!!fieldErrors.telefono}
              />
              {fieldErrors.telefono && <FieldError>{fieldErrors.telefono}</FieldError>}


              {formError && (
                <p style={{ color: "#d67447", fontSize: "0.95rem" }}>{formError}</p>
              )}

              <Button type="submit">{t("reservas.continuarPago")}</Button>
            </Form>
          </>
        )}
      </CalendarContainer>
      </BookingLayout>
    </Section>
  );
};

export default Reservas;
