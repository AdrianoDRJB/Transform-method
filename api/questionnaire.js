// Questionario "Before our first meeting": recebe as respostas do formulario online e manda
// por e-mail para adrianonutrition@adrianonutrition.com (que cai no Gmail dele).
// Usa a mesma RESEND_API_KEY do cancelamento. Se o envio falhar, responde erro (500) para a
// pagina mostrar o plano B (mandar por e-mail) e a pessoa nunca achar que enviou sem ter enviado.

const TO = 'adrianonutrition@adrianonutrition.com'
const FROM = 'Adriano Monteiro <hello@mail.adrianonutrition.com>'

const readBody = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body
  const chunks = []
  for await (const c of req) chunks.push(c)
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch { return {} }
}

const clean = (v, max = 3000) => String(v == null ? '' : v).replace(/\r/g, '').trim().slice(0, max)
const oneLine = (v, max = 200) => clean(v, max).replace(/\s+/g, ' ')

// Perguntas na ordem em que aparecem no e-mail. As chaves vem da pagina.
const FIELDS = [
  ['name', '1. Name'],
  ['height', '1. Height'],
  ['weight', '1. Weight'],
  ['want', '2. Goals: Want'],
  ['need', '2. Goals: Need'],
  ['wish', '2. Goals: Wish'],
  ['tried', '3. What have you tried before? What worked and what did not?'],
  ['medical', '4. Medical condition, injury or medication'],
  ['eatingDisorder', '5. Ever struggled with an eating disorder?'],
  ['allergies', '6. Food allergies or intolerances'],
  ['love', '7. Foods you love'],
  ['cantStand', '7. Foods you cannot stand'],
  ['expect', '8. What do you expect from me, and from yourself?'],
  ['sleep', '9. Sleeping habits'],
  ['typicalDay', 'OPTIONAL 1. What does a normal day of eating look like?'],
  ['exercise', 'OPTIONAL 2. Do you exercise? What, and how many hours a week?'],
  ['busyHours', 'OPTIONAL 3. Hours a week you work, study or take care of someone'],
  ['hardestTime', 'OPTIONAL 4. Hardest time of day with food, and what is hard about it'],
  ['stress', 'OPTIONAL 5. Stress level (1 to 10)'],
  ['digestion', 'OPTIONAL 6. Digestion and bowel'],
  ['cooking', 'OPTIONAL 7. Do you like cooking? Do you have the time?'],
  ['dateEvent', 'OPTIONAL 8. Date or event in mind'],
  ['readiness', 'OPTIONAL 8. Readiness to change (1 to 10)'],
  ['confidence', 'OPTIONAL 8. Confidence you can change (1 to 10)'],
  ['whatChanges', 'OPTIONAL 8. What would change in your life'],
  ['foundMe', 'OPTIONAL 9. How did you find me?'],
]

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json')
  if (req.method !== 'POST') {
    res.statusCode = 405
    return res.end(JSON.stringify({ ok: false }))
  }

  const body = await readBody(req)
  // Campo isca: robos preenchem, pessoas nao veem. Finge sucesso e nao envia nada.
  if (clean(body.website)) {
    res.statusCode = 200
    return res.end(JSON.stringify({ ok: true }))
  }

  const email = oneLine(body.email)
  const name = oneLine(body.name, 120)
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    res.statusCode = 400
    return res.end(JSON.stringify({ ok: false, error: 'invalid' }))
  }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    res.statusCode = 500
    return res.end(JSON.stringify({ ok: false, error: 'not_configured' }))
  }

  const lines = [`From: ${name} <${email}>`, `Sent: ${new Date().toISOString()}`, '']
  for (const [k, label] of FIELDS) {
    const v = clean(body[k])
    lines.push(label)
    lines.push(v || '(not answered)')
    lines.push('')
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Questionnaire from ${name.replace(/[\r\n]/g, ' ')}`,
        text: lines.join('\n'),
      }),
    })
    if (!r.ok) {
      console.error('questionnaire resend error', r.status, (await r.text()).slice(0, 200))
      res.statusCode = 500
      return res.end(JSON.stringify({ ok: false, error: 'send_failed' }))
    }
    res.statusCode = 200
    return res.end(JSON.stringify({ ok: true }))
  } catch (e) {
    console.error('questionnaire error', e?.message)
    res.statusCode = 500
    return res.end(JSON.stringify({ ok: false, error: 'server' }))
  }
}
