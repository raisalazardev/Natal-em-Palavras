import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent } from 'react';
import MusicToggle from './components/MusicToggle';
import Snowfall from './components/Snowfall';
import messagesData from './data/messages.json';
import { pickMessage } from './lib/messages.js';
import { downloadStoryCard } from './lib/story-card';
import type { Message, Stage } from './types';

const messages = messagesData as Message[];
const festiveLights = Array.from({ length: 19 }, (_, index) => ({
  id: index,
  left: `${8 + ((index * 37 + 12) % 87)}%`,
  top: `${8 + ((index * 53 + 19) % 81)}%`,
  size: index % 5 === 0 ? '4px' : `${2 + index % 2}px`,
  duration: `${3.5 + (index % 5) * 0.83}s`,
  delay: `${(index % 7) * -0.71}s`,
}));

type SavedExperience = { stage: Stage; message: Message | null };

function readSavedExperience(): SavedExperience {
  try {
    const id = sessionStorage.getItem('natal-em-palavras:message');
    const message = messages.find((item) => item.id === id) ?? null;
    const savedStage = sessionStorage.getItem('natal-em-palavras:stage');
    if (savedStage === 'letter' && message) return { stage: 'letter', message };
    if (savedStage === 'gift') return { stage: 'gift', message };
  } catch { /* Armazenamento desabilitado não impede a experiência. */ }
  return { stage: 'welcome', message: null };
}

function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__image" />
      <div className="scene__glow" />
      <div className="tree-group tree-group--left"><i /><i /><i /></div>
      <div className="tree-group tree-group--right"><i /><i /><i /><i /></div>
      <div className="scene__ridge" />
      <div className="golden-lights">
        {festiveLights.map((light) => (
          <i className="firefly" key={light.id} style={{ left: light.left, top: light.top, '--size': light.size, '--duration': light.duration, '--delay': light.delay } as CSSProperties} />
        ))}
      </div>
      <Snowfall />
      <div className="scene__vignette" />
    </div>
  );
}

function Wordmark({ onHome }: { onHome: () => void }) {
  return (
    <a className="wordmark" href="#inicio" aria-label="Natal em Palavras — início" onClick={(event) => { event.preventDefault(); onHome(); }}>
      <svg className="wordmark__seal" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2.5 23.1 14l10.3-5.4-5.4 10.3 11.5 3.1L28 25.1l5.4 10.3L23.1 30 20 41.5 16.9 30 6.6 35.4 12 25.1.5 22l11.5-3.1L6.6 8.6 16.9 14 20 2.5Z" fill="currentColor" />
        <circle cx="20" cy="22" r="4" fill="#102b20" />
      </svg>
      <span><strong>Natal em Palavras</strong><small>Pequenas palavras. Grandes sentimentos.</small></span>
    </a>
  );
}

