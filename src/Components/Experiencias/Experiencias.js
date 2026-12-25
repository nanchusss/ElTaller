import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { NavLink } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { FaCheckCircle, FaClock, FaUsers, FaStar } from "react-icons/fa";
import { ArrowUpRight, ChevronDown, Coffee } from "lucide-react";
import pintura from "./Images/pintando2.jpeg";
import vino from "./Images/ceramica.png";
import vino1 from "./Images/vino.png";

const rise = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const Wrapper = styled.section`
  padding: 7rem 1rem 5rem;
  background: #f3ecdf;

  @media (min-width: 900px) {
    padding: 10rem 4vw 8rem;
  }

@media(min-width:1000px){padding:6.5rem 4vw 2rem;}

@media(max-width:999px){padding:6rem 1rem 3rem;}
`;

const Container = styled.div`
  max-width: 1440px;
  margin: 0 auto;
`;

const Hero = styled.div`
  text-align: left;
  margin-bottom: clamp(4rem, 9vw, 9rem);
  animation: ${rise} 0.55s ease both;

@media(min-width:1000px){display:grid;grid-template-columns:1.05fr 1fr;column-gap:3rem;row-gap:.65rem;margin-bottom:1.5rem;}

@media(max-width:999px){margin-bottom:1.5rem;}
`;

const Eyebrow = styled.p`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: Arial, sans-serif;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: .16em;
  text-transform: uppercase;
  color: #6f6256;

@media(min-width:1000px){grid-column:1;grid-row:1;margin:0;}
`;

const Title = styled.h1`
  margin-top: 0.55rem;
  color: #204a3f;
  max-width: 9ch;
  font-size: clamp(3.8rem, 11vw, 9rem);
  font-weight: 450;
  line-height: .82;
  letter-spacing: -.065em;
  text-wrap: balance;

@media(min-width:1000px){grid-column:1;grid-row:2 / span 2;margin:0;max-width:22ch;font-size:clamp(2.5rem,3.8vw,3.5rem);line-height:1.02;letter-spacing:-.04em;}

@media(max-width:999px){max-width:18ch;font-size:2.55rem;line-height:1.04;letter-spacing:-.04em;}
`;

const Subtitle = styled.p`
  margin: 1.5rem 0 0 auto;
  color: #5f5750;
  max-width: 42ch;
  font-family: Arial, sans-serif;
  font-size: clamp(1rem, 3.8vw, 1.25rem);
  line-height: 1.6;

@media(min-width:1000px){grid-column:2;grid-row:1 / span 2;margin:0;max-width:52ch;font-size:.95rem;line-height:1.5;}

@media(max-width:999px){margin:1rem 0 0;max-width:35ch;font-size:1rem;line-height:1.5;}
`;

const Perks = styled.div`
  margin: 1.5rem 0 0 auto;
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  justify-content: flex-start;
  max-width: 42rem;

@media(min-width:1000px){grid-column:2;grid-row:3;margin:0;max-width:none;gap:.6rem;}

@media(max-width:999px){margin:1rem 0 0;gap:.45rem;}
`;

const Perk = styled.span`
  border: 0;
  border-left: 1px solid rgba(45, 91, 79, 0.3);
  background: transparent;
  color: #2d5b4f;
  font-size: 0.83rem;
  border-radius: 0;
  padding: 0 0 0 .6rem;
  font-family: Arial, sans-serif;

@media(max-width:999px){font-size:.75rem;}
`;

const Grid = styled.div`
  display: grid;
  gap: 0;

@media(min-width:1000px){grid-template-columns:repeat(3,minmax(0,1fr));gap:1.5rem;align-items:stretch;}

@media(max-width:999px){gap:1.25rem;}
`;

