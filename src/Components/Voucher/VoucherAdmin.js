import { useMemo, useState } from "react";
import styled from "styled-components";
import {
  CalendarDays,
  ChevronDown,
  CirclePlus,
  List,
  Save,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trash2,
} from "lucide-react";

const API = process.env.REACT_APP_API_BASE_URL || "http://localhost:4242";
const activities = [
  ["pinta-tu-ceramica-granollers", "Pinta tu cerámica"],
  ["crea-tu-ceramica-y-decorala", "Crea tu cerámica y decórala"],
  ["ceramica-y-vino-granollers", "Cerámica + vino"],
  ["taller-ceramica-clases-granollers", "Clases semanales"],
];
const Page = styled.main`
  min-height: 100vh;
  padding: 8rem 1rem 6rem;
  background:
    radial-gradient(circle at 90% 4%, #dfff72 0, transparent 25%), #f4efe5;
  color: #173f35;
  font-family: Arial, sans-serif;
`;
const Shell = styled.div`
  width: min(100%, 1100px);
  margin: auto;
`;
const Eyebrow = styled.p`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #cf7046;
  font-weight: 800;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
`;
const Title = styled.h1`
  max-width: 780px;
  margin: 0.7rem 0 1rem;
  font-family: Georgia, serif;
  font-size: clamp(3rem, 8vw, 6.5rem);
  font-weight: 400;
  line-height: 0.86;
  letter-spacing: -0.06em;
`;
const Lead = styled.p`
  max-width: 680px;
  margin-bottom: 2rem;
  color: #5f665f;
  font-size: 1.05rem;
  line-height: 1.6;
`;
const Panel = styled.section`
  padding: 1.15rem;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #ded8ca;
  border-radius: 22px;
  box-shadow: 0 18px 45px rgba(23, 63, 53, 0.07);
  @media (min-width: 760px) {
    padding: 1.8rem;
  }
`;
const Grid = styled.div`
  display: grid;
  gap: 1rem;
  @media (min-width: 900px) {
    grid-template-columns: 1.4fr 0.8fr;
    align-items: start;
  }
`;
const Side = styled(Panel)`
  order: -1;
  @media (min-width: 900px) {
    order: 0;
    position: sticky;
    top: 100px;
  }
`;
const PanelTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.4rem;
  font:
    400 clamp(1.7rem, 6vw, 2.2rem) Georgia,
    serif;
`;
const Hint = styled.p`
  margin: 0 0 1.2rem;
  color: #6b706a;
  line-height: 1.5;
`;
const Input = styled.input`
  width: 100%;
  min-height: 48px;
  padding: 0.8rem;
  border: 1px solid #d8d4ca;
  border-radius: 12px;
  background: #fff;
  font: inherit;
  color: #173f35;
`;
const Select = styled.select`
  width: 100%;
  min-height: 48px;
  padding: 0.8rem;
  border: 1px solid #d8d4ca;
  border-radius: 12px;
  background: #fff;
  font: inherit;
  color: #173f35;
`;
const Button = styled.button`
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.8rem 1rem;
  border: 0;
  border-radius: 999px;
  background: #173f35;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
`;
const Soft = styled(Button)`
  background: #e7eddc;
  color: #173f35;
`;
const DeleteButton = styled(Soft)`
  width: 46px;
  min-width: 46px;
  padding: 0;
  justify-self: end;
  border-radius: 50%;
`;
const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
`;
const Toggle = styled.div`
  display: flex;
  padding: 4px;
  border-radius: 999px;
  background: #edf0e7;
  button {
    min-height: 38px;
    padding: 0.5rem 0.8rem;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #173f35;
    font-weight: 700;
  }
  button.active {
    background: #173f35;
    color: white;
  }
`;
const Day = styled.article`
  margin: 0.65rem 0;
  border: 1px solid #ddd8cc;
  border-radius: 16px;
  background: #fff;
  overflow: hidden;
`;
const DayHead = styled.button`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem 1.05rem;
  border: 0;
  background: #fff;
  color: #173f35;
  text-align: left;
  cursor: pointer;
  > div {
    display: grid;
    gap: 0.28rem;
  }
  strong {
    font-size: 1.08rem;
    line-height: 1.15;
    text-transform: capitalize;
  }
  span {
    font-size: 0.8rem;
    color: #6b706a;
  }
  > span {
    display: none;
  }
  svg {
    transition: 0.2s;
    transform: rotate(${(p) => (p.$open ? "180deg" : "0")});
  }
  @media (min-width: 720px) {
    grid-template-columns: 1fr auto auto;
    > span { display: block; }
  }
`;
const Editor = styled.div`
  display: grid;
  gap: 0.75rem;
  padding: 0.8rem;
  background: #fbfaf6;
`;
const Slot = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.8rem;
  padding: 1rem;
  border: 1px solid ${({ $claimed }) => ($claimed ? "#badb45" : "#e1ded6")};
  border-radius: 20px;
  background: ${({ $claimed }) => ($claimed ? "#f3f9de" : "#fff")};
  box-shadow: ${({ $claimed }) =>
    $claimed ? "0 12px 30px rgba(63,89,34,.09)" : "none"};
  @media (min-width: 580px) {
    grid-template-columns: 150px 1fr auto;
    align-items: center;
  }
