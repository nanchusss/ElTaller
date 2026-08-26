import styled, { keyframes } from "styled-components";
import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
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
import bannerVideo from "./Images/videoeltallerdefinitivo-web.mp4";
import AsistenteIA from "../Asistente/Asistente";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet";

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const Hero = styled.section`
  min-height: calc(100svh - 92px);
  position: relative;
  overflow: hidden;
  isolation: isolate;
`;

const Video = styled.video`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(20, 23, 21, 0.28) 0%, rgba(20, 23, 21, 0.54) 70%, rgba(20, 23, 21, 0.62) 100%);
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  min-height: calc(100svh - 92px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
  text-align: center;
  padding: 2.4rem 1.2rem 2rem;
`;

const Title = styled.h1`
  color: #fff;
  font-size: clamp(3.4rem, 11vw, 8.2rem);
  line-height: 0.98;
  letter-spacing: -0.02em;
  text-wrap: balance;
`;

const Subtitle = styled.p`
  font-size: clamp(1.55rem, 5vw, 2.15rem);
  color: rgba(255, 255, 255, 0.95);
  margin-top: 1.1rem;
  max-width: 18ch;
  line-height: 1.25;
  text-wrap: pretty;
`;

const CTA = styled(NavLink)`
  margin-top: 1.8rem;
  padding: 1rem 2rem;
  border-radius: 999px;
  background: #d67646;
  color: white;
  text-decoration: none;
  font-size: clamp(1rem, 4vw, 1.32rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  box-shadow: 0 12px 22px rgba(214, 118, 70, 0.32);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;

  &:hover {
    background: #c96737;
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 16px 30px rgba(214, 118, 70, 0.35);
  }
`;

const Section = styled.section`
  background: transparent;
  padding: 3.5rem 1rem;

  @media (min-width: 768px) {
    padding: 5rem 1.5rem;
  }
`;

const CardsWrapper = styled.div`
  max-width: 1140px;
  margin: 0 auto;
  display: grid;
  gap: 1rem;

  @media (min-width: 768px) {
    gap: 1.35rem;
  }
`;

const Card = styled.article`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.15rem;
  align-items: center;
  background:
    radial-gradient(circle at 100% 0%, rgba(214, 118, 70, 0.15), transparent 35%),
    #fffaf3;
  border: 1px solid rgba(45, 91, 79, 0.14);
  border-radius: 14px;
  padding: 0.85rem;
  box-shadow: 0 18px 34px rgba(21, 26, 24, 0.1);
  overflow: hidden;
  position: relative;
  opacity: 0;
  transform: translateY(28px);
  animation: ${fadeUp} 0.75s ease forwards;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, #2d5b4f 0%, #d67646 55%, rgba(214, 118, 70, 0.3) 100%);
  }

  &:nth-child(2) {
    animation-delay: 0.15s;
  }

  &:nth-child(3) {
    animation-delay: 0.3s;
  }

  @media (min-width: 900px) {
    grid-template-columns: 1fr 1fr;
    gap: 1.4rem;
    padding: 0.95rem;

    &:nth-child(even) img {
      order: 2;
    }

    &:nth-child(even) div {
      order: 1;
    }
  }
`;

const CardImage = styled.img`
  width: 100%;
  height: clamp(250px, 42vw, 430px);
  object-fit: cover;
  border-radius: 11px;
`;

const CardText = styled.div`
  display: grid;
  align-content: center;
  gap: 0.75rem;
  padding: 0.55rem;
`;

const CardTag = styled.span`
  display: inline-flex;
  align-items: center;
  justify-self: start;
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.13em;
  color: #2d5b4f;
  border: 1px solid rgba(45, 91, 79, 0.2);
  background: rgba(255, 255, 255, 0.58);
  border-radius: 999px;
  padding: 0.27rem 0.58rem;
`;

const CardTitle = styled.h3`
  font-size: clamp(1.75rem, 7vw, 2.5rem);
  line-height: 1.05;
  text-wrap: balance;
`;

const CardDesc = styled.p`
  color: #635d56;
  font-size: clamp(1.02rem, 3.95vw, 1.28rem);
  line-height: 1.45;
`;

