// src/Components/Contacto/Contacto.js
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useLocation, useNavigate } from "react-router-dom";
import ilustracion from "./images/ilustracion.png";
import { useTranslation } from "react-i18next";
import emailjs from "@emailjs/browser"; // Importación de EmailJS

// ...styled-components (sin cambios)

const Section = styled.section`
  background-color: #fff9f0;
  padding: 4rem 1.5rem;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: #5a7263;
  margin-bottom: 1rem;
`;

const SubText = styled.p`
  max-width: 700px;
  margin: 0 auto 2rem auto;
  color: #6d6762;
  font-size: 1.1rem;
`;

const Ilustracion = styled.img`
  max-width: 320px;
  width: 100%;
  margin: 2rem auto;
  display: block;
  border-radius: 12px;
`;

const Form = styled.form`
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Input = styled.input`
  padding: 0.8rem 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 1rem;
`;

const Textarea = styled.textarea`
  padding: 0.8rem 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
`;

const Button = styled.button`
  background-color: #f0b65b;
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  font-size: 1.2rem;
  cursor: pointer;
  align-self: center;

  &:hover {
    background-color: #dda94f;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Message = styled.p`
  margin-top: 1rem;
  color: ${(props) => (props.success ? "#5a7263" : "#e74c3c")};
`;

const Contacto = () => {
  const { t } = useTranslation();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const evento = new URLSearchParams(location.search).get("evento");
    if (evento) {
      setMensaje(`${t("contacto.consultaEvento", { defaultValue: "Hola, me gustaría recibir información sobre" })} ${evento}.`);
    }
  }, [location.search, t]);

  const nombreValido = (value) => /^[A-Za-zÀ-ÿ' -]{2,}$/.test(value.trim());
  const emailValido = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  const mensajeValido = (value) => value.trim().length >= 10;

  const isFormValid = nombreValido(nombre) && emailValido(email) && mensajeValido(mensaje);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!nombre.trim() || !email.trim() || !mensaje.trim()) {
      setEstado({
        success: false,
        msg: t("contacto.errorCampos"),
      });
      return;
    }

    if (!nombreValido(nombre)) {
      setEstado({ success: false, msg: t("contacto.errorNombreInvalido") });
      return;
    }

    if (!emailValido(email)) {
      setEstado({ success: false, msg: t("contacto.errorEmailInvalido") });
      return;
    }

    if (!mensajeValido(mensaje)) {
      setEstado({ success: false, msg: t("contacto.errorMensajeInvalido") });
      return;
    }

    const templateParams = {
      nombre: nombre.trim(),
      email: email.trim(),
      mensaje: mensaje.trim(),
    };

    emailjs
      .send(
        "service_pgxu3ij", // tu Service ID
        "template_4m5n9ur", // tu Template ID
        templateParams,
        "y6n4qGd0Vvdb2QmoH" // tu Public Key
      )
      .then(() => {
        setEstado({
          success: true,
          msg: t("contacto.enviado"),
        });
        setNombre("");
        setEmail("");
        setMensaje("");

        setTimeout(() => {
          navigate("/gracias-contacto");
        }, 1500);
      })
      .catch((error) => {
        console.error("Error al enviar:", error);
        setEstado({
          success: false,
          msg: t("contacto.errorEnvio"),
        });
      });
  };

  return (
    <Section>
      <Title>{t("contacto.titulo")}</Title>
      <Ilustracion src={ilustracion} alt={t("contacto.altIlustracion")} />
      <SubText>{t("contacto.subtexto")}</SubText>

      <Form onSubmit={handleSubmit}>
        <Input
          type="text"
          placeholder={t("contacto.placeholderNombre")}
          value={nombre}
          required
          minLength={2}
          onChange={(e) => setNombre(e.target.value)}
        />
        <Input
          type="email"
          placeholder={t("contacto.placeholderEmail")}
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
        />
        <Textarea
          rows="5"
          placeholder={t("contacto.placeholderMensaje")}
          value={mensaje}
          required
          minLength={10}
          onChange={(e) => setMensaje(e.target.value)}
        />
        <Button type="submit" disabled={!isFormValid}>{t("contacto.boton")}</Button>
        {estado && <Message success={estado.success}>{estado.msg}</Message>}
      </Form>
    </Section>
  );
};

export default Contacto;