function ChristmasQuestion({ onContinue }: { onContinue: () => void }) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const countRef = useRef(0);
  const [surrendered, setSurrendered] = useState(false);
  const [offset, setOffset] = useState<{ left: number; top: number } | null>(null);
  const [note, setNote] = useState('Prometo, é um presente bem pequeno. E todo seu.');
  const [noteIsLit, setNoteIsLit] = useState(false);

  const runAway = () => {
    const zone = zoneRef.current;
    const button = noRef.current;
    const yesButton = yesRef.current;
    if (!zone || !button || !yesButton || surrendered) return;
    countRef.current += 1;
    const zoneBox = zone.getBoundingClientRect();
    const yesBox = yesButton.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const maxX = Math.max(0, zoneBox.width - buttonBox.width);
    const maxY = Math.max(0, zoneBox.height - buttonBox.height);
    let next = { left: maxX, top: maxY };

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const candidate = { left: Math.random() * maxX, top: Math.random() * maxY };
      if (!(candidate.left < yesBox.width + 12 && candidate.top < yesBox.height + 7)) {
        next = candidate;
        break;
      }
    }

    if (countRef.current >= 4) {
      setSurrendered(true);
      next = { left: Math.max(0, zoneBox.width - 178), top: Math.min(maxY, 75) };
      setNote('Eu sabia que você ia acabar dizendo SIM! ♥');
      setNoteIsLit(true);
      window.requestAnimationFrame(() => {
        const updatedZone = zoneRef.current;
        const updatedButton = noRef.current;
        if (!updatedZone || !updatedButton) return;
        const maxLeft = Math.max(0, updatedZone.clientWidth - updatedButton.offsetWidth);
        setOffset((position) => ({ left: Math.min(position?.left ?? next.left, maxLeft), top: position?.top ?? next.top }));
      });
    } else if (countRef.current >= 2) {
      setNote('Ei! Está tentando fugir do espírito natalino?');
      setNoteIsLit(true);
    }
    setOffset({ left: next.left, top: next.top });
  };

  const handleNoClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!surrendered) {
      event.preventDefault();
      runAway();
      return;
    }
    onContinue();
  };

  return (
    <div className="screen__content welcome-content">
      <p className="eyebrow"><span className="eyebrow__line" /> UMA PEQUENA SURPRESA DE NATAL</p>
      <h1 className="hero-title" tabIndex={-1}>Ei, <em>você.</em></h1>
      <p className="hero-copy">Tenho um presente especial para você.<br className="desktop-break" /> Neste Natal, preparei algumas palavras com muito carinho.</p>
      <div className="question-block">
        <p className="question"><span className="question__lead">Mas antes, preciso saber…</span> Você gosta do Natal?</p>
        <div className="answer-zone" ref={zoneRef} aria-label="Escolha sua resposta">
          <button ref={yesRef} type="button" className="button button--yes" onClick={onContinue}>Sim! <span aria-hidden="true">♥</span></button>
          <button
            ref={noRef}
            type="button"
            className={`button button--no${surrendered ? ' is-surrendered' : ''}`}
            style={offset ? { left: `${offset.left}px`, top: `${offset.top}px` } : undefined}
            aria-describedby="no-hint"
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') runAway(); }}
            onPointerDown={(event) => { if ((event.pointerType === 'touch' || event.pointerType === 'pen') && !surrendered) { event.preventDefault(); runAway(); } }}
            onClick={handleNoClick}
          >
            {surrendered ? <>Tá bom, vou abrir! <span aria-hidden="true">♥</span></> : <>Não! <span aria-hidden="true">☺</span></>}
          </button>
        </div>
        <span className="sr-only" id="no-hint">Pode tentar responder não. Prometo que a brincadeira não impede você de abrir o presente.</span>
        <p className={`whisper${noteIsLit ? ' is-lit' : ''}`} aria-live="polite">{note}</p>
      </div>
    </div>
  );
}