`;
const TimeInput = styled(Input)`
  min-height: 42px;
  padding: 0;
  border: 0;
  background: transparent;
  font-family: Georgia, serif;
  font-size: 1.75rem;
  letter-spacing: -0.04em;
  &:focus { outline: none; }
`;
const Switch = styled.label`
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.76rem;
  font-weight: 800;
  cursor: pointer;
  input { position:absolute;opacity:0;pointer-events:none; }
  i {
    position: relative;
    width: 42px;
    height: 24px;
    border-radius: 999px;
    background: ${({ $on }) => ($on ? "#173f35" : "#d9d9d2")};
    transition: .2s;
  }
  i::after {
    content: "";
    position: absolute;
    top: 3px;
    left: ${({ $on }) => ($on ? "21px" : "3px")};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: ${({ $on }) => ($on ? "#dfff72" : "#fff")};
    transition: .2s;
  }
`;
const SlotMeta = styled.div`
  grid-column: 1/-1;
  display: grid;
  gap: 0.65rem;
  color: #5c685f;
  font-size: 0.78rem;
  @media (min-width: 580px) {
    grid-column: 2/4;
  }
`;
const MetaTop = styled.div`
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:.6rem;
  flex-wrap:wrap;
`;
const ActivityChip = styled.span`
  padding:.5rem .7rem;
  border-radius:999px;
  background:${({ $claimed }) => ($claimed ? "#dfff72" : "#f0eee8")};
  color:#173f35;
  font-weight:800;
`;
const Capacity = styled.strong`
  color:#173f35;
  font-size:.82rem;
