import React, { useState } from "react";
import styled from "styled-components";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { useNavigate, useLocation } from "react-router-dom";
import { FaCalendarAlt, FaClock } from "react-icons/fa";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useTranslation } from "react-i18next";

const Section = styled.section`
  min-height: 100svh;
  background: #f3ecdf;
  padding: 8rem 1rem 6rem;
  text-align: left;

  @media (min-width: 768px) {
    padding: 11rem 4vw 8rem;
  }
`;

const Title = styled.h1`
  max-width: 12ch;
  margin: 0 auto;
  font-size: clamp(3rem, 8vw, 7rem);
  color: #214a3f;
  margin-bottom: 0.75rem;
  font-weight: 450;
  line-height: .88;
  letter-spacing: -.055em;
  text-wrap: balance;
`;

const SubText = styled.p`
  max-width: 660px;
  margin: 1.3rem auto 3rem;
  color: #6d6762;
  font-size: clamp(0.98rem, 3.8vw, 1.2rem);
  padding: 0;
  border-radius: 0;
  background: transparent;
  border: 0;
  box-shadow: none;
  font-family: Arial, sans-serif;

  @media (min-width: 768px) {
    padding: 1.35rem 1.4rem;
  }
`;
const Text = styled.p`
  color: #2d5b4f;
  font-size: 0.86rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  padding: 0.2rem 0 0.7rem;

  @media (max-width: 768px) {
    font-size: 0.8rem;
    padding: 0.2rem 0 0.65rem;
  }

  @media (max-width: 480px) {
    font-size: 0.77rem;
    padding: 0.1rem 0 0.55rem;
  }
`;

const StepTitle = styled.h3`
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: #224e43;
  font-size: clamp(1.8rem, 6vw, 3rem);
  margin-bottom: 0.25rem;
  line-height: 1.05;
  letter-spacing: -0.01em;
`;

const StepHeader = styled.div`
  margin-bottom: 1.5rem;
`;

const StepHint = styled.p`
  color: #6b6259;
  font-size: 0.82rem;
  margin: 0.12rem 0 0.55rem;
  font-family: Arial, sans-serif;
`;

const ActivityPill = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0.55rem 0.8rem;
  border-radius: 0;
  border: 0;
  border-left: 2px solid #cf7046;
  background: transparent;
  color: #245147;
  font-weight: 700;
  font-size: 0.88rem;
  letter-spacing: 0.02em;
  max-width: 100%;
  margin: 0 auto;
`;

const SummaryCard = styled.div`
  background: #d9e7a8;
  border: 0;
  padding: 1.4rem;
  border-radius: 0;
  margin-bottom: 1.5rem;
  box-shadow: none;
`;

const SummaryDate = styled.strong`
  font-size: clamp(2.35rem, 12vw, 3.8rem);
  color: #1f4b40;
  display: block;
  line-height: 1;
  letter-spacing: -0.02em;
  margin-bottom: 0.65rem;
`;

const PriceLine = styled.p`
  margin-top: 0.55rem;
  color: #675f56;
  font-size: 1rem;
  letter-spacing: 0.01em;
`;

const PriceStrong = styled.span`
  color: #1f4b40;
  font-weight: 800;
`;

const TimeNotice = styled.div`
  background: transparent;
  border-top: 1px solid rgba(45, 91, 79, 0.24);
  border-bottom: 1px solid rgba(45, 91, 79, 0.24);
  border-radius: 0;
  padding: 0.82rem 0.95rem;
  margin-bottom: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  color: #1f4b40;
  box-shadow: none;

  svg {
    font-size: 1.2rem;
  }