const CardButton = styled(NavLink)`
  justify-self: start;
  margin-top: 0.2rem;
  padding: 0.82rem 1.35rem;
  border-radius: 10px;
  background: linear-gradient(135deg, #2d5b4f 0%, #24473e 100%);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s ease, background 0.2s ease;

  &:hover {
    background: linear-gradient(135deg, #24473e 0%, #1e3933 100%);
    color: #fff;
    transform: translateY(-1px);
  }

  @media (max-width: 899px) {
    justify-self: center;
  }
`;

const HowSection = styled.section`
  max-width: 1140px;
  margin: 0 auto;
  padding: 2.4rem 1rem 1.5rem;
  border-radius: 14px;
  background:
    radial-gradient(circle at 12% 6%, rgba(214, 118, 70, 0.18), transparent 28%),
    radial-gradient(circle at 100% 0%, rgba(33, 80, 69, 0.2), transparent 42%),
    linear-gradient(160deg, #f6ebdc 0%, #f2decb 100%);
  border: 1px solid rgba(35, 79, 68, 0.16);
  box-shadow: 0 26px 40px rgba(24, 29, 27, 0.14);
  position: relative;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 1.3rem;
    left: 1rem;
    width: 62px;
    height: 2px;
    background: #d67646;
    border-radius: 99px;
    opacity: 0.95;
  }

  &::after {
    content: "";
    position: absolute;
    right: -32px;
    top: -32px;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgba(35, 79, 68, 0.08);
  }

  @media (min-width: 768px) {
    padding: 3rem 2.8rem 2.4rem;

    &::before {
      left: 2.8rem;
      top: 1.8rem;
      width: 78px;
    }

    &::after {
      right: -40px;
      top: -40px;
      width: 170px;
      height: 170px;
    }
  }
`;

const HowHeader = styled.div`
  text-align: left;
  margin: 0.6rem 0 1.6rem;

  @media (max-width: 767px) {
    text-align: center;
  }
`;

const HowEyebrow = styled.p`
  font-size: 0.75rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #7f6a57;
  margin-bottom: 0.45rem;
  font-weight: 700;
`;

const HowTitle = styled.h2`
  font-size: clamp(2rem, 8.5vw, 3.45rem);
  color: #234f44;
  line-height: 1.03;
  text-wrap: balance;
`;

const HowSubtitle = styled.p`
  margin-top: 0.65rem;
  font-size: clamp(1.04rem, 4vw, 1.24rem);
  color: #5b534b;
  max-width: 36ch;
  line-height: 1.5;

  @media (max-width: 767px) {
    margin-left: auto;
    margin-right: auto;
  }
`;

const StepsGrid = styled.ol`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.9rem;
`;

const StepCard = styled.li`
  position: relative;
  background: rgba(255, 255, 255, 0.55);
  border-radius: 10px;
  padding: 1rem 1rem 1rem 1.15rem;
  border: 1px solid rgba(35, 79, 68, 0.14);
  box-shadow: 0 10px 24px rgba(35, 79, 68, 0.08);

  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    width: 2px;
    height: 100%;
    background: linear-gradient(180deg, #d67646 0%, rgba(214, 118, 70, 0.3) 100%);
  }
`;

const StepTitle = styled.h3`
  font-size: clamp(1.58rem, 6.2vw, 2rem);
  color: #234f44;
  line-height: 1.1;
  margin: 0;
  text-wrap: balance;
`;

const StepText = styled.p`
  margin-top: 0.45rem;
  font-size: clamp(1rem, 4.1vw, 1.16rem);
  line-height: 1.48;
  color: #6a625a;
`;

const QuietNote = styled.p`
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px dashed rgba(35, 79, 68, 0.24);
  font-size: 0.95rem;
  line-height: 1.5;
  color: #4c5f57;

  @media (max-width: 767px) {
    text-align: center;
  }
`;

const QuietStrong = styled.span`
  color: #234f44;
  font-weight: 700;
`;

const AboutSection = styled.section`
  padding: 3.2rem 1rem 2rem;
  text-align: left;
  background: transparent;
`;

const AboutContent = styled.div`
  max-width: 1110px;
  margin: 0 auto;
  background:
    radial-gradient(circle at 90% 15%, rgba(214, 118, 70, 0.16), transparent 38%),
    linear-gradient(160deg, #fff9f1 0%, #f8ecde 100%);
  border: 1px solid rgba(45, 91, 79, 0.16);
  border-radius: 14px;
  padding: 1.3rem 1rem;
  box-shadow: 0 20px 38px rgba(31, 37, 34, 0.1);
  animation: ${fadeUp} 1s ease forwards;

  @media (min-width: 900px) {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    gap: 1.4rem;
    align-items: start;
    padding: 1.8rem 1.6rem;
  }
`;

