import styled from "styled-components";
import { NavLink } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import painting from "../Experiencias/Images/pintando2.jpeg";
import making from "./Images/PiezasCreadas/proceso-ceramica-uno.jpg";
import classes from "../Experiencias/Images/ceramica.png";
import wine from "../Experiencias/Images/vino.png";

const Section = styled.section`padding:2rem 1rem 4rem;@media(min-width:900px){padding:2rem 4vw 6rem;}`;
const Inner = styled.div`width:min(100%,1440px);margin:auto;`;
const Heading = styled.div`display:flex;justify-content:space-between;align-items:end;gap:2rem;margin-bottom:1.75rem;@media(max-width:700px){display:block;}`;
const Kicker = styled.p`color:#a65535;font:700 .72rem/1.3 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;margin-bottom:.75rem;`;
const Title = styled.h2`color:#173f35;font-size:clamp(2rem,4vw,3.8rem);font-weight:450;line-height:1.03;letter-spacing:-.04em;`;
const Intro = styled.p`max-width:31ch;color:#716655;font:400 1rem/1.6 Arial,sans-serif;@media(max-width:700px){margin-top:1rem;}`;
const Grid = styled.div`display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.25rem;@media(max-width:1100px){grid-template-columns:repeat(2,minmax(0,1fr));}@media(max-width:560px){grid-template-columns:1fr;}`;
const Card = styled(NavLink)`
  display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(32,74,63,.12);border-radius:24px;
  background:#fffaf2;color:#173f35;text-decoration:none;box-shadow:0 6px 24px rgba(67,51,29,.035);
  transition:transform .2s ease,box-shadow .2s ease;
  &:hover{transform:translateY(-4px);color:#173f35;box-shadow:0 12px 30px rgba(67,51,29,.09);}
  &:focus-visible{outline:3px solid #386652;outline-offset:4px;}
  @media(prefers-reduced-motion:reduce){transition:none;&:hover{transform:none;}}
`;
const Photo = styled.div`position:relative;margin:10px 10px 0;border-radius:16px;overflow:hidden;height:190px;img{width:100%;height:100%;object-fit:cover;}@media(max-width:560px){height:180px;}`;
const Tag = styled.span`position:absolute;left:12px;top:12px;padding:.45rem .7rem;border-radius:100px;background:#fff9ed;color:#365542;font:600 .72rem/1.2 Arial,sans-serif;`;
const Body = styled.div`display:flex;flex-direction:column;gap:.8rem;padding:1.2rem;flex:1;`;
const Name = styled.h3`font-size:clamp(1.6rem,2.2vw,2rem);font-weight:450;letter-spacing:-.03em;line-height:1.05;`;
const Text = styled.p`font:400 .95rem/1.55 Arial,sans-serif;color:#756858;`;
const Bottom = styled.div`display:flex;align-items:end;justify-content:space-between;gap:.75rem;margin-top:auto;padding-top:.7rem;`;
const Price = styled.p`color:#173f35;font-size:1.5rem;line-height:1;small{display:block;color:#807362;font:400 .7rem/1.3 Arial,sans-serif;margin-top:.3rem;}`;
const Action = styled.span`display:inline-flex;align-items:center;gap:.4rem;font:600 .8rem/1.3 Arial,sans-serif;svg{width:17px;height:17px;}`;

export default function HomeOfferings() {
  const { i18n } = useTranslation();
  const ca = i18n.language?.startsWith("ca");
  const plans = [
    { id:"pinta", image:painting, title:ca?"Pinta la teva ceràmica":"Pinta tu cerámica", tag:ca?"Una estona per a tu":"Un ratito para ti", text:ca?"Una peça, els teus colors i una estona per desconnectar. T’hi acompanyem.":"Una pieza, tus colores y un ratito para desconectar. Nosotras te acompañamos.", price:"37 €", unit:ca?"per persona":"por persona", slug:"pinta-tu-ceramica-granollers", paymentLink:"https://buy.stripe.com/3cI7sK7glejZcEv59K0RG00" },
    { id:"crea", image:making, title:ca?"Crea la teva peça":"Crea tu pieza", tag:ca?"Pròximament":"Próximamente", text:ca?"Del fang al color: modela la teva peça i torna per pintar-la. Dos moments per crear.":"Del barro al color: modela tu pieza y vuelve para pintarla. Dos momentos para crear.", price:"60 €", unit:ca?"per persona · dues sessions":"por persona · dos sesiones", to:"/contacto?evento=Crea%20tu%20pieza%20y%20p%C3%ADntala" },
    { id:"clases", image:classes, title:ca?"Classes setmanals":"Clases semanales", tag:ca?"El teu petit ritual":"Tu pequeño ritual", text:ca?"Fes un lloc a la creativitat. Aprèn, experimenta i dona forma a les teves idees.":"Hazle sitio a la creatividad. Aprende, experimenta y da forma a tus ideas.", price:"95 €", unit:ca?"al mes":"al mes", slug:"taller-ceramica-clases-granollers", paymentLink:"https://buy.stripe.com/28EbJ00RX0t933V31C0RG03" },
    { id:"vino", image:wine, title:ca?"Ceràmica i vi":"Cerámica y vino", tag:ca?"Millor en companyia":"Mejor en compañía", text:ca?"Veniu a pintar, riure i brindar entre pinzells, vi i pica-pica. Grups de 4 o més.":"Venid a pintar, reír y brindar entre pinceles, vino y picoteo. Grupos de 4 o más.", price:"47 €", unit:ca?"per persona":"por persona", slug:"ceramica-y-vino-granollers", paymentLink:"https://buy.stripe.com/cNi8wO1W1cbRcEv8lW0RG04", minPersonas:4 },
  ];
  const choose = plan => {
    if (!plan.slug) return;
    localStorage.setItem("experienciaSeleccionada", JSON.stringify({tipo:plan.title,precio:`${plan.price} ${plan.unit}`,descripcion:plan.text,slug:plan.slug,paymentLink:plan.paymentLink,minPersonas:plan.minPersonas||1}));
  };
  return <Section aria-labelledby="home-offerings-title"><Inner>
    <Heading><div><Kicker>{ca?"Això passa a El Taller":"Esto pasa en El Taller"}</Kicker><Title id="home-offerings-title">{ca?"Què et ve de gust crear?":"¿Qué te apetece crear?"}</Title></div><Intro>{ca?"Amb amigues, en parella o per a tu. Aquí hi ha un pla amb el teu nom.":"Con amigas, en pareja o para ti. Aquí hay un plan con tu nombre."}</Intro></Heading>
    <Grid>{plans.map(plan=><Card key={plan.id} to={plan.to||"/reservas"} onClick={()=>choose(plan)}>
      <Photo><img src={plan.image} alt="" loading="lazy"/><Tag>{plan.tag}</Tag></Photo>
      <Body><Name>{plan.title}</Name><Text>{plan.text}</Text><Bottom><Price>{plan.price}<small>{plan.unit}</small></Price><Action>{plan.slug?(ca?"Veure dates":"Ver fechas"):(ca?"Més informació":"Más información")}<ArrowUpRight aria-hidden="true"/></Action></Bottom></Body>
    </Card>)}</Grid>
  </Inner></Section>;
}