const Card = styled.article`
  background: transparent;
  border-top: 1px solid rgba(23, 63, 53, .28);
  border-radius: 0;
  overflow: hidden;
  box-shadow: none;
  display: grid;
  grid-template-rows: auto 1fr;
  position: relative;
  animation: ${rise} 0.5s ease both;
  animation-delay: ${(props) => `${props.$delay || 0}s`};
  padding: 2rem 0;
  transition: padding-left 0.3s ease;

  &:hover {
    transform: none;
  }

  @media (min-width: 920px) {
    grid-template-columns: minmax(320px, .8fr) minmax(0, 1.2fr);
    grid-template-rows: 1fr;
    gap: clamp(3rem, 7vw, 8rem);
    padding: 4rem 0;
  }

@media(min-width:1000px){grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;gap:0;padding:1rem 0 0;}

@media(max-width:999px){border:1px solid rgba(23,63,53,.12);background:#fffaf2;border-radius:22px;padding:0;box-shadow:0 6px 24px rgba(67,51,29,.055);grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:0;}
`;

const ImageWrap = styled.div`
  position: relative;
  height: auto;
  aspect-ratio: 4 / 5;
  overflow: hidden;

  @media (min-width: 920px) {
    height: min(60vw, 580px);
    aspect-ratio: auto;
  }

@media(min-width:1000px){height:clamp(100px,17vh,170px);aspect-ratio:auto;}

@media(max-width:999px){height:154px;aspect-ratio:auto;margin:10px 10px 0;border-radius:15px;}
`;

const CardImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;

@media(max-width:999px){object-position:center 45%;}
`;

const Glow = styled.div`
  display: none;
`;

const CardBadge = styled.span`
  position: absolute;
  top: 0.8rem;
  left: 0.8rem;
  border-radius: 0;
  padding: 0.33rem 0.7rem;
  background: #d9e7a8;
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #173f35;
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;

