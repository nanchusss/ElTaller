import { useState } from "react";
import styled from "styled-components";
import { ArrowUpRight, X } from "lucide-react";
import card1 from "./images/card1.jpeg";
import card2 from "./images/card2.png";
import card3 from "./images/card3.png";
import card4 from "./images/card4.png";

const gifts = [
  { id: "dos-sesiones", name: "Crea tu cerámica y decórala", desc: "Una experiencia de 2 clases en turno abierto: en la primera crearás tu pieza y en la segunda la decorarás. Clases de hasta 10 personas y materiales incluidos.", price: "50 €", image: card2 },
  { id: "pinta", name: "Pinta tu cerámica", desc: "Un momento para desconectar, crear y disfrutar en una clase guiada. Materiales y coffee corner incluidos.", price: "37 €", image: card1 },
  { id: "vino", name: "Cerámica + vino y picoteo", desc: "Un plan para compartir, crear y brindar. Una experiencia cuidada para sorprender a alguien especial.", price: "47 €", image: card4 },
  { id: "clases", name: "Pack de 4 clases", desc: "Cuatro clases guiadas para iniciarse en el mundo de la cerámica, la arcilla y la creatividad.", price: "95 €", image: card2 },
  { id: "privado", name: "Taller privado", desc: "El estudio en exclusiva para un grupo de hasta diez personas. Un regalo pensado para celebrar.", price: "370 €", image: card3 },
];
const Page = styled.main`padding:8rem 1rem 6rem;background:#f3ecdf;color:#173f35;@media(min-width:760px){padding:11rem 4vw 9rem;}`;
const Inner = styled.div`width:min(100%,1440px);margin:auto;`;
const Label = styled.p`color:#cf7046;font:700 .68rem/1.2 Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;`;
const Title = styled.h1`max-width:10ch;margin-top:1rem;color:#173f35;font-size:clamp(3.7rem,10vw,9rem);font-weight:450;line-height:.82;letter-spacing:-.065em;`;
const Lead = styled.p`max-width:36rem;margin:1.5rem 0 5rem auto;color:#5d625d;font:1.05rem/1.7 Arial,sans-serif;`;
const Gift = styled.article`display:grid;gap:1.5rem;padding:2rem 0;border-top:1px solid rgba(23,63,53,.28);@media(min-width:800px){grid-template-columns:32% 1fr auto;gap:4vw;align-items:center;padding:3rem 0;}`;
const Image = styled.img`width:100%;aspect-ratio:4/3;object-fit:cover;@media(min-width:800px){aspect-ratio:1;}`;
const Name = styled.h2`margin-top:1rem;color:#173f35;font-size:clamp(2rem,4vw,4rem);font-weight:450;line-height:.95;letter-spacing:-.04em;`;
const Desc = styled.p`max-width:34rem;margin-top:.9rem;color:#62665f;font:1rem/1.65 Arial,sans-serif;`;
const Buy = styled.button`min-width:155px;display:inline-flex;align-items:center;justify-content:space-between;gap:1rem;padding:.85rem 0;border:0;border-bottom:1px solid #173f35;background:none;color:#173f35;cursor:pointer;font:700 .75rem/1 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;&:hover{color:#cf7046;border-color:#cf7046;}`;
const Price = styled.p`margin-bottom:.8rem;color:#173f35;font-size:1.45rem;`;
const Overlay = styled.div`position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:1rem;background:rgba(15,33,29,.62);`;
const Modal = styled.form`position:relative;width:min(100%,570px);padding:2rem;background:#f3ecdf;color:#173f35;box-shadow:0 22px 70px rgba(0,0,0,.28);`;
const Close = styled.button`position:absolute;right:1rem;top:1rem;border:0;background:none;color:#173f35;cursor:pointer;`;
const Field = styled.label`display:grid;gap:.45rem;margin-top:1rem;color:#173f35;font:700 .73rem/1.2 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;input,textarea,select{width:100%;padding:.85rem;border:1px solid rgba(23,63,53,.32);background:#fffdf8;color:#173f35;font:400 1rem Arial,sans-serif;text-transform:none;letter-spacing:normal;}textarea{min-height:90px;resize:vertical;}`;
const Submit = styled.button`margin-top:1.5rem;padding:1rem 1.25rem;border:0;background:#173f35;color:#fff;cursor:pointer;font:700 .75rem Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;&:disabled{opacity:.55;}`;

export default function Voucher() {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ recipientName:"", giverName:"", email:"", message:"", language:"es" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setSending(true); setError("");
    try {
      const response = await fetch("/api/voucher-checkout", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ voucherId:selected.id, ...form }) });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || "No se pudo abrir el pago.");
      window.location.assign(data.url);
    } catch (err) { setError(err.message); setSending(false); }
  };
  return <Page><Inner><Label>Gift edition · 2026</Label><Title>Regala tiempo para crear.</Title><Lead>Un regalo que no se guarda: se vive. Elige una experiencia y recibe tu voucher personalizado por email tras confirmar el pago.</Lead>{gifts.map((gift,i)=><Gift key={gift.id}><Image src={gift.image} alt={gift.name} loading="lazy"/><div><Label>0{i+1} — Experience gift</Label><Name>{gift.name}</Name><Desc>{gift.desc}</Desc></div><div><Price>{gift.price}</Price><Buy onClick={()=>setSelected(gift)}>Personalizar voucher <ArrowUpRight aria-hidden="true" size={16}/></Buy></div></Gift>)}</Inner>{selected && <Overlay role="dialog" aria-modal="true" aria-label="Personalizar voucher"><Modal onSubmit={submit}><Close type="button" aria-label="Cerrar" onClick={()=>setSelected(null)}><X/></Close><Label>Voucher regalo</Label><Name>{selected.name}</Name><Desc>Completa estos datos y, al confirmar el pago, enviaremos el PDF listo para regalar.</Desc><Field>Idioma del voucher<select name="language" value={form.language} onChange={update}><option value="es">Castellano</option><option value="ca">Català</option></select></Field><Field>Nombre de quien lo recibe<input required name="recipientName" value={form.recipientName} onChange={update}/></Field><Field>Tu nombre<input required name="giverName" value={form.giverName} onChange={update}/></Field><Field>Email para recibir el PDF<input required type="email" name="email" value={form.email} onChange={update}/></Field><Field>Dedicatoria (opcional)<textarea name="message" maxLength="400" value={form.message} onChange={update}/></Field>{error && <p role="alert">{error}</p>}<Submit disabled={sending}>{sending ? "Abriendo pago…" : "Continuar al pago"}</Submit></Modal></Overlay>}</Page>;
}
