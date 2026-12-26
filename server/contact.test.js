const test = require("node:test");
const assert = require("node:assert/strict");
const { createContactHandler } = require("../api/contact");
const env = { CONTACT_TO_EMAIL: "owner@example.com", SMTP_FROM: "sender@example.com", PUBLIC_SITE_URL: "https://example.com" };
const valid = { nombre: "María López", email: "visitor@example.com", mensaje: "Quiero información sobre el taller" };
function setup(options = {}) {
  const messages = [];
  const handler = createContactHandler({ env, createMailer: () => ({ sendMail: async (mail) => { messages.push(mail); return { accepted: [env.CONTACT_TO_EMAIL] }; } }), ...options });
  return { messages, call: async (body = valid, headers = {}) => {
    const response = { statusCode: 200, setHeader() {}, status(code) { this.statusCode = code; return this; }, json(data) { this.data = data; return this; } };
    await handler({ method: "POST", body, headers }, response);
    return response;
  } };
}
test("uses fixed recipient and visitor reply address", async () => {
 const { call, messages } = setup();
 assert.equal((await call({ ...valid, to: "attacker@example.com" })).statusCode, 200);
 assert.equal(messages[0].to, env.CONTACT_TO_EMAIL);
 assert.equal(messages[0].replyTo.address, valid.email);
});
test("rejects malformed or invalid submissions", async () => {
 const { call, messages } = setup();
 for (const body of ["{", [], { ...valid, email: "bad" }, { ...valid, mensaje: "short" }, { ...valid, nombre: "x" }]) assert.equal((await call(body)).statusCode, 400);
 assert.equal(messages.length, 0);
});
test("honeypot sends nothing", async () => {
 const { call, messages } = setup();
 assert.equal((await call({ ...valid, website: "spam" })).statusCode, 200);
 assert.equal(messages.length, 0);
});
test("requires mail configuration", async () => {
 assert.equal((await setup({ env: {} }).call()).statusCode, 503);
 assert.equal((await setup({ createMailer: () => { throw Error("bad config"); } }).call()).statusCode, 503);
});
test("reports SMTP failure without exposing provider details", async () => {
 const { call } = setup({ createMailer: () => ({ sendMail: async () => { throw Error("private provider details"); } }) });
 const result = await call();
 assert.equal(result.statusCode, 502);
 assert.ok(!JSON.stringify(result.data).includes("private"));
});
test("limits repeated attempts", async () => {
 const { call, messages } = setup();
 for(let i=0;i<5;i++) assert.equal((await call()).statusCode, 200);
 assert.equal((await call()).statusCode, 429);
 assert.equal(messages.length, 5);
});
test("rejects foreign browser origins", async () => {
 assert.equal((await setup().call(valid, { origin: "https://foreign.example" })).statusCode, 403);
 assert.equal((await setup().call(valid, { origin: "https://example.com" })).statusCode, 200);
});
