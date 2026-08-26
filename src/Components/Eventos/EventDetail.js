import React from "react";
import styled from "styled-components";
import { NavLink, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight } from "react-icons/fi";
import team from "./images/evento1.jpeg";
import birthday from "./images/evento2.png";
import privateEvent from "./images/evento3.png";

const EVENT_DATA = {
  "team-building-ceramica-vilanova-del-valles": {
    image: team,
    es: { title: "Team building de cerámica", lead: "Una experiencia creativa para que el equipo se encuentre fuera de la rutina, converse y construya algo con sus propias manos.", intro: "Diseñamos una sesión guiada y cercana donde no importa la experiencia previa. La cerámica funciona como punto de encuentro: baja el ritmo, abre conversaciones y permite compartir un proceso real.", audience: "Equipos de empresa · Agencias · Pequeños negocios", meta: "Sesión privada · Materiales incluidos · Guía durante la actividad", contact: "team building de cerámica" },
    ca: { title: "Team building de ceràmica", lead: "Una experiència creativa perquè l'equip es trobi fora de la rutina, conversi i construeixi alguna cosa amb les seves pròpies mans.", intro: "Dissenyem una sessió guiada i propera on no importa l'experiència prèvia. La ceràmica funciona com a punt de trobada: baixa el ritme, obre converses i permet compartir un procés real.", audience: "Equips d'empresa · Agències · Petits negocis", meta: "Sessió privada · Materials inclosos · Guia durant l'activitat", contact: "team building de ceràmica" },
  },
  "cumpleanos-ceramica-vilanova-del-valles": {
    image: birthday,
    es: { title: "Cumpleaños y celebraciones", lead: "Una celebración diferente, creativa y compartida, donde cada persona se lleva una pieza y un recuerdo hecho a mano.", intro: "Preparamos el estudio para vuestro grupo y os acompañamos durante toda la experiencia. Elegís las piezas, pintáis a vuestro ritmo y disfrutáis de un ambiente íntimo pensado para celebrar sin prisas.", audience: "Cumpleaños · Familias · Grupos de amigas", meta: "Espacio para el grupo · Actividad guiada · Materiales incluidos", contact: "cumpleaños de cerámica" },
    ca: { title: "Aniversaris i celebracions", lead: "Una celebració diferent, creativa i compartida, on cada persona s'emporta una peça i un record fet a mà.", intro: "Preparem l'estudi per al vostre grup i us acompanyem durant tota l'experiència. Trieu les peces, pinteu al vostre ritme i gaudiu d'un ambient íntim pensat per celebrar sense presses.", audience: "Aniversaris · Famílies · Grups d'amigues", meta: "Espai per al grup · Activitat guiada · Materials inclosos", contact: "aniversari de ceràmica" },
  },
  "taller-privado-ceramica-vilanova-del-valles": {
    image: privateEvent,
    es: { title: "Taller privado de cerámica", lead: "El Taller en exclusiva para vuestro grupo de hasta 10 personas: una experiencia a medida, íntima y con todos los detalles cuidados.", intro: "Adaptamos el formato al motivo del encuentro y al ritmo del grupo. Es una opción flexible para reuniones especiales que buscan privacidad, atención cercana y una actividad con identidad.", audience: "Grupos privados de hasta 10 personas · Despedidas · Encuentros especiales", meta: "Estudio en exclusiva · Formato personalizado · Atención cercana", contact: "taller privado de cerámica" },
    ca: { title: "Taller privat de ceràmica", lead: "El Taller en exclusiva per al vostre grup de fins a 10 persones: una experiència a mida, íntima i amb tots els detalls cuidats.", intro: "Adaptem el format al motiu de la trobada i al ritme del grup. És una opció flexible per a reunions especials que busquen privacitat, atenció propera i una activitat amb identitat.", audience: "Grups privats de fins a 10 persones · Comiats · Trobades especials", meta: "Estudi en exclusiva · Format personalitzat · Atenció propera", contact: "taller privat de ceràmica" },
  },
};