`;

const TimeText = styled.span`
  font-size: clamp(2rem, 10vw, 2.8rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1;
`;

const CalendarContainer = styled.div`
  max-width: 680px;
  margin: 0.85rem auto 0;
  background: #faf6ed;
  padding: 1rem 0.92rem 1.1rem;
  border-radius: 0;
  border-top: 1px solid rgba(45, 91, 79, 0.2);
  border-bottom: 1px solid rgba(45, 91, 79, 0.2);
  box-shadow: none;

  @media (min-width: 768px) {
    margin: 2rem auto;
    padding: 2.2rem;
    border-radius: 0;
  }
`;

const CustomCalendarWrapper = styled.div`
  display: flex;
  justify-content: center;

  .react-calendar {
    width: 100% !important;
    max-width: 750px;
    font-size: 0.9rem;
    padding: 0.6rem;
    border-radius: 0;
    background: transparent;
    border: none;

    @media (min-width: 768px) {
      font-size: 1rem;
      padding: 1.5rem;
      border-radius: 20px;
    }
  }

  .react-calendar__navigation {
    margin-bottom: 1.5rem;
  }

  .react-calendar__navigation button {
    font-size: 1.2rem;
    color: #3f6b5a;
    background: none;

    svg {
      display: block;
      width: 1.25rem;
      height: 1.25rem;
      margin: 0 auto;
    }
  }

  .react-calendar__month-view__weekdays {
    text-transform: uppercase;
    font-size: 0.75rem;
    color: #999;
    margin-bottom: 0.5rem;
  }

  .react-calendar__month-view__days {
    display: grid !important;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;

    @media (min-width: 768px) {
      gap: 6px;
    }
  }

  .react-calendar__tile {
    aspect-ratio: 1 / 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.95rem;
    border-radius: 0;
    background: transparent;
    color: #4a4a4a;
    transition: all 0.2s ease;
  }

  .react-calendar__tile:enabled:hover {
    color: #d67447;
    transform: scale(1.05);
  }

  .react-calendar__tile--now {
    border: 1px solid rgba(0, 0, 0, 0.12);
  }

  .react-calendar__tile.available {
    background: rgba(214, 116, 71, 0.12);
    color: #d67447;
    font-weight: 600;
  }

  .react-calendar__tile.available:hover {
    background: #d67447;
    color: white;
  }

  .react-calendar__tile--active {
    background: #3f6b5a !important;
    color: white;
    transform: scale(1.08);
  }

  .react-calendar__tile--active:hover {
    background: #355a4b !important;
  }
`;

const Button = styled.button`
  background: #173f35;
  color: #fff;
  border: none;
  padding: 0.98rem 1.3rem;
  border-radius: 0;
  font-weight: 800;
  font-size: 1rem;
  letter-spacing: 0.01em;
  cursor: pointer;
  margin-top: 0.45rem;
  box-shadow: none;

  &:hover {
    background: #cf7046;
  }

  &:disabled {
    opacity: 0.72;
    filter: grayscale(0.2);
    cursor: not-allowed;
    box-shadow: 0 8px 16px rgba(36, 79, 67, 0.18);
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
  max-width: 520px;
  margin: 0.85rem auto 0.5rem;
`;

const Input = styled.input`
  padding: 0.96rem;
  min-height: 52px;
  border-radius: 0;
  border: 0;
  border-bottom: 1px solid rgba(45, 91, 79, 0.35);
  background: transparent;
  font-size: 1.02rem;
  color: #3f5f56;

  &::placeholder {
    color: #8b837a;
  }

  &:focus {
    outline: none;
    border-color: #2f6658;
    box-shadow: 0 0 0 3px rgba(45, 91, 79, 0.12);
  }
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
  const [step, setStep] = useState(1);
  const [fecha, setFecha] = useState(null);

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
  });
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
  // Mapa de disponibilidad explícita por fecha (YYYY-MM-DD) y por actividad.
  // Pinta cerámica (37€):
  // - 17:00 en: 04/09, 10/09, 11/09, 18/09, 25/09
  // - 10:00 en: 12/09, 19/09
  // Cerámica + vino: mismo día, turno 2 horas más tarde.
  const availabilityMap = {
    "2026-09-04": { pinta: ["17:00"], vino: ["19:00"] },
    "2026-09-10": { pinta: ["17:00"], vino: ["19:00"] },
    "2026-09-11": { pinta: ["17:00"], vino: ["19:00"] },
    "2026-09-18": { pinta: ["17:00"], vino: ["19:00"] },
    "2026-09-25": { pinta: ["17:00"], vino: ["19:00"] },
    "2026-09-12": { pinta: ["10:00"], vino: ["12:00"] },
    "2026-09-19": { pinta: ["10:00"], vino: ["12:00"] },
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

    const tipo = tipoSeleccionado?.tipo?.toLowerCase() || "";

    // Clases regulares: sábados desde 12 de septiembre de 2026 (inclusive), 10:00-12:00
    if (tipo.includes("clase")) {
      const selected = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const startClasses = new Date(2026, 8, 12); // septiembre = 8
      const isSaturday = date.getDay() === 6;

      if (!(selected >= startClasses && isSaturday)) return false;

      // Excluir los dos últimos sábados de diciembre del año
      const year = selected.getFullYear();
      const dec = 11; // diciembre
      const saturdays = [];
      for (let d = 1; d <= 31; d++) {
        const dt = new Date(year, dec, d);
        if (dt.getMonth() !== dec) break;
        if (dt.getDay() === 6) saturdays.push(new Date(year, dec, d));
      }

      const lastTwo = saturdays.slice(-2).map((d) => d.getDate());
      if (lastTwo.includes(selected.getDate())) return false;

      return true;
    }

    // Para otras actividades (pinta/vino) sólo fechas explícitas en availabilityMap
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;

    if (!availabilityMap[key]) return false;

    // Priorizar 'vino' cuando el tipo contenga ambos términos
    if (tipo.includes("vino")) return !!availabilityMap[key].vino;
    if (tipo.includes("pinta")) return !!availabilityMap[key].pinta;

    // Para otros tipos, no disponible por defecto
    return false;
  };

  const isDisabledDay = ({ date }) => !isAvailable(date);

  const getHorarios = (selectedDate = fecha) => {
    const tipo = tipoSeleccionado?.tipo?.toLowerCase() || "";

    // Clases: horario fijo
    if (tipo.includes("clase")) {
      if (!selectedDate) return [];
      const selected = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      const startClasses = new Date(2026, 8, 12);
      if (selected >= startClasses && selected.getDay() === 6) return ["10:00 - 12:00"];
      return [];
    }

    // Para pinta / vino: usar slots sólo si la fecha está en availabilityMap
    if (selectedDate) {
      const key = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(
        selectedDate.getDate()
      ).padStart(2, "0")}`;

      if (availabilityMap[key]) {
        if (tipo.includes("vino")) return availabilityMap[key].vino || [];
        if (tipo.includes("pinta")) return availabilityMap[key].pinta || [];
      }
    }

    return [];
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

    const esClase = tipoSeleccionado?.tipo?.toLowerCase().includes("clase");
    const horarioAsignado = getHorarios(fecha)[0] || "";
    const horarioFinal = esClase ? horarioAsignado || "10:00 - 12:00" : horarioAsignado;

    if (!horarioFinal) {
      setFormError(t("reservas.errorHorario"));
      return;
    }

    if (!tipoSeleccionado?.paymentLink) {
      alert(t("reservas.errorExperiencia"));
      return;
    }

    const reserva = {
      nombre: formData.nombre.trim(),
      email: formData.email.trim(),
      telefono: formData.telefono.trim(),
      fecha: fecha?.toLocaleDateString(),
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

      if (!response.ok) {
        throw new Error("No se pudo crear la sesion de pago");
      }

      const data = await response.json();

      if (!data?.url) {
        throw new Error("No se recibio la URL de pago");
      }

      window.location.href = data.url;
    } catch (_error) {
      if (tipoSeleccionado?.paymentLink) {
        window.location.href = tipoSeleccionado.paymentLink;
      } else {
        setFormError(t("reservas.errorPago"));
      }
    }
  };

  if (!tipoSeleccionado) {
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
      <Title>
        {tipoSeleccionado?.tipo || tipoSeleccionado?.titulo}
      </Title>

      <SubText>
        {tipoSeleccionado?.descripcion ||
          t("reservas.eligeExperiencia")}
      </SubText>

      <CalendarContainer>
        {step === 1 && (
          <>
            <StepHeader>
              <StepTitle>
                <FaCalendarAlt />
                {t("reservas.eligeDia")}
              </StepTitle>
              <StepHint>{t("reservas.estasPorReservar")}</StepHint>
              <ActivityPill>{tipoSeleccionado.tipo || tipoSeleccionado.titulo}</ActivityPill>
            </StepHeader>

            <CustomCalendarWrapper>
              <Calendar
                locale={i18n.language?.startsWith("ca") ? "ca-ES" : "es-ES"}
                prevLabel={<ChevronLeft aria-label="Mes anterior" />}
                nextLabel={<ChevronRight aria-label="Mes siguiente" />}
                prev2Label={<ChevronsLeft aria-label="Año anterior" />}
                next2Label={<ChevronsRight aria-label="Año siguiente" />}
                onChange={(value) => {
                  setFecha(value);
                  setStep(2);
                }}
                value={fecha}
                tileDisabled={isDisabledDay}
                tileClassName={({ date }) =>
                  isAvailable(date) ? "available" : null
                }
              />
            </CustomCalendarWrapper>
          </>
        )}

        {step === 2 && (
          <>
            <Text>{t("reservas.unPaso")}</Text>

            <SummaryCard>
              <SummaryDate>{fecha?.toLocaleDateString()}</SummaryDate>
              <TimeNotice>
                <FaClock />
                <TimeText>{formatHorarioVisible(getHorarios(fecha)[0])}</TimeText>
              </TimeNotice>
              <PriceLine>
                {t("reservas.precioLabel")} <PriceStrong>{tipoSeleccionado.precio}</PriceStrong>
              </PriceLine>
            </SummaryCard>

            <Form onSubmit={handleSubmit} noValidate>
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
    </Section>
  );
};

export default Reservas;
