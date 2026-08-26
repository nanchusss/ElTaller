import styled from "styled-components";
import { ArrowUpRight } from "lucide-react";
import card1 from "./images/card1.jpeg";
import card2 from "./images/card2.png";
import card3 from "./images/card3.png";
import card4 from "./images/card4.png";

const gifts=[
  ["Pinta tu cerámica","Un momento para desconectar, crear y disfrutar en una clase guiada. Materiales y coffee corner incluidos.","37€",card1,"https://buy.stripe.com/dRm00i9otdfVawngSs0RG06"],
  ["Cerámica + vino y picoteo","Un plan para compartir, crear y brindar. Una experiencia cuidada para sorprender a alguien especial.","47€",card4,"https://buy.stripe.com/dRm5kCcAFfo3dIzfOo0RG07"],
  ["Pack de 4 clases","Cuatro clases guiadas para iniciarse en el mundo de la cerámica, la arcilla y la creatividad.","95€",card2,"https://buy.stripe.com/eVq4gybwB3Fl5c3eKk0RG05"],
  ["Taller privado","El estudio en exclusiva para un grupo de hasta diez personas. Un regalo pensado para celebrar.","Consultar",card3,"https://buy.stripe.com/eVq4gy6ch2Bhawn6dO0RG08"],
];
const Page=styled.main`padding:8rem 1rem 6rem;background:#f3ecdf;color:#173f35;@media(min-width:760px){padding:11rem 4vw 9rem;}`;
const Inner=styled.div`width:min(100%,1440px);margin:auto;`;
const Label=styled.p`color:#cf7046;font:700 .68rem/1.2 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;`;
const Title=styled.h1`max-width:10ch;margin-top:1rem;color:#173f35;font-size:clamp(3.7rem,10vw,9rem);font-weight:450;line-height:.82;letter-spacing:-.065em;`;
const Lead=styled.p`max-width:36rem;margin:1.5rem 0 5rem auto;color:#5d625d;font:1.05rem/1.7 Arial,sans-serif;`;
const Gift=styled.article`display:grid;gap:1.5rem;padding:2rem 0;border-top:1px solid rgba(23,63,53,.28);@media(min-width:800px){grid-template-columns:32% 1fr auto;gap:4vw;align-items:center;padding:3rem 0;}`;
const Image=styled.img`width:100%;aspect-ratio:4/3;object-fit:cover;@media(min-width:800px){aspect-ratio:1;}`;
const Name=styled.h2`margin-top:1rem;color:#173f35;font-size:clamp(2rem,4vw,4rem);font-weight:450;line-height:.95;letter-spacing:-.04em;`;
const Desc=styled.p`max-width:34rem;margin-top:.9rem;color:#62665f;font:1rem/1.65 Arial,sans-serif;`;
const Buy=styled.a`min-width:145px;display:inline-flex;align-items:center;justify-content:space-between;gap:1rem;padding:.85rem 0;border-bottom:1px solid #173f35;color:#173f35;font:700 .75rem/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;&:hover{color:#cf7046;border-color:#cf7046;}`;
const BuyArrow=styled(ArrowUpRight)`width:.95rem;height:.95rem;flex-shrink:0;`;
const Price=styled.p`margin-bottom:.8rem;color:#173f35;font-size:1.45rem;`;
const Voucher=()=> <Page><Inner><Label>Gift edition · 2026</Label><Title>Regala tiempo para crear.</Title><Lead>Un regalo que no se guarda: se vive. Elige una experiencia y recibe tu voucher para compartir arte, calma y cerámica.</Lead>{gifts.map(([name,desc,price,image,url],i)=><Gift key={name}><Image src={image} alt={name} loading="lazy"/><div><Label>0{i+1} — Experience gift</Label><Name>{name}</Name><Desc>{desc}</Desc></div><div><Price>{price}</Price><Buy href={url} target="_blank" rel="noopener noreferrer">Comprar voucher<BuyArrow aria-hidden="true" /></Buy></div></Gift>)}</Inner></Page>;
export default Voucher;
