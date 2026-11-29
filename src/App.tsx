import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { copy, type Lang } from "./i18n";
import { CONTACT } from "./config";
import { BellGlyph, LogoTile } from "./components/Bell";
import TicketBoard from "./components/TicketBoard";
import Contact from "./pages/Contact";
import Footer from "./components/Footer";

/* Two pages, no router: /contact/ is its own HTML entry (contact/index.html), so any
 * static host — IIS included — serves it without rewrite rules. */
// BASE is "/" normally and "/garas-advertising/" on GitHub Pages (set at build
// time, see vite.config.ts), so every link and image works under either.
const BASE = import.meta.env.BASE_URL;
const CONTACT_PATH = `${BASE}contact/`;
const isContactPage = /^contact(\/(index\.html)?)?$/.test(window.location.pathname.slice(BASE.length));

const LANG_KEY = "garas-landing-lang";

function readLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

/** Fades/slides children in the first time they scroll into view. */
function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal${shown ? " in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

const featureIcon: Record<string, ReactNode> = {
  booking: <path d="M4 5h16v14H4zM4 10h16M9 5v14M14 5v14" />,
  schedule: <path d="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M8.5 14h2M13.5 14h2M8.5 17h2" />,
  treasury: <path d="M3 8h18v11H3zM3 8l2-4h14l2 4M12 11.5v4M10 13.5h4" />,
  patients: <path d="M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />,
  reports: <path d="M6 3h9l4 4v14H6zM15 3v4h4M9 17v-3M12 17v-6M15 17v-4" />,
  weekly: <path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M7 14h3M11 14h3M15 14h2M7 17h3" />,
  doctors: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  settings: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />,
};

/* Real screenshots of the clinic app for each feature (public/assets/features),
 * always shown COMPLETE — never cropped or zoomed. A feature with two screens lays
 * them out as a "pair" (side by side: two dialogs) or a "stack" (one above the
 * other: two wide screens). The enlarge view shows the same images, bigger. */
const SHOT = `${BASE}assets/features/`;
type Shot = { images: string[]; layout?: "pair" | "stack" | "lead-pair"; portrait?: boolean };
/* Screens that also exist as a 1200px-wide copy (name-1200.webp): the timeline
 * loads that one, and the browser only fetches the full 2000px original on
 * high-density screens or in the enlarge view. */
const HAS_1200 = new Set(["weekly-schedule", "patient-history", "treasury", "doctor-earnings", "doctors-dashboard",
  "booking-reports", "clinic-booking", "doctor-schedule"]);
/* Each screenshot's real pixel size, so the browser reserves its space before
 * the file arrives (no jumping, and a placeholder shows while it loads). */
const DIMS: Record<string, [number, number]> = {
  "clinic-booking": [2000, 890], "booking-number": [912, 629], "booking-form": [912, 1035],
  "doctor-schedule": [2000, 1146], "weekly-schedule": [2000, 1146], "patient-history": [1696, 831],
  "treasury": [2000, 1146], "booking-reports": [2000, 1146], "doctor-earnings": [2000, 1146],
  "doctors-dashboard": [2000, 585], "settings": [1085, 1787],
};
function shotSrc(name: string) {
  const base = name.replace(/\.webp$/, "");
  const [width, height] = DIMS[base] ?? [];
  return HAS_1200.has(base)
    ? { src: `${SHOT}${base}-1200.webp`, srcSet: `${SHOT}${base}-1200.webp 1200w, ${SHOT}${base}.webp 2000w`, width, height }
    : { src: SHOT + name, width, height };
}
const featureShot: Record<string, Shot> = {
  booking: { images: ["clinic-booking.webp", "booking-number.webp", "booking-form.webp"], layout: "lead-pair" },
  schedule: { images: ["doctor-schedule.webp"] },
  weekly: { images: ["weekly-schedule.webp"] },
  patients: { images: ["patient-history.webp"] },
  treasury: { images: ["treasury.webp"] },
  reports: { images: ["booking-reports.webp"] },
  doctors: { images: ["doctor-earnings.webp", "doctors-dashboard.webp"], layout: "stack" },
  settings: { images: ["settings.webp"], portrait: true },
};
/* One accent per timeline step, taken from the VETANOIA "g" mark's colours. */
const TONES = ["var(--blue)", "var(--orange)", "var(--teal)", "var(--coral)", "var(--cyan)", "var(--amber)", "var(--green)", "var(--navy)"];

/** Full-size view of a feature's screenshot(s); Esc or a click outside closes it. */
function Lightbox({ images, alt, closeLabel, zoomInLabel, zoomOutLabel, onClose }: { images: string[]; alt: string; closeLabel: string; zoomInLabel: string; zoomOutLabel: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  // Two views: "fit" shows the whole screen; "full" shows it at its real
  // pixel size (2000px) so the app's text is readable — scroll/pan to move
  // around. Pinch-zoom on phones works in either view.
  const [full, setFull] = useState(false);
  return (
    <div className={`lightbox${full ? " full" : ""}`} role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button ref={closeRef} className="lightbox-close" aria-label={closeLabel} onClick={onClose}>×</button>
      <div className="lightbox-imgs" onClick={(e) => e.stopPropagation()}>
        {images.map((src) => (
          <img key={src} src={SHOT + src} alt={alt} onClick={() => setFull((v) => !v)} title={full ? zoomOutLabel : zoomInLabel} />
        ))}
      </div>
      <button type="button" className="lightbox-zoom" onClick={(e) => { e.stopPropagation(); setFull((v) => !v); }}>
        {full ? zoomOutLabel : zoomInLabel}
      </button>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readLang);
  const c = copy[lang];
  const ar = lang === "ar";
  const [zoom, setZoom] = useState<string | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);

  // Timeline progress: fill the centre line down to ~60% of the viewport and
  // light up each dot the line has reached. Written straight to the DOM (a CSS
  // variable + data attribute) so scrolling never re-renders React.
  const timelineRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mark = window.innerHeight * 0.6;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      el.style.setProperty("--progress", p.toFixed(4));
      el.querySelectorAll<HTMLElement>(".tl-dot").forEach((d) => {
        const b = d.getBoundingClientRect();
        d.dataset.on = String(b.top + b.height / 2 <= mark);
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [isContactPage]);
  const zoomed = zoom ? c.features.items.find((f) => f.k === zoom) : undefined;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ar ? "rtl" : "ltr";
    const base = ar ? "VETANOIA Solutions — نظام إدارة العيادات والحجوزات" : "VETANOIA Solutions — clinic & booking management";
    document.title = isContactPage ? `${c.nav.contact} | ${base}` : base;
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* private mode: ignore */ }
  }, [lang, ar, c]);

  const contactLinks = [
    CONTACT.whatsapp && { href: `https://wa.me/${CONTACT.whatsapp}`, label: c.contact.whatsapp },
    CONTACT.phone && { href: `tel:${CONTACT.phone.replace(/\s/g, "")}`, label: c.contact.phone, value: CONTACT.phone },
    CONTACT.email && { href: `mailto:${CONTACT.email}`, label: c.contact.email, value: CONTACT.email },
  ].filter(Boolean) as { href: string; label: string; value?: string }[];

  const t = c.treasury;
  const fees = t.rows.reduce((s, r) => s + Number(r[1]), 0);
  const opening = 500;
  const total = opening + fees;
  // Section links point back to the home page when we are on /contact/.
  const home = isContactPage ? BASE : "";
  const num = (n: number) => (ar ? n.toLocaleString("ar-EG") : n.toLocaleString("en-US"));

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href={isContactPage ? BASE : "#top"} className="brand" aria-label={c.brand}>
            <LogoTile size={42} />
            <span className="brand-name">{c.brand}</span>
          </a>
          <nav className="nav-links" aria-label="primary">
            <a href={`${home}#features`}>{c.nav.features}</a>
            <a href={`${home}#treasury`}>{c.nav.treasury}</a>
            <a href={`${home}#patients`}>{c.nav.patients}</a>
            <a href={`${home}#how`}>{c.nav.how}</a>
            <a href={CONTACT_PATH} aria-current={isContactPage ? "page" : undefined}>{c.nav.contact}</a>
          </nav>
          <div className="nav-actions">
            <button className="lang" onClick={() => setLang(ar ? "en" : "ar")}>{c.langToggle}</button>
            <a className="btn btn-primary btn-sm" href={CONTACT_PATH}>{c.cta}</a>
          </div>
        </div>
      </header>

      {isContactPage ? <main id="top"><Contact c={c} /></main> : (
      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="hero-rings" aria-hidden="true"><span /><span /><span /></div>
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="kicker rise" style={{ animationDelay: "60ms" }}><BellGlyph size={14} /> {c.hero.kicker}</div>
              <h1 className="display">
                <span className="rise" style={{ animationDelay: "140ms" }}>{c.hero.title1}</span>
                <span className="rise" style={{ animationDelay: "240ms" }}>{c.hero.title2}</span>
                <span className="rise gold" style={{ animationDelay: "340ms" }}>{c.hero.title3}</span>
              </h1>
              <p className="lead rise" style={{ animationDelay: "440ms" }}>{c.hero.lead}</p>
              <div className="hero-ctas rise" style={{ animationDelay: "540ms" }}>
                <a className="btn btn-primary" href={CONTACT_PATH}>{c.cta}</a>
                {CONTACT.appUrl
                  ? <a className="btn btn-ghost" href={CONTACT.appUrl}>{c.ctaApp}</a>
                  : <a className="btn btn-ghost" href="#features">{c.nav.features}</a>}
              </div>
              <div className="hero-note rise" style={{ animationDelay: "640ms" }}>{c.hero.note}</div>
            </div>
            <div className="hero-visual rise" style={{ animationDelay: "300ms" }}>
              <TicketBoard c={c} lang={lang} />
            </div>
          </div>
        </section>


        {/* FEATURES */}
        <section id="features" className="section">
          <div className="wrap">
            <Reveal><div className="kicker dark">{c.features.kicker}</div></Reveal>
            <Reveal delay={80}><h2 className="h2">{c.features.title}</h2></Reveal>
            {/* Timeline: a line down the middle, one dot per feature, text and
                screenshot alternating sides. The line fills in as you scroll. */}
            <ol className="timeline" ref={timelineRef}>
              {c.features.items.map((f, i) => {
                const shot = featureShot[f.k];
                return (
                  <li key={f.k} className={`tl-item${i % 2 ? " flip" : ""}`} style={{ "--tone": TONES[i % TONES.length] } as CSSProperties}>
                    <span className="tl-dot" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        {featureIcon[f.k]}
                      </svg>
                    </span>
                    <Reveal className="tl-text">
                      <span className="tl-no">{ar ? num(i + 1) : String(i + 1).padStart(2, "0")}</span>
                      <h3>{f.t}</h3>
                      <p>{f.d}</p>
                      <button type="button" className="tl-more" onClick={() => setZoom(f.k)}>
                        {ar ? "شوف الشاشة" : "See the screen"}
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8M10.5 7.8v5.4M7.8 10.5h5.4" /></svg>
                      </button>
                    </Reveal>
                    <div className="tl-media">
                      <button
                        type="button" className={`shot${shot.layout ? ` ${shot.layout}` : ""}${shot.portrait ? " portrait" : ""}`}
                        aria-label={`${ar ? "تكبير الصورة" : "Enlarge"}: ${f.alt}`}
                        onClick={() => setZoom(f.k)}
                      >
                        <span className="shot-imgs">
                          {shot.images.map((src, j) => (
                            <img key={src} {...shotSrc(src)} sizes="(max-width: 860px) 100vw, 780px" alt={j === 0 ? f.alt : ""} loading="lazy" decoding="async" />
                          ))}
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
            {zoomed && (
              <Lightbox
                images={featureShot[zoomed.k].images}
                alt={zoomed.alt} closeLabel={ar ? "إغلاق" : "Close"} onClose={closeZoom}
                zoomInLabel={ar ? "كبّر للحجم الحقيقي" : "View at full size"} zoomOutLabel={ar ? "اعرض الشاشة كلها" : "Fit to screen"}
              />
            )}
          </div>
        </section>

        {/* TREASURY */}
        <section id="treasury" className="section section-ink">
          <div className="wrap split">
            <div>
              <Reveal><div className="kicker">{t.kicker}</div></Reveal>
              <Reveal delay={80}><h2 className="h2 light">{t.title}</h2></Reveal>
              <Reveal delay={160}><p className="lead light">{t.lead}</p></Reveal>
            </div>
            <Reveal delay={120}>
              <div className="receipt">
                <div className="receipt-row strong"><span>{t.opening}</span><span>{num(opening)} {t.currency}</span></div>
                <div className="receipt-sep" />
                {t.rows.map(([label, amount], i) => (
                  <div className="receipt-row" key={i}><span>{label}</span><span>+ {num(Number(amount))}</span></div>
                ))}
                <div className="receipt-row muted"><span>{t.fees}</span><span>{num(fees)} {t.currency}</span></div>
                <div className="receipt-sep dashed" />
                <div className="receipt-total"><span>{t.total}</span><b>{num(total)} <small>{t.currency}</small></b></div>
                <div className="receipt-foot">
                  <div><span>{t.closing}</span><b>{num(total)}</b></div>
                  <div className="ok"><span>{t.diff}</span><b>{num(0)}</b></div>
                </div>
                <div className="receipt-teeth" aria-hidden="true" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* PATIENTS */}
        <section id="patients" className="section">
          <div className="wrap split reverse">
            <div>
              <Reveal><div className="kicker dark">{c.patients.kicker}</div></Reveal>
              <Reveal delay={80}><h2 className="h2">{c.patients.title}</h2></Reveal>
              <Reveal delay={160}><p className="lead">{c.patients.lead}</p></Reveal>
            </div>
            <Reveal delay={120}>
              <div className="record">
                <div className="record-head">
                  <span className="avatar" aria-hidden="true">{c.patients.name.slice(0, 1)}</span>
                  <b>{c.patients.name}</b>
                </div>
                <div className="record-stats">
                  {c.patients.stats.map(([k, v]) => (
                    <div key={k}><span>{k}</span><b>{v}</b></div>
                  ))}
                </div>
                <div className="record-list">
                  {c.patients.visits.map((v, i) => (
                    <div className="record-row" key={i}>
                      <span className="when">{v[0]}</span>
                      <span className="who">{v[1]}</span>
                      <span className="tag">{v[2]}</span>
                      <span className={`kind${i === 1 ? " alt" : ""}`}>{v[3]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="section section-cream">
          <div className="wrap">
            <Reveal><div className="kicker dark">{c.how.kicker}</div></Reveal>
            <Reveal delay={80}><h2 className="h2">{c.how.title}</h2></Reveal>
            <ol className="steps">
              {c.how.steps.map((s, i) => (
                <Reveal key={i} delay={i * 110}>
                  <li className="step">
                    <span className="step-no">{num(i + 1)}</span>
                    <h3>{s.t}</h3>
                    <p>{s.d}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="cta">
          <div className="hero-rings small" aria-hidden="true"><span /><span /><span /></div>
          <div className="wrap cta-inner">
            <Reveal><span className="cta-bell"><BellGlyph size={44} color="var(--ink)" /></span></Reveal>
            <Reveal delay={60}><div className="kicker">{c.contact.kicker}</div></Reveal>
            <Reveal delay={120}><h2 className="display small">{c.contact.title}</h2></Reveal>
            <Reveal delay={180}><p className="lead light">{c.contact.lead}</p></Reveal>
            <Reveal delay={240}>
              <div className="cta-links">
                <a className="btn btn-primary" href={CONTACT_PATH}>{c.contactPage.formLink}</a>
                {contactLinks.map((l) => (
                  <a key={l.href} className="btn btn-ghost" href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    {l.label}
                    {/* Isolated LTR: inside Arabic text "+20 122 199 2000" would otherwise reorder to "2000 199 122 20+". */}
                    {l.value && <> · <bdi dir="ltr">{l.value}</bdi></>}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      )}

      <Footer c={c} home={home} contactPath={CONTACT_PATH} />
    </>
  );
}