const AboutKicker = styled.p`
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #846f5e;
  margin-bottom: 0.45rem;
`;

const AboutTitle = styled.h2`
  font-size: clamp(2.1rem, 8vw, 3.8rem);
  margin-bottom: 0.8rem;
  color: #2d5b4f;
  line-height: 1.03;
  text-wrap: balance;
`;

const AboutLead = styled.p`
  color: #345d52;
  line-height: 1.46;
  margin-bottom: 0.9rem;
  font-size: clamp(1.2rem, 4.8vw, 1.55rem);
  font-weight: 700;
  padding-left: 0.65rem;
  border-left: 2px solid rgba(214, 118, 70, 0.7);
`;

const AboutText = styled.p`
  color: #6a625a;
  line-height: 1.58;
  margin-bottom: 0.85rem;
  font-size: clamp(1.02rem, 3.9vw, 1.32rem);
`;

const HighlightBlock = styled.section`
  position: relative;
  min-height: 460px;
  max-width: 1200px;
  margin: 2rem auto;
  border-radius: 18px;
  overflow: hidden;
`;

const HighlightImage = styled.img`
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const HighlightOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, rgba(241, 221, 199, 0.74) 0%, rgba(255, 245, 235, 0.58) 100%);
`;

const HighlightContent = styled.div`
  position: relative;
  z-index: 2;
  min-height: 460px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  max-width: 780px;
  margin: 0 auto;
  text-align: center;
  padding: 2rem 1.2rem;
`;

const HighlightTitle = styled.h2`
  font-size: clamp(2rem, 8vw, 3.2rem);
  color: #2d5b4f;
  margin-bottom: 0.7rem;
`;

const HighlightText = styled.p`
  color: #4a5f55;
  font-size: clamp(1.05rem, 4vw, 1.55rem);
  margin-bottom: 1.2rem;
`;

const HighlightButton = styled(NavLink)`
  padding: 0.8rem 1.35rem;
  border-radius: 12px;
  background: #d67646;
  color: #fff;
  text-decoration: none;
  font-weight: 700;

  &:hover {
    color: #fff;
    background: #c96737;
  }
`;

const Closing = styled.p`
  max-width: 800px;
  font-size: clamp(1.45rem, 6vw, 2.2rem);
  margin: 0 auto 0.65rem;
  text-align: center;
  color: #615951;
  line-height: 1.2;
  text-wrap: balance;
`;

const GalleryShell = styled.div`
  max-width: 1180px;
  margin: 0 auto;
  padding: 0.25rem 0;
`;

const GalleryHint = styled.p`
  text-align: center;
  font-size: 0.83rem;
  letter-spacing: 0.04em;
  text-transform: none;
  color: #7f7265;
  margin-bottom: 0.7rem;
`;

const Gallery = styled.div`
  display: flex;
  gap: 0.55rem;
  overflow-x: auto;
  padding: 0.5rem 0.1rem 0.35rem;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    height: 7px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(45, 91, 79, 0.28);
    border-radius: 999px;
  }
`;

const GalleryThumb = styled.button`
  flex: 0 0 auto;
  width: clamp(168px, 42vw, 278px);
  aspect-ratio: 3 / 4;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: 9px;
  overflow: hidden;
  scroll-snap-align: center;
  position: relative;
  cursor: pointer;
  box-shadow: 0 12px 26px rgba(19, 26, 24, 0.14);
  transform: translateY(0);
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 16px 30px rgba(19, 26, 24, 0.2);
  }

  &:focus-visible {
    outline: 2px solid #2d5b4f;
    outline-offset: 3px;
  }

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(10, 18, 16, 0) 40%, rgba(10, 18, 16, 0.18) 100%);
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  &:hover::after {
    opacity: 1;
  }

  &:nth-child(3n) {
    aspect-ratio: 1 / 1;
    width: clamp(146px, 35vw, 240px);
  }

  &:nth-child(4n) {
    aspect-ratio: 5 / 7;
    width: clamp(188px, 45vw, 300px);
  }

  @media (min-width: 768px) {
    width: clamp(230px, 24vw, 300px);

    &:nth-child(3n) {
      width: clamp(190px, 18vw, 240px);
    }

    &:nth-child(4n) {
      width: clamp(240px, 25vw, 310px);
    }
  }
`;

const GalleryImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 9px;
`;

const Lightbox = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(8, 10, 10, 0.96);
  backdrop-filter: blur(2px);
  display: flex;
  flex-direction: column;
`;

const LightboxTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0.9rem 0.5rem;
  color: #ede5d8;
`;

const LightboxCounter = styled.span`
  font-size: 0.76rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.75;
`;

const CloseButton = styled.button`
  border: 1px solid rgba(237, 229, 216, 0.24);
  background: rgba(237, 229, 216, 0.04);
  color: #ede5d8;
  border-radius: 7px;
  padding: 0.38rem 0.58rem;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;

  &:hover {
    background: rgba(237, 229, 216, 0.14);
  }
`;

const LightboxTrack = styled.div`
  flex: 1;
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  gap: 0;
  padding: 0;

  &::-webkit-scrollbar {
    display: none;
  }

  scrollbar-width: none;
`;

const LightboxSlide = styled.div`
  flex: 0 0 100%;
  min-width: 100%;
  padding: 0.2rem 0.75rem 0.45rem;
  display: flex;
  align-items: center;
  justify-content: center;
  scroll-snap-align: center;

  @media (min-width: 768px) {
    padding: 0.4rem 2rem 0.7rem;
  }
`;

const LightboxImage = styled.img`
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 74vh;
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.5);

  @media (max-width: 767px) {
    max-height: 70vh;
  }
`;

const LightboxThumbRail = styled.div`
  display: flex;
  gap: 0.4rem;
  overflow-x: auto;
  padding: 0.2rem 0.75rem 0.5rem;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(237, 229, 216, 0.28);
    border-radius: 999px;
  }
`;

const LightboxThumb = styled.button`
  flex: 0 0 auto;
  width: 46px;
  height: 58px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid rgba(237, 229, 216, ${(props) => (props.$active ? "0.75" : "0.22")});
  padding: 0;
  opacity: ${(props) => (props.$active ? 1 : 0.52)};
  transform: ${(props) => (props.$active ? "translateY(-2px)" : "none")};
  transition: opacity 0.2s ease, transform 0.2s ease;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

const SwipeHelp = styled.p`
  text-align: center;
  color: rgba(237, 229, 216, 0.75);
  font-size: 0.66rem;
  padding: 0 1rem 0.6rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  opacity: 0.65;

  @media (min-width: 768px) {
    font-size: 0.8rem;
  }
`;