const Page=styled.main`background:#f3ecdf;color:#173f35;`;
const Hero=styled.section`min-height:82svh;position:relative;isolation:isolate;display:flex;align-items:flex-end;padding:8rem 1rem 2rem;&::before{content:"";position:absolute;inset:0;z-index:-2;background:url(${({$image})=>$image}) center/cover;}&::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(10,25,21,.12),rgba(10,25,21,.84));}@media(min-width:760px){padding:10rem 4vw 4rem;}`;
const Inner=styled.div`width:min(100%,1440px);margin:auto;`;
const Label=styled.p`color:inherit;font:700 .68rem/1.2 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;`;
const Title=styled.h1`max-width:10ch;margin-top:1rem;color:#fff;font-size:clamp(3.7rem,11vw,9rem);font-weight:450;line-height:.82;letter-spacing:-.06em;`;
const Lead=styled.p`max-width:38ch;margin-top:1.5rem;color:rgba(255,255,255,.82);font:1.05rem/1.65 Arial,sans-serif;`;
const Story=styled.section`width:min(100%,1440px);margin:auto;padding:clamp(5rem,11vw,10rem) 1rem;display:grid;gap:3rem;@media(min-width:800px){grid-template-columns:.7fr 1.3fr;gap:9vw;padding-inline:4vw;}`;
const Statement=styled.p`color:#173f35;font-size:clamp(2.3rem,5.5vw,5.6rem);line-height:.98;letter-spacing:-.05em;`;
const Info=styled.div`align-self:end;`;
const Text=styled.p`color:#5d625d;font:1rem/1.75 Arial,sans-serif;`;
const Fact=styled.p`padding:1rem 0;border-top:1px solid rgba(23,63,53,.28);color:#173f35;font:700 .76rem/1.45 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;`;
const CTA=styled(NavLink)`width:fit-content;display:inline-flex;align-items:center;gap:2rem;margin-top:2rem;padding:.9rem 1rem;background:#173f35;color:#fff;font:700 .75rem/1 Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;&:hover{background:#cf7046;color:#fff;}`;
const CTAArrow=styled(FiArrowUpRight)`width:1rem;height:1rem;flex-shrink:0;`;

const EventDetail=({ slug })=>{
  const { i18n }=useTranslation();
  const event=EVENT_DATA[slug];
  if(!event) return <Navigate to="/eventos" replace />;
  const lang=i18n.language?.startsWith("ca")?"ca":"es";
  const copy=event[lang];
  const description=`${copy.lead} ${copy.meta}`;
  return <Page><Helmet><title>{copy.title} | El Taller de Aguaymanto</title><meta name="description" content={description}/><link rel="canonical" href={`https://eltalleraguaymanto.com/${slug}`}/></Helmet><Hero $image={event.image}><Inner><Label style={{color:"#d9e7a8"}}>Private event · Vilanova del Vallès</Label><Title>{copy.title}</Title><Lead>{copy.lead}</Lead></Inner></Hero><Story><div><Label style={{color:"#cf7046"}}>01 — Your gathering</Label><Statement>{copy.intro}</Statement></div><Info><Fact>{copy.audience}</Fact><Fact>{copy.meta}</Fact><Text>{lang==="ca"?"Explica'ns quantes persones sereu, la data que teniu en ment i qualsevol detall especial. Prepararem una proposta per al vostre grup.":"Cuéntanos cuántas personas seréis, la fecha que tenéis en mente y cualquier detalle especial. Prepararemos una propuesta para vuestro grupo."}</Text><CTA to={`/contacto?evento=${encodeURIComponent(copy.contact)}`}>{lang==="ca"?"Consultar aquesta activitat":"Consultar esta actividad"}<CTAArrow aria-hidden="true" /></CTA></Info></Story></Page>;
};
export default EventDetail;
