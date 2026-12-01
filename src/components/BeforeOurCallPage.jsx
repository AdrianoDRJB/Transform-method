import React, { useEffect, useState } from 'react';
import { CheckCircle, Download } from 'lucide-react';

// Questionario online "Before our first meeting" (+ perguntas opcionais).
// Pagina escondida: fora do menu e do rodape, com noindex. As respostas vao para /api/questionnaire,
// que manda por e-mail para o Adriano. Mesmo conteudo dos dois PDFs, que ficam como copia para imprimir.
const CONTACT_EMAIL = 'adrianonutrition@adrianonutrition.com';

const inputCls = 'w-full rounded-xl bg-white text-black text-lg px-4 py-3';
const labelCls = 'block text-white/70 text-sm mb-1';

const Question = ({ n, title, hint, children }) => (
  <div className="bg-[#12201a] border border-white/10 rounded-2xl p-5">
    <div className="flex gap-3 mb-3">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#49c274] text-[#06140b] font-black flex items-center justify-center">{n}</div>
      <div>
        <h3 className="text-lg font-bold leading-snug">{title}</h3>
        {hint && <p className="text-white/60 text-sm">{hint}</p>}
      </div>
    </div>
    {children}
  </div>
);

const BeforeOurCallPage = () => {
  const [v, setV] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));
  const val = (k) => v[k] || '';

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = 'Before our first meeting';
    return () => {
      document.head.removeChild(meta);
      document.title = previousTitle;
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      const r = await fetch('/api/questionnaire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      });
      setState(r.ok ? 'done' : 'error');
      if (r.ok) window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setState('error');
    }
  };

  if (state === 'done') {
    return (
      <div className="min-h-screen bg-[#0b140f] text-white py-16">
        <div className="max-w-xl mx-auto px-5 text-center">
          <CheckCircle className="w-14 h-14 text-[#49c274] mx-auto mb-4" />
          <h1 className="text-3xl font-black mb-3">Thank you. I got your answers.</h1>
          <p className="text-lg text-white/80">
            I will read everything before we talk. If you have not booked your call yet, you can do it from your welcome email.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b140f] text-white">
      <div className="bg-gradient-to-b from-[#0f3f26] to-[#0b140f] pt-10 pb-8">
        <div className="max-w-2xl mx-auto px-5 text-center">
          <p className="text-[#49c274] font-bold text-sm uppercase tracking-wider mb-3">Adriano | Nutrition Coach</p>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight mb-4">Before our first meeting</h1>
          <p className="text-lg text-white/80">
            A few quick questions so we can use our time talking about you. Answer what you can. No judgment.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="max-w-2xl mx-auto px-5 pb-16 space-y-4">
        {/* Campo isca contra robos: pessoas nao veem */}
        <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
          <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={val('website')} onChange={set('website')} /></label>
        </div>

        <Question n="1" title="Name, email, height and weight" hint="Use whatever units you like.">
          <div className="space-y-3">
            <div>
              <label htmlFor="q-name" className={labelCls}>Name</label>
              <input id="q-name" required maxLength={120} className={inputCls} value={val('name')} onChange={set('name')} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="q-email" className={labelCls}>Email (so I can reply to you)</label>
              <input id="q-email" type="email" required maxLength={200} className={inputCls} value={val('email')} onChange={set('email')} autoComplete="email" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-height" className={labelCls}>Height</label>
                <input id="q-height" maxLength={40} className={inputCls} value={val('height')} onChange={set('height')} />
              </div>
              <div>
                <label htmlFor="q-weight" className={labelCls}>Weight</label>
                <input id="q-weight" maxLength={40} className={inputCls} value={val('weight')} onChange={set('weight')} />
              </div>
            </div>
          </div>
        </Question>

        <Question n="2" title="Your goals" hint="What do you want, what do you need, and what do you wish for?">
          <div className="space-y-3">
            {[['want', 'Want'], ['need', 'Need'], ['wish', 'Wish']].map(([k, l]) => (
              <div key={k}>
                <label htmlFor={`q-${k}`} className={labelCls}>{l}</label>
                <input id={`q-${k}`} maxLength={400} className={inputCls} value={val(k)} onChange={set(k)} />
              </div>
            ))}
          </div>
        </Question>

        <Question n="3" title="What have you tried before?" hint="What worked and what didn't?">
          <textarea rows={4} maxLength={3000} className={inputCls} value={val('tried')} onChange={set('tried')} aria-label="What have you tried before" />
        </Question>

        <Question n="4" title="Any medical condition, injury or medication I should know about?">
          <textarea rows={3} maxLength={3000} className={inputCls} value={val('medical')} onChange={set('medical')} aria-label="Medical condition, injury or medication" />
        </Question>

        <Question n="5" title="Have you ever struggled with an eating disorder?">
          <div className="space-y-2">
            {['Yes', 'No', 'I prefer to talk about it in the meeting'].map((o) => (
              <label key={o} className="flex items-center gap-3 text-lg text-white/90">
                <input
                  type="radio"
                  name="eatingDisorder"
                  value={o}
                  checked={val('eatingDisorder') === o}
                  onChange={set('eatingDisorder')}
                  className="w-5 h-5 accent-[#49c274]"
                />
                {o}
              </label>
            ))}
          </div>
        </Question>

        <Question n="6" title="Any food allergies or intolerances?">
          <input maxLength={400} className={inputCls} value={val('allergies')} onChange={set('allergies')} aria-label="Food allergies or intolerances" />
        </Question>

        <Question n="7" title="What foods do you love, and what foods can't you stand?">
          <div className="space-y-3">
            <div>
              <label htmlFor="q-love" className={labelCls}>Love</label>
              <textarea id="q-love" rows={3} maxLength={1500} className={inputCls} value={val('love')} onChange={set('love')} />
            </div>
            <div>
              <label htmlFor="q-cant" className={labelCls}>Can't stand</label>
              <textarea id="q-cant" rows={3} maxLength={1500} className={inputCls} value={val('cantStand')} onChange={set('cantStand')} />
            </div>
          </div>
        </Question>

        <Question n="8" title="What do you expect from me, and from yourself?">
          <textarea rows={4} maxLength={3000} className={inputCls} value={val('expect')} onChange={set('expect')} aria-label="What you expect from me and from yourself" />
        </Question>

        <Question n="9" title="How are your sleeping habits?" hint="What time do you go to bed and wake up?">
          <textarea rows={3} maxLength={1500} className={inputCls} value={val('sleep')} onChange={set('sleep')} aria-label="Sleeping habits" />
        </Question>

        {/* Parte opcional */}
        <div className="pt-6">
          <h2 className="text-2xl font-bold mb-1">A few more questions</h2>
          <p className="text-white/70 text-lg">
            These can make our job easier, but they are totally optional. If you don't have time right now, it's totally fine. We are going to have all the time in our meeting. Just if you're able.
          </p>
        </div>

        <Question n="1" title="What does a normal day of eating look like?" hint="A rough idea is enough.">
          <textarea rows={4} maxLength={3000} className={inputCls} value={val('typicalDay')} onChange={set('typicalDay')} aria-label="A normal day of eating" />
        </Question>
        <Question n="2" title="Do you exercise?" hint="What, and how many hours a week?">
          <textarea rows={3} maxLength={1500} className={inputCls} value={val('exercise')} onChange={set('exercise')} aria-label="Exercise" />
        </Question>
        <Question n="3" title="How many hours a week do you work, study or take care of someone?">
          <input maxLength={400} className={inputCls} value={val('busyHours')} onChange={set('busyHours')} aria-label="Hours a week you work, study or take care of someone" />
        </Question>
        <Question n="4" title="What time of the day is hardest for you with food?" hint="And what is hard about it?">
          <textarea rows={3} maxLength={1500} className={inputCls} value={val('hardestTime')} onChange={set('hardestTime')} aria-label="Hardest time of day with food" />
        </Question>
        <Question n="5" title="On a scale of 1 to 10, what is your stress level on a normal day?">
          <input type="number" min="1" max="10" inputMode="numeric" className={inputCls} value={val('stress')} onChange={set('stress')} aria-label="Stress level from 1 to 10" />
        </Question>
        <Question n="6" title="How is your digestion and how does your bowel work?">
          <textarea rows={3} maxLength={1500} className={inputCls} value={val('digestion')} onChange={set('digestion')} aria-label="Digestion and bowel" />
        </Question>
        <Question n="7" title="Do you like cooking? Do you have the time for it?">
          <textarea rows={3} maxLength={1500} className={inputCls} value={val('cooking')} onChange={set('cooking')} aria-label="Cooking" />
        </Question>
        <Question n="8" title="About your motivation">
          <div className="space-y-3">
            <div>
              <label htmlFor="q-date" className={labelCls}>Is there a date or an event you have in mind, if any?</label>
              <input id="q-date" maxLength={400} className={inputCls} value={val('dateEvent')} onChange={set('dateEvent')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-ready" className={labelCls}>How ready are you to change? (1 to 10)</label>
                <input id="q-ready" type="number" min="1" max="10" inputMode="numeric" className={inputCls} value={val('readiness')} onChange={set('readiness')} />
              </div>
              <div>
                <label htmlFor="q-conf" className={labelCls}>How confident are you that you can? (1 to 10)</label>
                <input id="q-conf" type="number" min="1" max="10" inputMode="numeric" className={inputCls} value={val('confidence')} onChange={set('confidence')} />
              </div>
            </div>
            <div>
              <label htmlFor="q-change" className={labelCls}>What would change in your life if you got where you want?</label>
              <textarea id="q-change" rows={3} maxLength={1500} className={inputCls} value={val('whatChanges')} onChange={set('whatChanges')} />
            </div>
          </div>
        </Question>
        <Question n="9" title="How did you find me?">
          <input maxLength={400} className={inputCls} value={val('foundMe')} onChange={set('foundMe')} aria-label="How did you find me" />
        </Question>

        <div className="pt-4">
          <button
            type="submit"
            disabled={state === 'sending'}
            className="w-full bg-[#49c274] hover:bg-[#5dcf85] text-[#06140b] font-black text-lg py-4 rounded-xl disabled:opacity-60 transition-all"
          >
            {state === 'sending' ? 'Sending...' : 'Send my answers'}
          </button>
          {state === 'error' && (
            <p className="text-red-300 mt-4 text-lg">
              Something went wrong and your answers were not sent. Please try again, or email them to{' '}
              <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          )}
          <p className="text-white/50 text-sm mt-4 text-center">Your answers are sent only to me.</p>
        </div>

        <div className="border-t border-white/10 pt-6 text-center">
          <p className="text-white/60 text-sm mb-3">Prefer to print or fill it in a PDF?</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="/Adriano_Monteiro_Before_Our_First_Meeting.pdf" download className="inline-flex items-center justify-center gap-2 border border-white/30 hover:border-white/60 text-white/80 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all">
              <Download className="w-4 h-4" />Before our first meeting
            </a>
            <a href="/Adriano_Monteiro_A_Few_More_Questions.pdf" download className="inline-flex items-center justify-center gap-2 border border-white/30 hover:border-white/60 text-white/80 hover:text-white font-semibold py-3 px-5 rounded-xl transition-all">
              <Download className="w-4 h-4" />A few more questions
            </a>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BeforeOurCallPage;