const Home = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [avisoVisible, setAvisoVisible] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const lightboxTrackRef = useRef(null);
  const siteUrl = "https://eltalleraguaymanto.com";
  const lang = i18n.language?.startsWith("ca") ? "ca" : "es";
  const seoCopy =
    lang === "ca"
      ? {
          title: "Taller de ceràmica a Vilanova del Vallès | Prop de Granollers, Mollet i Alella",
          description:
            "Taller de ceràmica a Vilanova del Vallès per a famílies, parelles i grups de Granollers, Mollet, Montornès, la Roca, Alella i Vallromanes. Reserva experiències creatives i esdeveniments privats.",
          keywords:
            "taller ceràmica Vilanova del Vallès, ceràmica Granollers, taller creatiu Mollet, ceràmica Montornès del Vallès, pla la Roca del Vallès, activitat Alella, ceràmica Vallromanes",
          ogDescription:
            "Experiències de ceràmica prop de Granollers, Mollet, Montornès, la Roca, Alella i Vallromanes.",
          ogLocale: "ca_ES",
        }
      : {
          title: "Taller de cerámica en Vilanova del Vallès | Cerca de Granollers, Mollet y Alella",
          description:
            "Taller de cerámica en Vilanova del Vallès para familias, parejas y grupos de Granollers, Mollet, Montornès, La Roca, Alella y Vallromanes. Reserva experiencias creativas y eventos privados.",
          keywords:
            "taller cerámica Vilanova del Vallès, cerámica Granollers, taller creativo Mollet, cerámica Montornès del Vallès, plan La Roca del Vallès, actividad Alella, cerámica Vallromanes",
          ogDescription:
            "Experiencias de cerámica cerca de Granollers, Mollet, Montornès, La Roca, Alella y Vallromanes.",
          ogLocale: "es_ES",
        };
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ArtStudio",
    name: "El Taller de Aguaymanto",
    url: siteUrl,
    telephone: "+34 683 70 40 11",
    areaServed: [
      "Vilanova del Vallès",
      "Granollers",
      "Mollet del Vallès",
      "Montornès del Vallès",
      "La Roca del Vallès",
      "Alella",
      "Vallromanes",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vilanova del Vallès",
      addressRegion: "Barcelona",
      addressCountry: "ES",
    },
    makesOffer: [
      { "@type": "Offer", name: "Pinta tu cerámica" },
      { "@type": "Offer", name: "Clases de cerámica" },
      { "@type": "Offer", name: "Cerámica y vino para grupos" },
    ],
  };

  const galleryImages = [pintando, taller4, taza, estanteria1, taller1, taller2, taller3, evento2, evento3];

  useEffect(() => {
    const timer = setTimeout(() => {
      setAvisoVisible(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLightboxOpen) return;

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (!isLightboxOpen || !lightboxTrackRef.current) return;

    const slideWidth = lightboxTrackRef.current.clientWidth;
    lightboxTrackRef.current.scrollTo({
      left: slideWidth * activeImageIndex,
      behavior: "smooth",
    });
  }, [activeImageIndex, isLightboxOpen]);

  const openLightboxAt = (index) => {
    setActiveImageIndex(index);
    setIsLightboxOpen(true);
  };

  const handleLightboxScroll = () => {
    if (!lightboxTrackRef.current) return;
    const { scrollLeft, clientWidth } = lightboxTrackRef.current;
    const nextIndex = Math.round(scrollLeft / clientWidth);
    if (nextIndex !== activeImageIndex) {
      setActiveImageIndex(nextIndex);
    }
  };

  return (
    <>
      {avisoVisible && <AvisoPopup onClose={() => setAvisoVisible(false)} />}

      <Helmet>
        <title>{seoCopy.title}</title>
        <meta name="description" content={seoCopy.description} />
        <meta name="keywords" content={seoCopy.keywords} />
        <link rel="canonical" href={`${siteUrl}/`} />
        <meta property="og:title" content={seoCopy.title} />
        <meta property="og:description" content={seoCopy.ogDescription} />
        <meta property="og:image" content="/assets/taller-home-og.jpg" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={seoCopy.ogLocale} />
        <meta property="og:url" content={`${siteUrl}/`} />
        <meta name="robots" content="index, follow" />
        <script type="application/ld+json">{JSON.stringify(localBusinessSchema)}</script>
      </Helmet>

      <Hero>
        <Video autoPlay muted loop playsInline preload="metadata">
          <source src={bannerVideo} type="video/mp4" />
        </Video>
        <Overlay />
        <HeroContent>
          <Title>{t("home.title")}</Title>
          <Subtitle>{t("home.subtitle")}</Subtitle>
          <CTA to="/experiencias-ceramica-granollers">{t("home.ctaButton")}</CTA>
        </HeroContent>
      </Hero>

      <Section>
        <CardsWrapper>
          <Card onClick={() => navigate("/experiencias-ceramica-granollers")} style={{ cursor: "pointer" }}>
            <CardImage src={pintando} alt={t("home.alts.pinta")}/>
            <CardText>
              <CardTag>Best Seller</CardTag>
              <CardTitle>{t("home.feature2.title")}</CardTitle>
              <CardDesc>{t("home.feature2.text")}</CardDesc>
              <CardButton to="/experiencias-ceramica-granollers">{t("home.ctaExperiencias")}</CardButton>
            </CardText>
          </Card>

          <Card onClick={() => navigate("/eventos")} style={{ cursor: "pointer" }}>
            <CardImage src={evento3} alt={t("home.alts.eventos")}/>
            <CardText>
              <CardTag>Grupos</CardTag>
              <CardTitle>{t("home.feature1.title")}</CardTitle>
              <CardDesc>{t("home.feature1.text")}</CardDesc>
              <CardButton to="/eventos">{t("home.ctaEventos")}</CardButton>
            </CardText>
          </Card>

          <Card onClick={() => navigate("/regala-pinta-tu-ceramica-granollers")} style={{ cursor: "pointer" }}>
            <CardImage src={taza} alt={t("home.alts.regalo")}/>
            <CardText>
              <CardTag>Gift Experience</CardTag>
              <CardTitle>{t("home.feature3.title")}</CardTitle>
              <CardDesc>{t("home.feature3.text")}</CardDesc>
              <CardButton to="/regala-pinta-tu-ceramica-granollers">{t("home.ctaRegala")}</CardButton>
            </CardText>
          </Card>
        </CardsWrapper>
      </Section>

      <Section>
        <HowSection>
          <HowHeader>
            <HowEyebrow>{t("home.process.eyebrow")}</HowEyebrow>
            <HowTitle>{t("home.process.title")}</HowTitle>
            <HowSubtitle>{t("home.process.subtitle")}</HowSubtitle>
          </HowHeader>

          <StepsGrid>
            <StepCard>
              <StepTitle>{t("home.process.step1.title")}</StepTitle>
              <StepText>{t("home.process.step1.text")}</StepText>
            </StepCard>

            <StepCard>
              <StepTitle>{t("home.process.step2.title")}</StepTitle>
              <StepText>{t("home.process.step2.text")}</StepText>
            </StepCard>

            <StepCard>
              <StepTitle>{t("home.process.step3.title")}</StepTitle>
              <StepText>{t("home.process.step3.text")}</StepText>
            </StepCard>
          </StepsGrid>

          <QuietNote>
            <QuietStrong>{t("home.process.calmStrong")}</QuietStrong> {t("home.process.calmText")}
          </QuietNote>
        </HowSection>
      </Section>

      <AboutSection>
        <AboutContent>
          <div>
            <AboutKicker>{t("home.aboutKicker")}</AboutKicker>
            <AboutTitle>{t("quienes.titulo")}</AboutTitle>
          </div>
          <div>
            <AboutLead>{t("quienes.p1")}</AboutLead>
            <AboutText>{t("quienes.p2")}</AboutText>
            <AboutText>{t("quienes.p3")}</AboutText>
          </div>
        </AboutContent>
      </AboutSection>

      <HighlightBlock>
        <HighlightImage src={evento2} alt={t("home.alts.highlight")}/>
        <HighlightOverlay />
        <HighlightContent>
          <HighlightTitle>{t("eventos.titulo")}</HighlightTitle>
          <HighlightText>{t("eventos.subtexto")}</HighlightText>
          <HighlightButton to="/eventos">{t("home.moreInfo")}</HighlightButton>
        </HighlightContent>
      </HighlightBlock>

      <Section>
        <Closing>{t("home.galleryTitle")}</Closing>
        <GalleryShell>
          <GalleryHint>{t("home.galleryHint")}</GalleryHint>
          <Gallery>
            {galleryImages.map((img, i) => (
              <GalleryThumb key={i} type="button" onClick={() => openLightboxAt(i)} aria-label={`${t("home.openImage")} ${i + 1}`}>
                <GalleryImg src={img} alt={`${t("home.galleryImageAlt")} ${i + 1}`} loading="lazy" />
              </GalleryThumb>
            ))}
          </Gallery>
        </GalleryShell>
      </Section>

      {isLightboxOpen && (
        <Lightbox>
          <LightboxTop>
            <LightboxCounter>{String(activeImageIndex + 1).padStart(2, "0")} / {String(galleryImages.length).padStart(2, "0")}</LightboxCounter>
            <CloseButton type="button" onClick={() => setIsLightboxOpen(false)}>{t("home.close")}</CloseButton>
          </LightboxTop>

          <LightboxTrack ref={lightboxTrackRef} onScroll={handleLightboxScroll}>
            {galleryImages.map((img, i) => (
              <LightboxSlide key={i}>
                <LightboxImage src={img} alt={`${t("home.zoomedImage")} ${i + 1}`} />
              </LightboxSlide>
            ))}
          </LightboxTrack>

          <LightboxThumbRail>
            {galleryImages.map((img, i) => (
              <LightboxThumb
                key={i}
                type="button"
                $active={i === activeImageIndex}
                onClick={() => setActiveImageIndex(i)}
                aria-label={`${t("home.goToImage")} ${i + 1}`}
              >
                <img src={img} alt={`${t("home.thumbnail")} ${i + 1}`} />
              </LightboxThumb>
            ))}
          </LightboxThumbRail>

          <SwipeHelp>{t("home.swipeHelp")}</SwipeHelp>
        </Lightbox>
      )}

      <AsistenteIA />
    </>
  );
};

export default Home;
