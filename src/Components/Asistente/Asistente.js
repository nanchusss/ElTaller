import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Bot } from "lucide-react";
import { useTranslation } from "react-i18next";

/* --- STYLES (igual que tenías) --- */

const Container = styled.div`
  position: fixed;
  bottom: 90px;
  left: 20px;
  width: 370px;
  max-height: 480px;
  background: #fffaf3;
  border: 1px solid rgba(45, 91, 79, 0.2);
  border-radius: 18px;
  padding: 1rem;
  z-index: 1000;
  box-shadow: 0 18px 34px rgba(18, 31, 26, 0.16);
  overflow-y: auto;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    width: calc(100% - 40px);
    max-width: 370px;
  }
`;

const ToggleButton = styled.button`
  position: fixed;
  bottom: 18px;
  left: 14px;
  background: rgba(255, 250, 243, 0.95);
  color: #2d5b4f;
  border: 1px solid rgba(45, 91, 79, 0.24);
  border-radius: 999px;
  min-width: 112px;
  height: 48px;
  padding: 0 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  cursor: pointer;
  z-index: 1000;
  box-shadow: 0 10px 22px rgba(20, 40, 34, 0.16);
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    background: #2d5b4f;
    color: #fff;
  }

  @media (min-width: 768px) {
    left: 20px;
    bottom: 20px;
    min-width: 118px;
    height: 50px;
  }

  svg {
    font-size: 1rem;
  }
`;

const ToggleLabel = styled.span`
  font-size: 0.92rem;
  line-height: 1;
`;

const ChatBubble = styled.div`
  background-color: ${(props) => (props.$user ? "#d67646" : "#f0e3d3")};
  color: ${(props) => (props.$user ? "#fff" : "#2d5b4f")};
  border-radius: 16px;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  align-self: ${(props) => (props.$user ? "flex-end" : "flex-start")};
  max-width: 85%;
  font-size: 0.95rem;
`;

const InputBar = styled.div`
  display: flex;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid rgba(45, 91, 79, 0.16);
`;

const Input = styled.input`
  flex: 1;
  padding: 0.6rem 1rem;
  border-radius: 20px 0 0 20px;
  border: 1px solid rgba(45, 91, 79, 0.2);
`;

const SendButton = styled.button`
  padding: 0.6rem 1rem;
  border-radius: 0 20px 20px 0;
  border: 1px solid rgba(45, 91, 79, 0.2);
  background-color: #2d5b4f;
  color: white;
  cursor: pointer;
`;

const OptionList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const OptionButton = styled.button`
  background-color: rgba(45, 91, 79, 0.08);
  color: #2d5b4f;
  border: 1px solid rgba(45, 91, 79, 0.2);
  border-radius: 20px;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  cursor: pointer;

  &:hover {
    background-color: #2d5b4f;
    color: #fff;
  }
`;

/* --- UTILIDAD CLAVE (FIX REAL) --- */

const normalize = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/* --- COMPONENTE --- */

const AsistenteIA = () => {
  const { t, i18n } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: t("asistente.saludo"), user: false },
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    setMessages((prev) => {
      if (!prev.length) return [{ text: t("asistente.saludo"), user: false }];
      const updated = [...prev];
      if (!updated[0].user) {
        updated[0] = { ...updated[0], text: t("asistente.saludo") };
      }
      return updated;
    });
  }, [i18n.language, t]);

  const respuestaPorClave = {
    reservar: t("asistente.respuestas.comoReservo"),
    precio: t("asistente.respuestas.precio"),
    experiencia: t("asistente.respuestas.necesitoExperiencia"),
    ninos: t("asistente.respuestas.ninios"),
    eventos: t("asistente.respuestas.eventos"),
    pintar: t("asistente.respuestas.quePintar"),
    duracion: t("asistente.respuestas.duracion"),
    acompanar: t("asistente.respuestas.acompanar"),
    comida: t("asistente.respuestas.comidaBebida"),
    incluye: t("asistente.respuestas.queIncluye"),
    ubicacion: t("asistente.respuestas.ubicacion"),
  };

  const matchers = {
    reservar: ["como reservo", "com reservo", "reserva", "reservar"],
    precio: ["precio", "preu", "cuanto cuesta", "quant costa"],
    experiencia: ["necesito experiencia", "necessito experiencia", "experiencia previa"],
    ninos: ["es para ninos", "es per nens", "nens", "ninos"],
    eventos: ["haceis eventos", "feu esdeveniments", "eventos", "esdeveniments"],
    pintar: ["que puedo pintar", "que puc pintar", "pintar"],
    duracion: ["cuanto dura", "quant dura", "duracion", "durada"],
    acompanar: ["puedo llevar a alguien", "puc portar algu", "acompanado", "acompanyat"],
    comida: ["hay comida o bebida", "hi ha menjar o beguda", "bebida", "beguda"],
    incluye: ["que incluye", "que esta incluido", "que inclou", "incluido", "inclos"],
    ubicacion: ["donde estais", "donde esta", "ubicacion", "on sou", "on esta", "adreca"],
  };

  const getResponseByInput = (texto) => {
    const pregunta = normalize(texto);
    const key = Object.keys(matchers).find((matcherKey) =>
      matchers[matcherKey].some((pattern) => pregunta.includes(normalize(pattern)))
    );

    return key ? respuestaPorClave[key] : t("asistente.respuestas.default");
  };

  const handleSend = (texto = input) => {
    if (!texto.trim()) return;
    const respuesta = getResponseByInput(texto);

    setMessages((prev) => [
      ...prev,
      { text: texto, user: true },
      { text: respuesta, user: false },
    ]);

    setInput("");
  };

  const opciones = [
    { key: "reservar", label: t("asistente.opciones.1") },
    { key: "precio", label: t("asistente.opciones.2") },
    { key: "experiencia", label: t("asistente.opciones.3") },
    { key: "ninos", label: t("asistente.opciones.4") },
    { key: "eventos", label: t("asistente.opciones.5") },
    { key: "pintar", label: t("asistente.opciones.6") },
    { key: "duracion", label: t("asistente.opciones.7") },
    { key: "acompanar", label: t("asistente.opciones.8") },
    { key: "comida", label: t("asistente.opciones.9") },
    { key: "incluye", label: t("asistente.opciones.10") },
    { key: "ubicacion", label: t("asistente.opciones.11") },
  ];

  const handleOptionClick = (option) => {
    const respuesta = respuestaPorClave[option.key] || t("asistente.respuestas.default");
    setMessages((prev) => [...prev, { text: option.label, user: true }, { text: respuesta, user: false }]);
  };

  return (
    <>
      <ToggleButton onClick={() => setIsOpen(!isOpen)}>
        <Bot size={18} strokeWidth={1.7} />
        <ToggleLabel>{isOpen ? t("asistente.cerrar") : t("asistente.ayuda")}</ToggleLabel>
      </ToggleButton>

      {isOpen && (
        <Container>
          {messages.map((msg, idx) => (
            <ChatBubble key={idx} $user={msg.user}>
              {msg.text}
            </ChatBubble>
          ))}

          <OptionList>
            {opciones.map((op) => (
              <OptionButton key={op.key} onClick={() => handleOptionClick(op)}>
                {op.label}
              </OptionButton>
            ))}
          </OptionList>

          <InputBar>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("asistente.placeholder")}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <SendButton onClick={() => handleSend()}>
              {t("asistente.enviar")}
            </SendButton>
          </InputBar>
        </Container>
      )}
    </>
  );
};

export default AsistenteIA;
