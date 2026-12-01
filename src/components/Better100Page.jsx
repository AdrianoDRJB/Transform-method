import React, { useEffect, useState } from 'react';
import { CheckCircle, ShieldCheck, Copy, Check, Mail, ArrowDown } from 'lucide-react';

// Pagina escondida da promocao de 100 dias, so para a lista de e-mail.
// Fora do menu, do rodape e do sitemap. Pede aos buscadores para nao indexar (meta aqui e
// cabecalho X-Robots-Tag no vercel.json). Rota: /better-100
const PROMO_CODE = 'BETTER27';
const CONTACT_EMAIL = 'adriano.nutrition@gmail.com';

const plans = [
  {
    name: 'TRANSFORM START',
    length: '3 months',
    regular: 'US$ 559',
    promo: 'US$ 279.50',
    href: 'https://buy.stripe.com/bJe7sKfUbcnl3XF3131Jm0X',
  },
  {
    name: 'TRANSFORM EVOLVE',
    length: '6 months',
    regular: 'US$ 1,159',
    promo: 'US$ 579.50',
    href: 'https://buy.stripe.com/eVq5kC7nFevt65N4571Jm0W',
  },
  {
    name: 'TRANSFORM ELITE',
    length: '12 months',
    regular: 'US$ 2,219',
    promo: 'US$ 1,109.50',
    href: 'https://buy.stripe.com/bJe9AS6jB2MLeCj1WZ1Jm0V',
  },
];

// Trecho da historia. Troque pelo texto final do e-mail quando ele chegar.
const story = [
  'I am Adriano Monteiro. I have 8 years of CrossFit, 4 years sober and I live with ADHD, which taught me a lot about why I kept getting it wrong.',
  'This approach worked for me and for some of my clients. It is based on science, and I cite it in the guides. Now I want to take what I learned to more people and build a team.',
];

const Better100Page = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = '100 days free, only for my list';
    return () => {
      document.head.removeChild(meta);
      document.title = previousTitle;
    };
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // sem permissao de area de transferencia: o codigo continua visivel na tela
    }
  };

  return (
    <div className="min-h-screen bg-[#0b140f] text-white">
      {/* Hero */}
      <div className="bg-gradient-to-b from-[#0f3f26] to-[#0b140f] pt-10 pb-12">
        <div className="max-w-2xl mx-auto px-5 text-center">
          <p className="text-[#49c274] font-bold text-sm uppercase tracking-wider mb-3">Adriano | Nutrition Coach · Only for my email list</p>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight mb-4">100 days free. Only for my list.</h1>
          <p className="text-lg sm:text-xl text-white/80 mb-4">
            Thank you for your interest and for trusting me with your email. This is my way of saying thanks.
          </p>
          <p className="text-lg text-white/80 mb-5">
            Pick your plan, save your card, and nothing is charged until day 101.
          </p>
          <p className="text-center text-white/60 text-sm flex items-center justify-center gap-2">
            <ArrowDown className="w-4 h-4" /> Your code and plans are right below
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-5 pb-12">
        {/* Promo code */}
        <div className="bg-[#12201a] border-2 border-[#49c274] rounded-2xl p-6 mb-10 text-center">
          <p className="text-[#49c274] font-bold text-sm uppercase tracking-wider mb-2">Your promo code</p>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-3 bg-[#0b140f] border border-[#49c274] rounded-xl px-6 py-3 text-3xl sm:text-4xl font-black tracking-widest text-white hover:bg-[#0f1c15] transition-all"
            aria-label={`Copy code ${PROMO_CODE}`}
          >
            {PROMO_CODE}
            {copied ? <Check className="w-6 h-6 text-[#49c274]" /> : <Copy className="w-6 h-6 text-[#49c274]" />}
          </button>
          <p className="text-white/60 text-sm mt-2">{copied ? 'Copied' : 'Tap to copy'}</p>
          <p className="text-white/90 text-lg mt-4">
            At checkout, click <span className="font-bold">Add promotion code</span> and type <span className="font-bold">{PROMO_CODE}</span>.
          </p>
          <p className="text-white/80 text-base mt-3">
            It gives you 50% off, on the first charge only. Renewals go back to the regular price. The code works for the first 5 people.
          </p>
        </div>

        {/* Plans */}
        <h2 className="text-2xl font-bold mb-5">Choose your plan</h2>
        <div className="space-y-5 mb-12">
          {plans.map((p) => (
            <div key={p.name} className="bg-[#12201a] border border-white/10 rounded-2xl p-6">
              <p className="text-[#49c274] font-bold text-sm uppercase tracking-wider">{p.length}</p>
              <h3 className="text-2xl font-black mb-3">{p.name}</h3>
              <p className="text-white/50 line-through text-lg">{p.regular}</p>
              <p className="text-3xl font-black text-[#49c274]">{p.promo}</p>
              <p className="text-white/70 text-base mb-5">with code {PROMO_CODE}, on your first charge</p>
              <a
                href={p.href}
                className="block w-full text-center bg-[#49c274] hover:bg-[#5dcf85] text-[#06140b] font-black text-lg py-4 px-6 rounded-xl transition-all"
              >
                Start {p.name.replace('TRANSFORM ', '')}. Pay nothing today
              </a>
            </div>
          ))}
        </div>

        {/* How the 100 days work */}
        <div className="bg-[#12201a] border border-[#49c274]/40 rounded-2xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-3 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#49c274]" />How the 100 days work
          </h2>
          <ul className="space-y-3">
            {[
              'Checkout asks for your card, but you are not charged today.',
              'The first charge happens on day 101.',
              'During the 100 days you can cancel any time, at no cost.',
            ].map((t) => (
              <li key={t} className="flex gap-3 text-white/90 text-lg">
                <CheckCircle className="w-5 h-5 text-[#49c274] flex-shrink-0 mt-1" />{t}
              </li>
            ))}
          </ul>
        </div>

        {/* After the 5 uses */}
        <p className="text-white/85 text-lg mb-12 flex gap-3">
          <Mail className="w-5 h-5 text-[#49c274] flex-shrink-0 mt-1" />
          <span>
            Arrived after the 5 uses of the code? Email me at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#49c274] underline">{CONTACT_EMAIL}</a>.
          </span>
        </p>

        {/* Story */}
        <div className="bg-[#12201a] border border-white/10 rounded-2xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-3">I built this by living it</h2>
          <img
            src="/transformations/adriano-transformation.jpg"
            alt="Adriano, before and after"
            className="w-full rounded-xl mb-4"
            loading="lazy"
          />
          {story.map((t) => (
            <p key={t} className="text-white/85 text-lg mb-3">{t}</p>
          ))}
          <p className="text-white/60 text-sm">Individual results vary. Photos show my own results and are not a guarantee for you.</p>
        </div>

        {/* PS */}
        <p className="text-white/85 text-lg">
          <span className="font-bold">PS.</span> I am not qualified to treat mental health. I only work with nutrition and training. But I am open to listening.
        </p>

        {/* Cancel Anytime: discreto, mas visivel. Leva para a pagina que ja cancela pelo e-mail do checkout. */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center">
          <p className="text-white/60 text-sm mb-3">Changed your mind? You can cancel at any time during the 100 days.</p>
          <a
            href="/team/cancel"
            className="inline-block border border-white/40 hover:border-white text-white/90 hover:text-white font-semibold text-base py-3 px-6 rounded-xl transition-all"
          >
            Cancel Anytime
          </a>
        </div>
      </div>
    </div>
  );
};

export default Better100Page;