@media(max-width:999px){top:.75rem;left:.75rem;border-radius:100px;background:#fff9ed;color:#173f35;border:1px solid rgba(23,63,53,.08);font:600 .75rem/1.3 Arial,sans-serif;letter-spacing:0;text-transform:none;padding:.45rem .7rem;box-shadow:0 2px 8px rgba(0,0,0,.06);}
`;

const CardBody = styled.div`
  padding: 1.5rem 0 0;
  display: grid;
  gap: 0.85rem;
  align-content: center;
  @media (min-width: 920px) { padding: 0; }

@media(min-width:1000px){padding:1rem 0 0;gap:.6rem;align-content:start;}

@media(max-width:999px){padding:1.1rem;grid-template-columns:minmax(0,1fr) auto;gap:.8rem;align-content:start;}
`;

const CardTitle = styled.h3`
  color: #204a3f;
  font-size: clamp(2.5rem, 6vw, 5.5rem);
  font-weight: 450;
  line-height: .9;
  letter-spacing: -.05em;

@media(min-width:1000px){font-size:clamp(1.7rem,2.1vw,2.15rem);line-height:1.05;letter-spacing:-.035em;min-height:2.1em;}

@media(max-width:999px){grid-column:1 / -1;font-size:1.9rem;line-height:1.07;letter-spacing:-.035em;}
`;

const CardPitch = styled.p`
  color: #5f5750;
  max-width: 37rem;
  font-family: Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.65;

@media(min-width:1000px){font-size:.875rem;line-height:1.45;}

@media(max-width:999px){grid-column:1 / -1;font-size:1rem;line-height:1.5;color:#665d52;}
`;

const Meta = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;

@media(min-width:1000px){gap:.5rem;}

@media(max-width:999px){grid-column:1 / -1;gap:.4rem;}
`;

const MetaItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8rem;
  color: #345f53;
  border: 0;
  border-bottom: 1px solid rgba(45, 91, 79, 0.2);
  border-radius: 0;
  padding: 0.3rem 0;
  background: transparent;
  font-family: Arial, sans-serif;

@media(min-width:1000px){font-size:.73rem;padding:.2rem 0;}

@media(max-width:999px){border:0;border-radius:100px;background:#eeeede;color:#34574b;padding:.38rem .55rem;font-size:.75rem;line-height:1.2;}
`;

const BulletList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.48rem;

@media(min-width:1000px){gap:.3rem;}

@media(max-width:999px){grid-column:1 / -1;display:${props => props.$expanded ? "grid" : "none"};gap:.5rem;padding:.1rem 0 .4rem;}
`;

const Bullet = styled.li`
  display: grid;
  grid-template-columns: 18px 1fr;
  gap: 0.48rem;
  color: #5f5750;
  font-size: 0.96rem;
  line-height: 1.4;
  font-family: Arial, sans-serif;

  svg {
    margin-top: 0.15rem;
    color: #d67646;
  }

@media(min-width:1000px){font-size:.81rem;line-height:1.35;grid-template-columns:14px 1fr;gap:.4rem;}

@media(max-width:999px){font-size:.9rem;line-height:1.45;}
`;

const PriceRow = styled.div`
  margin-top: 0.2rem;
  padding-top: 0.65rem;
  border-top: 1px solid rgba(45, 91, 79, 0.2);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;

@media(min-width:1000px){margin-top:auto;padding-top:.5rem;}

@media(max-width:999px){grid-column:1;align-self:center;flex-direction:column;align-items:flex-start;justify-content:center;gap:.15rem;margin:0;padding:0;border:0;}
`;

const Price = styled.p`
  color: #1f453b;
  font-size: 1.45rem;
  font-weight: 800;
  margin: 0;

@media(max-width:999px){font-size:1.8rem;line-height:1;}
`;

const PriceHint = styled.span`
  color: #7a6d61;
  font-size: 0.8rem;

@media(max-width:999px){font:400 .75rem/1.3 Arial,sans-serif;}
`;

const CTAButton = styled(NavLink)`
  margin-top: 0.25rem;
  width: fit-content;
  max-width: 100%;
  justify-self: start;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  padding: 0.85rem 0.9rem;
  color: #173f35;
  background: #d9e7a8;
  border-radius: 0;
  font-size: 1.04rem;
  font-family: Arial, sans-serif;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-decoration: none;

  &:hover {
    color: #173f35;
    background: #fff;
  }

border-radius:8px;
  padding:.75rem 1.2rem;
  font-size:.94rem;

@media(max-width:999px){grid-column:2;align-self:center;justify-self:end;margin:0;background:#173f35;color:#fffaf2;border-radius:12px;padding:.9rem 1rem;min-height:48px;font-size:.94rem;&:hover{background:#2c5a4a;color:#fffaf2;}}
`;

const CTAArrow = styled(ArrowUpRight)`
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
`;

const FooterCta = styled.div`
  margin-top: 1.8rem;
  text-align: center;

@media(min-width:1000px){margin-top:1.25rem;}
`;

const EventosLink = styled(NavLink)`
  color: #224e43;
  font-weight: 700;
  font-size: clamp(1.02rem, 4.2vw, 1.24rem);
  text-decoration: none;
  border-bottom: 1px solid rgba(34, 78, 67, 0.25);
  padding-bottom: 2px;

  &:hover {
    color: #d67646;
    border-bottom-color: #d67646;
  }

@media(min-width:1000px){font-size:.9rem;}
`;

const MobileCopy = styled.span`display:none;@media(max-width:999px){display:inline;}`;
const DesktopCopy = styled.span`@media(max-width:999px){display:none;}`;
const DetailsButton = styled.button`
  display:none;
  @media(max-width:999px){
    grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;
    min-height:40px;padding:.45rem 0 .6rem;border:0;border-bottom:1px solid rgba(23,63,53,.12);
    background:none;color:#34574b;font:600 .85rem/1.3 Arial,sans-serif;cursor:pointer;
    svg{width:17px;height:17px;transform:${props => props.$expanded ? "rotate(180deg)" : "none"};}
    &:focus-visible{outline:2px solid #173f35;outline-offset:3px;}
  }
`;

const BASE_EXPERIENCES = [
  {
    id: "pinta",
    image: pintura,
    paymentLink: "https://buy.stripe.com/3cI7sK7glejZcEv59K0RG00",
    slug: "pinta-tu-ceramica-granollers",
  },
  {
    id: "clases",
    image: vino,
    paymentLink: "https://buy.stripe.com/28EbJ00RX0t933V31C0RG03",
    slug: "taller-ceramica-clases-granollers",
  },
  {
    id: "vino",
    image: vino1,
    paymentLink: "https://buy.stripe.com/cNi8wO1W1cbRcEv8lW0RG04",
    slug: "ceramica-y-vino-granollers",
    minPersonas: 4,
  },
];

const copyByLang = {
  es: {
    seoTitle: "Experiencias de cerámica en Vilanova del Vallès | Taller creativo cerca de Granollers",
    seoDescription:
      "Reserva experiencias de cerámica en Vilanova del Vallès, muy cerca de Granollers, Mollet y La Roca del Vallès. Planes creativos para grupos, parejas y familias.",
    ogLocale: "es_ES",
    eyebrow: "Elige tu plan",
    title: "Elige tu experiencia",
    subtitle:
      "Arte, calma y desconexión en un solo lugar. Elige la experiencia que mejor encaje contigo y reserva en minutos.",
    perks: ["Reserva rápida", "Plazas limitadas", "Sin experiencia previa"],
    cta: "Reservar ahora",
    footer: "¿Estás planeando un evento? Descubre experiencias para grupos",
    experiences: {
      pinta: {
        badge: "Top vendido",
        title: "Pinta tu propia cerámica",
        pitch:
          "Una experiencia creativa para desconectar, compartir y llevarte una pieza única hecha por ti.",
        price: "37€",
        priceHint: "por persona",
        meta: ["Guiado", "Flexible", "Coffee Corner Gratis"],
        bullets: [
          "Elige tu pieza y pinta a tu ritmo en un ambiente relajado.",
          "Ideal para amigas, parejas y planes con familia.",
          "Consulta fechas y horarios en el siguiente paso.",
          "Coffee corner con infusión, café y agua saborizada.",
        ],
        reserva: {
          tipo: "Pinta tu cerámica",
          precio: "37€ por persona",
          descripcion: "Clase guiada donde os acompañamos en el proceso de decoración de una pieza cerámica.",
        },
      },
      clases: {
        badge: "Programa mensual",
        title: "Clases de cerámica",
        pitch:
          "Para quienes desean evolucionar en técnica y desarrollar proyectos personales con acompañamiento experto.",
        price: "95€",
        priceHint: "al mes",
        meta: ["2h/semana", "Continuidad", "Coffee Corner Gratis"],
        bullets: [
          "Aprendes técnica y desarrollas tus propias piezas.",
          "No necesitas experiencia previa.",
          "Horarios a convenir según plazas y ritmo del grupo.",
          "Coffee corner incluido en cada clase.",
        ],
        reserva: {
          tipo: "Clases de cerámica",
          precio: "95€ / mes",
          descripcion: "Clases regulares para aprender y desarrollar proyectos.",
        },
      },
      vino: {
        badge: "Ideal amigas",
        title: "Cerámica + vino y picoteo",
        pitch:
          "Una experiencia social y cuidada para grupos que buscan arte, conversación y un ambiente especial.",
        price: "47€",
        priceHint: "por persona",
        meta: ["Min. 4", "Experiencia social", "Coffee Corner Gratis"],
        bullets: [
          "Pintas cerámica mientras disfrutas vino y picoteo.",
          "Perfecto para celebrar o hacer algo distinto.",
          "Sin experiencia previa: solo ganas de disfrutar.",
          "Coffee corner y atención personalizada.",
        ],
        reserva: {
          tipo: "Workshop Pinta Cerámica + Vino",
          precio: "47€ por persona",
          descripcion: "Actividad grupal con cerámica, vino y picoteo.",
        },
      },
    },
  },
  ca: {
    seoTitle: "Experiències de ceràmica a Vilanova del Vallès | Taller creatiu prop de Granollers",
    seoDescription:
      "Reserva experiències de ceràmica a Vilanova del Vallès, molt a prop de Granollers, Mollet i la Roca del Vallès. Plans creatius per a grups, parelles i famílies.",
    ogLocale: "ca_ES",
    eyebrow: "Tria el teu pla",
    title: "Tria la teva experiència",
    subtitle:
      "Art, calma i desconnexió en un sol lloc. Tria l'experiència que millor encaixi amb tu i reserva en minuts.",
    perks: ["Reserva ràpida", "Places limitades", "Sense experiència prèvia"],
    cta: "Reserva ara",
    footer: "Estàs planejant un esdeveniment? Descobreix experiències per a grups",
    experiences: {
      pinta: {
        badge: "Top vendes",
        title: "Pinta la teva pròpia ceràmica",
        pitch:
          "Una experiència creativa per desconnectar, compartir i endur-te una peça única feta per tu.",
        price: "37€",
        priceHint: "per persona",
        meta: ["Guiat", "Flexible", "Coffee Corner Gratis"],
        bullets: [
          "Tria la teva peça i pinta al teu ritme en un ambient relaxat.",
          "Ideal per a amigues, parelles i plans en família.",
          "Consulta dates i horaris al pas següent.",
          "Coffee corner amb infusió, cafè i aigua saboritzada.",
        ],
        reserva: {
          tipo: "Pinta la teva ceràmica",
          precio: "37€ per persona",
          descripcion: "Classe guiada on us acompanyem en el procés de decoració d'una peça ceràmica.",
        },
      },
      clases: {
        badge: "Programa mensual",
        title: "Classes de ceràmica",
        pitch:
          "Per a qui vulgui evolucionar en tècnica i desenvolupar projectes personals amb acompanyament expert.",
        price: "95€",
        priceHint: "al mes",
        meta: ["2h/setmana", "Continuïtat", "Coffee Corner Gratis"],
        bullets: [
          "Aprens tècnica i desenvolupes les teves pròpies peces.",
          "No necessites experiència prèvia.",
          "Horaris a convenir segons places i ritme del grup.",
          "Coffee corner inclòs a cada classe.",
        ],
        reserva: {
          tipo: "Classes de ceràmica",
          precio: "95€ / mes",
          descripcion: "Classes regulars per aprendre i desenvolupar projectes.",
        },
      },
      vino: {
        badge: "Ideal amigues",
        title: "Ceràmica + vi i pica-pica",
        pitch:
          "Una experiència social i cuidada per a grups que busquen art, conversa i un ambient especial.",
        price: "47€",
        priceHint: "per persona",
        meta: ["Mín. 4", "Experiència social", "Coffee Corner Gratis"],
        bullets: [
          "Pintes ceràmica mentre gaudeixes de vi i pica-pica.",
          "Perfecte per celebrar o fer alguna cosa diferent.",
          "Sense experiència prèvia: només ganes de gaudir.",
          "Coffee corner i atenció personalitzada.",
        ],
        reserva: {
          tipo: "Workshop Pinta Ceràmica + Vi",
          precio: "47€ per persona",
          descripcion: "Activitat grupal amb ceràmica, vi i pica-pica.",
        },
      },
    },
  },
};

const Experiencias = () => {
  const { i18n } = useTranslation();
  const lang = i18n.language?.startsWith("ca") ? "ca" : "es";
  const copy = copyByLang[lang];
  const [expandedCard, setExpandedCard] = useState(null);
  const mobileCopy = lang === "ca" ? {
    pinta: { title: "Pinta la teva ceràmica", badge: "Una estona per a tu", pitch: "Tria una peça, posa-hi els teus colors i regala’t una estona de calma." },
    clases: { title: "Classes de ceràmica", badge: "El teu ritual setmanal", pitch: "Aprèn al teu ritme, crea amb les mans i fes del taller el teu petit ritual." },
    vino: { title: "Ceràmica i vi", badge: "Millor en companyia", pitch: "Una taula, vi i ceràmica. Un pla per riure, crear i brindar en bona companyia." },
  } : {
    pinta: { title: "Pinta tu cerámica", badge: "Un ratito para ti", pitch: "Elige una pieza, ponle tus colores y regálate un ratito de calma." },
    clases: { title: "Clases de cerámica", badge: "Tu ritual semanal", pitch: "Aprende a tu ritmo, crea con tus manos y haz del taller tu pequeño ritual." },
    vino: { title: "Cerámica y vino", badge: "Mejor en compañía", pitch: "Una mesa, vino y cerámica. Un plan para reír, crear y brindar en buena compañía." },
  };

  const experiences = BASE_EXPERIENCES.map((item) => ({
    ...item,
    ...copy.experiences[item.id],
    data: {
      tipo: copy.experiences[item.id].reserva.tipo,
      precio: copy.experiences[item.id].reserva.precio,
      descripcion: copy.experiences[item.id].reserva.descripcion,
      slug: item.slug,
      paymentLink: item.paymentLink,
      minPersonas: item.minPersonas || 1,
    },
  }));

  const guardarExperiencia = (data) => {
    localStorage.setItem("experienciaSeleccionada", JSON.stringify(data));
  };

  return (
    <>
      <Helmet>
        <title>{copy.seoTitle}</title>
        <meta name="description" content={copy.seoDescription} />
        <meta property="og:title" content={copy.seoTitle} />
        <meta property="og:description" content={copy.seoDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={copy.ogLocale} />
      </Helmet>

      <Wrapper>
        <Container>
          <Hero>
            <Eyebrow>
              <FaStar />
              {copy.eyebrow}
            </Eyebrow>
            <Title>{copy.title}</Title>
            <Subtitle><DesktopCopy>{copy.subtitle}</DesktopCopy><MobileCopy>{lang === "ca" ? "Tres maneres de crear, desconnectar i compartir. Quina et ve de gust?" : "Tres formas de crear, desconectar y compartir. ¿Cuál te apetece?"}</MobileCopy></Subtitle>
            <Perks>
              {copy.perks.map((perk) => (
                <Perk key={perk}>{perk}</Perk>
              ))}
            </Perks>
          </Hero>

          <Grid>
            {experiences.map((experience, index) => (
              <Card key={experience.id} $delay={0.08 * index}>
                <ImageWrap>
                  <CardImage src={experience.image} alt={experience.title} loading="lazy" />
                  <Glow />
                  <CardBadge><DesktopCopy>{experience.badge}</DesktopCopy><MobileCopy>{mobileCopy[experience.id].badge}</MobileCopy></CardBadge>
                </ImageWrap>

                <CardBody>
                  <CardTitle id={`experience-${experience.id}`}><DesktopCopy>{experience.title}</DesktopCopy><MobileCopy>{mobileCopy[experience.id].title}</MobileCopy></CardTitle>
                  <CardPitch><DesktopCopy>{experience.pitch}</DesktopCopy><MobileCopy>{mobileCopy[experience.id].pitch}</MobileCopy></CardPitch>

                  <Meta>
                    {experience.meta.map((metaItem, idx) => (
                      <MetaItem key={`${experience.id}-meta-${idx}`}>
                        {idx === 2 ? <Coffee size={14} /> : idx === 0 && experience.id !== "vino" ? <FaClock /> : <FaUsers />}
                        {metaItem}
                      </MetaItem>
                    ))}
                  </Meta>

                  <DetailsButton type="button" $expanded={expandedCard === experience.id}
                    aria-expanded={expandedCard === experience.id} aria-controls={`includes-${experience.id}`}
                    aria-describedby={`experience-${experience.id}`}
                    onClick={() => setExpandedCard(expandedCard === experience.id ? null : experience.id)}>
                    {lang === "ca" ? "Què inclou aquest pla" : "Qué incluye este plan"}<ChevronDown aria-hidden="true" />
                  </DetailsButton>
                  <BulletList id={`includes-${experience.id}`} $expanded={expandedCard === experience.id}>
                    {experience.bullets.map((item) => (
                      <Bullet key={item}>
                        <FaCheckCircle />
                        <span>{item}</span>
                      </Bullet>
                    ))}
                  </BulletList>

                  <PriceRow>
                    <Price>{experience.price}</Price>
                    <PriceHint>{experience.priceHint}</PriceHint>
                  </PriceRow>

                  <CTAButton to="/reservas" onClick={() => guardarExperiencia(experience.data)}>
                    <DesktopCopy>{copy.cta}</DesktopCopy><MobileCopy>{lang === "ca" ? "Veure dates" : "Ver fechas"}</MobileCopy>
                    <CTAArrow aria-hidden="true" />
                  </CTAButton>
                </CardBody>
              </Card>
            ))}
          </Grid>

          <FooterCta>
            <EventosLink to="/eventos">{copy.footer}</EventosLink>
          </FooterCta>
        </Container>
      </Wrapper>
    </>
  );
};

export default Experiencias;