`;
const CapacityBar = styled.div`
  height:7px;
  overflow:hidden;
  border-radius:999px;
  background:#e5e6df;
  span{display:block;height:100%;border-radius:inherit;background:#cf7046;transition:width .3s;}
`;
const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.65rem;
  @media (min-width: 560px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;
const CalendarDay = styled.button`
  min-height: 130px;
  padding: 0.9rem;
  border: 1px solid #dcd7ca;
  border-radius: 16px;
  background: #fff;
  color: #173f35;
  text-align: left;
  cursor: pointer;
  strong,
  span {
    display: block;
  }
  span {
    margin-top: 0.4rem;
    color: #6b706a;
    font-size: 0.8rem;
  }
`;
const CalendarSlots = styled.div`
  display: grid;
  gap: 0.35rem;
  margin-top: 0.65rem;
`;
const CalendarSlot = styled.div`
  padding: 0.45rem 0.55rem;
  border-radius: 9px;
  background: ${({ $closed, $full }) =>
    $closed ? "#eeeae2" : $full ? "#f8d8d0" : "#edf5d7"};
  font-size: 0.72rem;
  line-height: 1.35;
  strong {
    font-family: Arial, sans-serif;
    font-size: 0.76rem;
  }
`;
const Form = styled.form`
  display: grid;
  gap: 0.75rem;
`;
const Login = styled(Form)`
  max-width: 460px;
  padding: 1.2rem;
  background: #fff;
  border-radius: 20px;
`;
const Message = styled.p`
  margin-top: 1rem;
  padding: 0.8rem;
  border-radius: 12px;
  background: #eef5d4;
`;

export default function VoucherAdmin() {
  const [auth, setAuth] = useState({ email: "", password: "" });
  const [slots, setSlots] = useState([]);
  const [occupied, setOccupied] = useState({});
  const [logged, setLogged] = useState(false);
  const [message, setMessage] = useState("");
  const [view, setView] = useState("list");
  const [openDate, setOpenDate] = useState("");
  const [manual, setManual] = useState({
    slot: "",
    slug: activities[0][0],
    personas: "1",
    customerName: "",
  });
  const headers = () => ({
    "Content-Type": "application/json",
    "X-Admin-Email": auth.email.toLowerCase(),
    Authorization: `Bearer ${auth.password}`,
  });
  const load = async () => {
    const r = await fetch(`${API}/api/admin/voucher-schedule`, {
      headers: headers(),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    setSlots(d.slots || []);
    setOccupied(d.occupied || {});
  };
  const login = async (e) => {
    e.preventDefault();
    try {
      await load();
      setLogged(true);
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
  };
  const save = async () => {
    const r = await fetch(`${API}/api/admin/voucher-schedule`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ slots }),
    });
    const d = await r.json();
    if (!r.ok) return setMessage(d.error);
    setSlots(d.slots);
    setMessage("Agenda guardada.");
  };
  const addDate = () => {
    const date = new Date().toISOString().slice(0, 10);
    setSlots([...slots, { date, time: "17:00", enabled: true }]);
    setOpenDate(date);
    setView("list");
  };
  const addTime = (date) =>
    setSlots([...slots, { date, time: "17:00", enabled: true }]);
  const update = (index, changes) =>
    setSlots(
      slots.map((slot, i) => (i === index ? { ...slot, ...changes } : slot)),
    );
  const remove = (index) => setSlots(slots.filter((_, i) => i !== index));
  const sell = async (e) => {
    e.preventDefault();
    const [date, time] = manual.slot.split("|");
    const name = activities.find((a) => a[0] === manual.slug)?.[1];
    const r = await fetch(`${API}/api/admin/manual-booking`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ ...manual, date, time, activityName: name }),
    });
    const d = await r.json();
    if (!r.ok) return setMessage(d.error);
    setMessage(`Entradas registradas. Quedan ${d.remaining} plazas.`);
    await load();
  };
  const days = useMemo(
    () => [...new Set(slots.map((s) => s.date))].sort(),
    [slots],
  );
  const totals = useMemo(
    () =>
      Object.values(occupied).reduce((sum, v) => sum + (v.personas || 0), 0),
    [occupied],
  );
  const renderDay = (date) => {
    const daySlots = slots
      .map((slot, index) => ({ ...slot, index }))
      .filter((s) => s.date === date);
    const used = daySlots.reduce(
      (sum, s) => sum + (occupied[`${s.date}|${s.time}`]?.personas || 0),
      0,
    );
    const open = daySlots.filter((s) => s.enabled).length;
    return (
      <Day key={date}>
        <DayHead
          type="button"
          $open={openDate === date}
          onClick={() => setOpenDate(openDate === date ? "" : date)}
        >
          <div>
            <strong>
              {new Date(`${date}T12:00:00`).toLocaleDateString("es-ES", {
                weekday: "short",
                day: "2-digit",
                month: "short",
              })}
            </strong>
            <span>
              {open} horarios abiertos · {used} ocupadas
            </span>
          </div>
          <span>{date}</span>
          <ChevronDown />
        </DayHead>
        {openDate === date && (
          <Editor>
            {daySlots.map((slot) => {
              const use = occupied[`${slot.date}|${slot.time}`];
              return (
                <Slot key={slot.index} $claimed={!!use}>
                  <TimeInput
                    type="time"
                    value={slot.time}
                    onChange={(e) =>
                      update(slot.index, { time: e.target.value })
                    }
                  />
                  <Switch $on={slot.enabled}>
                    <input
                      type="checkbox"
                      checked={slot.enabled}
                      onChange={(e) =>
                        update(slot.index, { enabled: e.target.checked })
                      }
                    />
                    <i aria-hidden="true" />
                    {slot.enabled ? "Abierto" : "Cerrado"}
                  </Switch>
                  <DeleteButton type="button" aria-label="Eliminar horario" onClick={() => remove(slot.index)}>
                    <Trash2 size={16} />
                  </DeleteButton>
                  <SlotMeta>
                    <MetaTop>
                      <ActivityChip $claimed={!!use}>
                        {activities.find(([slug]) => slug === use?.slug)?.[1] ||
                          "Todas las actividades"}
                      </ActivityChip>
                      <Capacity>{9 - (use?.personas || 0)} plazas libres</Capacity>
                    </MetaTop>
                    <CapacityBar aria-label={`${use?.personas || 0} de 9 plazas ocupadas`}>
                      <span style={{ width: `${((use?.personas || 0) / 9) * 100}%` }} />
                    </CapacityBar>
                  </SlotMeta>
                </Slot>
              );
            })}
            <Soft type="button" onClick={() => addTime(date)}>
              <CirclePlus size={16} /> Añadir horario
            </Soft>
          </Editor>
        )}
      </Day>
    );
  };
  return (
    <Page>
      <Shell>
        <Eyebrow>
          <Sparkles size={15} /> El Taller · Gestión
        </Eyebrow>
        <Title>Agenda y reservas</Title>
        <Lead>
          Una sola agenda para compras online, vouchers y ventas manuales. Una
          actividad por turno, hasta 9 personas.
        </Lead>
        {!logged ? (
          <Login onSubmit={login}>
            <Input
              type="email"
              placeholder="Correo administrador"
              required
              value={auth.email}
              onChange={(e) => setAuth({ ...auth, email: e.target.value })}
            />
            <Input
              type="password"
              placeholder="Contraseña"
              required
              value={auth.password}
              onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            />
            <Button>Entrar</Button>
            {message && <Message>{message}</Message>}
          </Login>
        ) : (
          <Grid>
            <Panel>
              <PanelTitle>
                <CalendarDays /> Calendario
              </PanelTitle>
              <Hint>
                {days.length} fechas · {slots.length} horarios · {totals} plazas
                ocupadas.
              </Hint>
              <Toolbar>
                <Toggle>
                  <button
                    className={view === "list" ? "active" : ""}
                    onClick={() => setView("list")}
                  >
                    <List size={15} /> Lista
                  </button>
                  <button
                    className={view === "calendar" ? "active" : ""}
                    onClick={() => setView("calendar")}
                  >
                    <CalendarDays size={15} /> Calendario
                  </button>
                </Toggle>
                <div style={{ display: "flex", gap: 6 }}>
                  <Soft onClick={addDate}>
                    <CirclePlus size={16} /> Fecha
                  </Soft>
                  <Button onClick={save}>
                    <Save size={16} /> Guardar
                  </Button>
                </div>
              </Toolbar>
              {view === "list" ? (
                days.map(renderDay)
              ) : (
                <CalendarGrid>
                  {days.map((date) => {
                    const dateSlots = slots.filter((s) => s.date === date);
                    const count = dateSlots.filter((s) => s.enabled).length;
                    return (
                      <CalendarDay
                        key={date}
                        onClick={() => {
                          setOpenDate(date);
                          setView("list");
                        }}
                      >
                        <strong>
                          {new Date(`${date}T12:00:00`).toLocaleDateString(
                            "es-ES",
                            { day: "2-digit", month: "short" },
                          )}
                        </strong>
                        <span>{count} horarios · tocar para editar</span>
                        <CalendarSlots>
                          {dateSlots.map((slot) => {
                            const use = occupied[`${slot.date}|${slot.time}`];
                            const activity = activities.find(
                              ([slug]) => slug === use?.slug,
                            )?.[1];
                            const remaining = Math.max(
                              0,
                              9 - (use?.personas || 0),
                            );
                            return (
                              <CalendarSlot
                                key={slot.time}
                                $closed={!slot.enabled}
                                $full={remaining === 0}
                              >
                                <strong>{slot.time}</strong> · {remaining} libres
                                <br />
                                {slot.enabled
                                  ? activity || "Todas las actividades"
                                  : "Cerrado"}
                              </CalendarSlot>
                            );
                          })}
                        </CalendarSlots>
                      </CalendarDay>
                    );
                  })}
                </CalendarGrid>
              )}
            </Panel>
            <Side>
              <PanelTitle>
                <ShoppingBag /> Restar aforo
              </PanelTitle>
              <Hint>
                Registra ventas de otros canales y descuéntalas inmediatamente.
              </Hint>
              <Form onSubmit={sell}>
                <Select
                  required
                  value={manual.slot}
                  onChange={(e) =>
                    setManual({ ...manual, slot: e.target.value })
                  }
                >
                  <option value="">Elegir turno</option>
                  {slots
                    .filter((s) => s.enabled)
                    .map((s) => (
                      <option
                        key={`${s.date}|${s.time}`}
                        value={`${s.date}|${s.time}`}
                      >
                        {s.date} · {s.time} ·{" "}
                        {occupied[`${s.date}|${s.time}`]?.personas || 0}/9
                      </option>
                    ))}
                </Select>
                <Select
                  value={manual.slug}
                  onChange={(e) =>
                    setManual({ ...manual, slug: e.target.value })
                  }
                >
                  {activities.map((a) => (
                    <option key={a[0]} value={a[0]}>
                      {a[1]}
                    </option>
                  ))}
                </Select>
                <Select
                  value={manual.personas}
                  onChange={(e) =>
                    setManual({ ...manual, personas: e.target.value })
                  }
                >
                  {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "entrada" : "entradas"}
                    </option>
                  ))}
                </Select>
                <Input
                  placeholder="Nombre (opcional)"
                  value={manual.customerName}
                  onChange={(e) =>
                    setManual({ ...manual, customerName: e.target.value })
                  }
                />
                <Button>
                  <Ticket size={16} /> Registrar entradas
                </Button>
              </Form>
              {message && <Message>{message}</Message>}
            </Side>
          </Grid>
        )}
      </Shell>
    </Page>
  );
}
