import React from "react";
import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet";
import { FiArrowUpRight } from "react-icons/fi";
import team from "./images/evento1.jpeg";
import celebration from "./images/evento2.png";
import privateEvent from "./images/evento3.png";

const Page = styled.main`background:#f3ecdf;color:#173f35;overflow:hidden;`;
const Hero = styled.section`
  min-height:88svh; position:relative; isolation:isolate; display:flex; align-items:flex-end; padding:8rem 1rem 2rem;
  &::before{content:"";position:absolute;inset:0;z-index:-2;background:url(${privateEvent}) center/cover;}
  &::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(10,25,21,.15),rgba(10,25,21,.82));}
  @media(min-width:760px){padding:10rem 4vw 4rem;}
`;
const Inner = styled.div`width:min(100%,1440px);margin:auto;`;
const Label = styled.p`color:inherit;font:700 .68rem/1.2 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;`;
const HeroTitle = styled.h1`max-width:9ch;margin-top:1rem;color:#fff;font-size:clamp(3.8rem,12vw,10rem);font-weight:450;line-height:.8;letter-spacing:-.065em;`;
const HeroFoot = styled.div`display:grid;gap:1.5rem;margin-top:2rem;@media(min-width:760px){grid-template-columns:1fr auto;align-items:end;}`;
const Lead = styled.p`max-width:38ch;color:rgba(255,255,255,.82);font:1.05rem/1.65 Arial,sans-serif;`;
const CTA = styled(NavLink)`width:fit-content;min-height:48px;display:inline-flex;align-items:center;gap:2rem;padding:.85rem 1rem;background:#d9e7a8;color:#173f35;font:700 .75rem/1 Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;&:hover{background:#fff;color:#173f35;}`;
const Intro = styled.section`width:min(100%,1440px);margin:auto;padding:clamp(5rem,11vw,10rem) 1rem;@media(min-width:760px){padding-inline:4vw;}`;
const Statement = styled.p`max-width:18ch;margin-left:auto;color:#173f35;font-size:clamp(2.4rem,6.5vw,6.4rem);line-height:.98;letter-spacing:-.05em;em{color:#cf7046;font-weight:400;}`;
const Formats = styled.section`width:min(100%,1440px);margin:auto;padding:0 1rem clamp(5rem,10vw,9rem);@media(min-width:760px){padding-inline:4vw;}`;
const Format = styled.article`display:grid;gap:1.4rem;padding:2.4rem 0;border-top:1px solid rgba(23,63,53,.28);@media(min-width:820px){grid-template-columns:42% 1fr;gap:8vw;padding:4rem 0;&:nth-child(even) figure{order:2;}}`;
const Photo = styled.figure`position:relative;aspect-ratio:4/3;overflow:hidden;img{width:100%;height:100%;object-fit:cover;transition:transform .7s ease;}${Format}:hover & img{transform:scale(1.025);}`;
const Copy = styled.div`align-self:center;`;
const FormatTitle = styled.h2`margin-top:.8rem;color:#173f35;font-size:clamp(2.5rem,6vw,5.5rem);font-weight:450;line-height:.9;letter-spacing:-.05em;`;
const Text = styled.p`max-width:36rem;margin-top:1.2rem;color:#5d625d;font:1rem/1.7 Arial,sans-serif;`;
const DetailLink = styled(NavLink)`width:fit-content;display:flex;align-items:center;gap:2rem;margin-top:1.5rem;padding-bottom:.35rem;border-bottom:1px solid #173f35;color:#173f35;font:700 .74rem/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;&:hover{color:#cf7046;border-color:#cf7046;}`;
const LinkArrow = styled(FiArrowUpRight)`width:1rem;height:1rem;flex-shrink:0;`;
const Details = styled.section`background:#173f35;color:#f8f1e6;padding:clamp(4.5rem,9vw,8rem) 1rem;@media(min-width:760px){padding-inline:4vw;}`;
const DetailsGrid = styled.div`width:min(100%,1440px);margin:auto;display:grid;gap:3rem;@media(min-width:820px){grid-template-columns:1fr 1fr;}`;
const DetailsTitle = styled.h2`max-width:9ch;color:#f8f1e6;font-size:clamp(3rem,7vw,7rem);font-weight:400;line-height:.88;letter-spacing:-.05em;`;
const List = styled.div`align-self:end;`;
const Item = styled.p`padding:1rem 0;border-top:1px solid rgba(248,241,230,.25);color:rgba(248,241,230,.78);font:1rem/1.5 Arial,sans-serif;`;

const Eventos = () => {
  const { t, i18n } = useTranslation();
  const ca = i18n.language?.startsWith("ca");
  const formats = [
    [team,t("eventos.cards.team.title"),t("eventos.cards.team.texto"),"/team-building-ceramica-vilanova-del-valles"],
    [celebration,t("eventos.cards.celebraciones.title"),t("eventos.cards.celebraciones.texto"),"/cumpleanos-ceramica-vilanova-del-valles"],
    [privateEvent,t("eventos.cards.privados.title"),t("eventos.cards.privados.texto"),"/taller-privado-ceramica-vilanova-del-valles"],
  ];
  return <Page><Helmet><title>{ca?"Esdeveniments de ceràmica a Vilanova del Vallès":"Eventos de cerámica en Vilanova del Vallès"}</title><meta name="description" content={t("eventos.subtexto")} /></Helmet>
    <Hero><Inner><Label style={{color:"#d9e7a8"}}>Private studio · Vilanova del Vallès</Label><HeroTitle>{t("eventos.titulo")}</HeroTitle><HeroFoot><Lead>{t("eventos.subtexto")}</Lead><CTA to="/contacto">{t("eventos.cta")}<LinkArrow aria-hidden="true" /></CTA></HeroFoot></Inner></Hero>
    <Intro><Label style={{color:"#cf7046"}}>01 — Together is better</Label><Statement>{t("eventos.cards.team.texto")} <em>{t("eventos.infoFinal")}</em></Statement></Intro>
    <Formats>{formats.map(([image,title,text,url],i)=><Format key={title}><Photo><img src={image} alt={title} loading="lazy" /></Photo><Copy><Label style={{color:"#cf7046"}}>0{i+1} — Event format</Label><FormatTitle>{title}</FormatTitle><Text>{text}</Text><DetailLink to={url}>{ca?"Veure activitat":"Ver actividad"}<LinkArrow aria-hidden="true" /></DetailLink></Copy></Format>)}</Formats>
    <Details><DetailsGrid><div><Label style={{color:"#d9e7a8"}}>02 — The essentials</Label><DetailsTitle>{t("eventos.infoTitle")}</DetailsTitle></div><List>{["info1","info2","info3","info4"].map(key=><Item key={key}>{t(`eventos.${key}`).replace(/^•\s*/,"")}</Item>)}<CTA to="/contacto" style={{marginTop:"1.5rem"}}>{t("eventos.cta")}<LinkArrow aria-hidden="true" /></CTA></List></DetailsGrid></Details>
  </Page>;
};
export default Eventos;
