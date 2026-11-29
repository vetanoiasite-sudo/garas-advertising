import type { ReactNode } from "react";
import { CONTACT } from "../config";
import type { Copy } from "../i18n";
import TrialForm from "../components/TrialForm";

/* /contact — same layout as the garas-schools contact page: navy page hero, the
 * request form, and a side column with next steps, contact details and the
 * VETANOIA card. The form posts to the shared API (see src/api.ts). */
export default function Contact({ c }: { c: Copy }) {
  const p = c.contactPage;

  return (
    <>
      <section className="phero">
        <div className="hero-grid-lines" aria-hidden="true" />
        <div className="wrap">
          <div className="phero-inner">
            <span className="slide-tag"><i className="dot" /> {p.tag}</span>
            <h1>{p.title}</h1>
            <p className="phero-lead">{p.lead}</p>
          </div>
        </div>
      </section>

      <section className="section section-canvas" id="form">
        <div className="wrap contact-grid">
          <TrialForm c={c} />

          <aside className="contact-side">
            <div className="card">
              <h3>{p.afterTitle}</h3>
              <ul className="feature-list">
                {p.steps.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>

            {/* English and LTR on purpose: the values are Latin (numbers, email, links),
                and mixing them into Arabic text breaks alignment. */}
            <div className="card" dir="ltr" lang="en">
              <h3>Contact information</h3>
              <Line icon={icons.phone} label="Phone">
                {CONTACT.phone && <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a>}
              </Line>
              <Line icon={icons.whatsapp} label="WhatsApp">
                {CONTACT.whatsapp && <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener">{pretty(CONTACT.whatsapp)}</a>}
              </Line>
              <Line icon={icons.email} label="Email">
                {CONTACT.email && <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>}
              </Line>
              <Line icon={icons.facebook} label="Facebook">
                {CONTACT.facebook && <a href={CONTACT.facebook} target="_blank" rel="noopener">VETANOIA Solutions</a>}
              </Line>
              <Line icon={icons.linkedin} label="LinkedIn">
                {CONTACT.linkedin && <a href={CONTACT.linkedin} target="_blank" rel="noopener">VETANOIA Solutions</a>}
              </Line>
            </div>

            <div className="card navy">
              <h3>{p.vetanoiaTitle}</h3>
              <p>{p.vetanoiaText}</p>
              <img src={`${import.meta.env.BASE_URL}assets/vetanoia-white.png`} alt="VETANOIA Solutions" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Line({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="contact-line">
      {icon}
      <span><strong>{label}:</strong> {children}</span>
    </div>
  );
}

/** "201221992000" → "+20 122 199 2000" */
function pretty(digits: string) {
  const m = /^20(\d{3})(\d{3})(\d{4})$/.exec(digits);
  return m ? `+20 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`;
}

const stroke = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const icons = {
  phone: <svg {...stroke}><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" /></svg>,
  whatsapp: <svg {...stroke}><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.3-1.2z" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 01-2.7-2.7l.8-1-1-2z" /></svg>,
  email: <svg {...stroke}><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="M3 7l9 6 9-6" /></svg>,
  facebook: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H16.7V3.6A21 21 0 0014.3 3.5c-2.4 0-4 1.45-4 4.12V9.9H7.6V13h2.7v8z" /></svg>,
  linkedin: <svg {...stroke}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10.5v6M7.5 7.5v.01M12 16.5v-6M12 16.5v-3.5a2 2 0 014 0v3.5" /></svg>,
};
