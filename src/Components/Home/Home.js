import styled from "styled-components";
import { useState, useEffect } from "react";
import { NavLink, useNavigate} from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import pintando from "./Images/clientapintando.jpeg";
import AvisoPopup from "../AvisoPopup/AvisoPopup";

import estanteria1 from "./Images/tallerestanteria.jpeg";
import taller1 from "./Images/taller2.jpeg";
import taller2 from "./Images/taller3.jpeg";
import taller3 from "./Images/tallerbonito.jpeg";
import taller4 from "./Images/tallervacio2.jpeg";
import taza from "./Images/taza.jpg.webp";

import evento2 from "./Images/cumpleanosinfantil.png"; 
import evento3 from "./Images/mujeresceramicayvino.png";
import bannerVideo from "./Images/videoeltallerdefinitivo.mp4";
import AsistenteIA from "../Asistente/Asistente";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet";

import { keyframes } from "styled-components";

// Animations
const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const zoomIn = keyframes`
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
`;

const parallaxEffect = keyframes`
  from {
    transform: translateY(-30px);
  }
  to {
    transform: translateY(0);
  }
`;

/* HERO VIDEO */

const Hero = styled.section`
  height: 100vh;
  position: relative;
  overflow: hidden;
`;

const Video = styled.video`
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.4);
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  text-align: center;
  padding: 2rem;
`;

/* CARDS */

const CardsWrapper = styled.div`
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  gap: 2rem;
`;

const Card = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: center;
  cursor: pointer;

  opacity: 0;
  transform: translateY(60px);
  animation: ${fadeUp} 0.8s ease forwards;

  &:nth-child(2) {
    animation-delay: 0.2s;
  }

  &:nth-child(3) {
    animation-delay: 0.4s;
  }

  &:hover {
    transform: scale(1.03);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const CardImage = styled.img`
  width: 100%;
  height: 420px;
  object-fit: cover;
  border-radius: 20px;
  animation: ${zoomIn} 0.5s ease-out;
`;

/* HIGHLIGHT SECTION */

const HighlightBlock = styled.section`
  position: relative;
  height: 70vh;
  max-width: 1200px;
  margin: 4rem auto;
  border-radius: 30px;
  overflow: hidden;

  animation: ${parallaxEffect} 1s ease;
`;

/* GALLERY */
const Gallery = styled.div`
  display: flex;
  gap: 2rem;
  overflow-x: auto;
  padding: 2rem 0;
`;

const GalleryImg = styled.img`
  width: 260px;
  height: 320px;
  object-fit: cover;
  border-radius: 16px;
  opacity: 0;
  animation: ${fadeUp} 1s ease forwards;

  &:hover {
    transform: scale(1.05);
  }
`;

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      document.querySelectorAll(".fade-in").forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          el.classList.add("visible");
        }
      });
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <Hero>
        <Video autoPlay muted loop playsInline>
          <source src={bannerVideo} type="video/mp4" />
        </Video>
        <Overlay />
        <HeroContent>
          <h1>{t("home.title")}</h1>
          <p>{t("home.subtitle")}</p>
          <NavLink to="/experiencias">{t("home.ctaButton")}</NavLink>
        </HeroContent>
      </Hero>

      <CardsWrapper>
        <Card><CardImage src={pintando} /></Card>
        <Card><CardImage src={taller1} /></Card>
        <Card><CardImage src={taza} /></Card>
      </CardsWrapper>

      <HighlightBlock>
        <img src={evento2} alt="Eventos" />
      </HighlightBlock>

      <Gallery>
        {[pintando, taller2, taller3].map((src, idx) => <GalleryImg key={idx} src={src} />)}
      </Gallery>
    </>
  );
};

export default Home;