function GiftBox({ onStart, onOpen }: { onStart: () => void; onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const open = () => {
    if (opening) return;
    onStart();
    setOpening(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timerRef.current = window.setTimeout(onOpen, reducedMotion ? 30 : 720);
  };

  return (
    <>
      <div className={`gift-flash${opening ? ' is-flashing' : ''}`} aria-hidden="true" />
      <div className="screen__content gift-content">
        <div className="gift-copy">
          <p className="eyebrow"><span className="eyebrow__line" /> SÓ SEU, COM CARINHO</p>
          <h1 className="hero-title gift-title" tabIndex={-1}>Preparei algo <em>especial.</em></h1>
          <p className="hero-copy">Existe uma mensagem esperando por você.<br className="desktop-break" /> Toque no presente para descobrir.</p>
          <p className="whisper gift-whisper">Uma lembrança pequena, escolhida com carinho.</p>
        </div>
        <button className={`gift-button${opening ? ' is-opening' : ''}`} type="button" aria-label="Abrir seu presente de Natal" disabled={opening} onClick={open}>
          <span className="gift-halo" />
          <span className="gift-box" aria-hidden="true">
            <span className="gift-box__shadow" />
            <span className="gift-box__body"><i className="gift-box__stripe" /><i className="gift-box__tag" /></span>
            <span className="gift-box__lid"><i className="gift-box__ribbon" /></span>
            <span className="gift-box__bow gift-box__bow--left" />
            <span className="gift-box__bow gift-box__bow--right" />
            <span className="gift-box__knot" />
            <span className="gift-box__spark">✳</span>
          </span>
          <span className="gift-prompt">{opening ? 'UM INSTANTE…' : <>TOQUE PARA ABRIR <span aria-hidden="true">↗</span></>}</span>
        </button>
      </div>
    </>
  );
}

function sharingCopy(message: Message) {
  return `“${message.text.replaceAll('\n\n', '\n')}”\n\nCom carinho, de alguém que deseja o seu bem.\n\nNatal em Palavras — Pequenas palavras. Grandes sentimentos. ♥`;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0;left:-9999px;top:0';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (!copied) throw new Error('Não foi possível copiar.');
  }
}

function ChristmasLetter({ message, onAnother, onRestart }: { message: Message; onAnother: () => void; onRestart: () => void }) {
  const [feedback, setFeedback] = useState('');
  const feedbackTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
  }, []);

  const showFeedback = (text: string) => {
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    setFeedback(text);
    if (text) feedbackTimer.current = window.setTimeout(() => setFeedback(''), 3600);
  };

  const share = async () => {
    const text = sharingCopy(message);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Uma mensagem para você | Natal em Palavras', text, url: window.location.href });
        showFeedback('Que essa mensagem chegue com carinho.');
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${window.location.href}`)}`, '_blank', 'noopener,noreferrer');
  };

  const openWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${sharingCopy(message)}\n${window.location.href}`)}`, '_blank', 'noopener,noreferrer');

  const handleCopyMessage = async () => {
    try { await copyText(sharingCopy(message)); showFeedback('Mensagem copiada. Agora é só escolher com quem dividir.'); }
    catch { showFeedback('A cópia automática não funcionou. Você pode selecionar a mensagem e copiar.'); }
  };

  const handleCopyLink = async () => {
    try { await copyText(window.location.href); showFeedback('Link copiado. Um presente destes fica ainda melhor compartilhado.'); }
    catch { showFeedback('A cópia não funcionou. Copie o endereço da página no navegador.'); }
  };

  const handleCardDownload = async () => {
    try { await downloadStoryCard(message); showFeedback('Seu card de Natal está pronto para os Stories.'); }
    catch (error) { showFeedback(error instanceof Error ? error.message : 'Não foi possível criar o card.'); }
  };

  return (
    <div className="letter-wrap">
      <article className="letter" key={message.id} aria-live="polite" aria-atomic="true">
        <div className="letter__topline"><span className="letter__edition">UMA CARTA DE NATAL</span><span className="letter__spark" aria-hidden="true">✳</span><span className="letter__edition">ESCRITA PARA VOCÊ</span></div>
        <div className="letter__rule"><span /></div>
        <p className="letter__category">{message.category}</p>
        <h1 className="letter__title" tabIndex={-1}>{message.title}</h1>
        <div className="letter__message">
          {message.text.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={`${message.id}-${index}`} style={{ animationDelay: `${0.16 + index * 0.21}s` }}>{paragraph}</p>)}
        </div>
        <div className="letter__signoff"><span>Com carinho, de alguém que deseja o seu bem.</span><span className="letter__heart" aria-label="com amor">♥</span></div>
        <footer className="letter__brand"><span className="letter__brand-seal" aria-hidden="true">✳</span><span>Natal em Palavras<small>Pequenas palavras. Grandes sentimentos.</small></span></footer>
      </article>
      <div className="letter-actions" aria-label="Ações da sua mensagem">
        <div className="letter-actions__primary">
          <button className="button button--gold" type="button" onClick={onAnother}><span aria-hidden="true">↻</span> Outra mensagem</button>
          <button className="button button--outline" type="button" onClick={() => void share()}><span aria-hidden="true">↗</span> Compartilhar</button>
        </div>
        <div className="letter-actions__secondary">
          <button className="text-action" type="button" onClick={openWhatsApp}><span aria-hidden="true">◉</span> WhatsApp</button>
          <button className="text-action" type="button" onClick={() => void handleCopyMessage()}><span aria-hidden="true">▣</span> Copiar mensagem</button>
          <button className="text-action" type="button" onClick={() => void handleCardDownload()}><span aria-hidden="true">▧</span> Criar card</button>
          <button className="text-action" type="button" onClick={() => void handleCopyLink()}><span aria-hidden="true">⌁</span> Copiar link</button>
        </div>
        <p className="action-feedback" aria-live="polite" role="status">{feedback}</p>
      </div>
      <button className="restart-link" type="button" onClick={onRestart}>Voltar ao começo</button>
    </div>
  );
}

