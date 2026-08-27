import { useEffect, useState } from "react";
import styled from "styled-components";

const API = process.env.REACT_APP_API_BASE_URL || "http://localhost:4242";
const Page = styled.main`min-height:100vh;padding:9rem 1rem 6rem;background:#f3ecdf;color:#173f35;`;
const Box = styled.section`width:min(100%,680px);margin:auto;padding:clamp(1.4rem,5vw,3rem);background:#fffaf3;`;
const Title = styled.h1`font-size:clamp(2.8rem,8vw,5rem);font-weight:450;line-height:.9;letter-spacing:-.05em;`;
const Text = styled.p`margin:1rem 0;color:#62665f;font:1rem/1.6 Arial,sans-serif;`;
const Field = styled.label`display:grid;gap:.5rem;margin:1rem 0;font:700 .75rem Arial,sans-serif;text-transform:uppercase;input,select{padding:1rem;border:1px solid #b9b6ac;background:white;font:1rem Arial,sans-serif;}`;
const Button = styled.button`padding:1rem 1.3rem;border:0;background:#173f35;color:white;font-weight:700;cursor:pointer;&:disabled{opacity:.5;}`;
const Error = styled.p`margin:1rem 0;color:#b24b2f;`;

export default function VoucherRedeem(){
  const [code,setCode]=useState(""); const [voucher,setVoucher]=useState(null); const [slots,setSlots]=useState([]); const [chosen,setChosen]=useState([]); const [error,setError]=useState(""); const [done,setDone]=useState(false);
  const loadSlots=async()=>{const r=await fetch(`${API}/api/voucher-slots`);if(r.ok)setSlots((await r.json()).slots||[]);};
  useEffect(()=>{loadSlots();},[]);
  const lookup=async(e)=>{e.preventDefault();setError("");const r=await fetch(`${API}/api/vouchers/lookup`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code})});const d=await r.json();if(!r.ok)return setError(d.error);setVoucher(d);setChosen(Array(d.sessionsRequired).fill(""));};
  const compatibleSlots=slots.filter(s=>!s.occupiedSlug||s.occupiedSlug===voucher?.activitySlug);
  const redeem=async(e)=>{e.preventDefault();setError("");const selected=chosen.map(key=>{const [date,time]=key.split("|");return{date,time};});const r=await fetch(`${API}/api/vouchers/redeem`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:voucher.code,slots:selected})});const d=await r.json();if(!r.ok){setError(d.error);loadSlots();return;}setDone(true);};
  if(done)return <Page><Box><Title>Reserva confirmada.</Title><Text>Tu voucher quedó canjeado y tus plazas están reservadas.</Text></Box></Page>;
  return <Page><Box><Title>Reserva tu voucher.</Title><Text>Introduce el código que aparece en tu PDF y elige entre los turnos disponibles.</Text>{!voucher?<form onSubmit={lookup}><Field>Código del voucher<input value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="ETA-XXXXXXXX" required/></Field>{error&&<Error>{error}</Error>}<Button>Validar código</Button></form>:<form onSubmit={redeem}><Text>Hola {voucher.recipientName}. Selecciona {voucher.sessionsRequired===2?"dos turnos diferentes":"un turno"}.</Text>{chosen.map((value,index)=><Field key={index}>Sesión {index+1}<select required value={value} onChange={e=>setChosen(chosen.map((v,i)=>i===index?e.target.value:v))}><option value="">Elegir fecha y hora</option>{compatibleSlots.filter(s=>!chosen.some((v,i)=>i!==index&&v===`${s.date}|${s.time}`)).map(s=><option key={`${s.date}|${s.time}`} value={`${s.date}|${s.time}`}>{s.date} · {s.time} · {s.remaining} plazas</option>)}</select></Field>)}{error&&<Error>{error}</Error>}<Button disabled={chosen.some(v=>!v)}>Confirmar reserva</Button></form>}</Box></Page>;
}