export default function App() {
  const [initialExperience] = useState(readSavedExperience);
  const [stage, setStage] = useState<Stage>(initialExperience.stage);
  const [currentMessage, setCurrentMessage] = useState<Message | null>(initialExperience.message);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try { sessionStorage.setItem('natal-em-palavras:stage', stage); }
    catch { /* A sessão continua sem persistência se o navegador não permitir armazenamento. */ }
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (stage !== 'welcome') {
      const frame = window.requestAnimationFrame(() => pageRef.current?.querySelector('h1')?.focus({ preventScroll: true }));
      return () => window.cancelAnimationFrame(frame);
    }
  }, [stage]);

  useEffect(() => {
    try {
      if (currentMessage) sessionStorage.setItem('natal-em-palavras:message', currentMessage.id);
      else sessionStorage.removeItem('natal-em-palavras:message');
    } catch { /* Armazenamento de sessão é apenas um aprimoramento. */ }
  }, [currentMessage]);

  const beginGift = () => setStage('gift');

  const selectMessage = () => {
    const next = pickMessage(messages, currentMessage?.id ?? null);
    setCurrentMessage(next);
  };

  const handleRestart = () => {
    try {
      sessionStorage.removeItem('natal-em-palavras:stage');
      sessionStorage.removeItem('natal-em-palavras:message');
    } catch { /* A experiência continua sem armazenamento. */ }
    setCurrentMessage(null);
    setStage('welcome');
  };

  const headingId = stage === 'welcome' ? 'welcome-title' : stage === 'gift' ? 'gift-title' : 'letter-title';

  return (
    <>
      <Scene />
      <header className="topbar">
        <Wordmark onHome={handleRestart} />
        <MusicToggle />
      </header>

      <main className="experience" id="inicio" ref={pageRef} aria-labelledby={headingId}>
        {stage === 'welcome' && (
          <section className="screen screen--welcome is-active" aria-labelledby="welcome-title">
            <ChristmasQuestion onContinue={beginGift} />
            <p className="scene-caption">UMA NOITE PARA GUARDAR <span>·</span> 25° 12′ S</p>
          </section>
        )}
        {stage === 'gift' && (
          <section className="screen screen--gift is-active" aria-labelledby="gift-title">
            <GiftBox onStart={selectMessage} onOpen={() => setStage('letter')} />
            <p className="scene-caption">UM PRESENTE FEITO DE PALAVRAS <span>·</span> PARA VOCÊ</p>
          </section>
        )}
        {stage === 'letter' && currentMessage && (
          <section className="screen screen--letter is-active" aria-labelledby="letter-title">
            <ChristmasLetter message={currentMessage} onAnother={selectMessage} onRestart={handleRestart} />
            <p className="scene-caption scene-caption--letter">GUARDE O QUE FEZ BEM <span>·</span> COMPARTILHE SE QUISER</p>
          </section>
        )}
      </main>
    </>
  );
}
