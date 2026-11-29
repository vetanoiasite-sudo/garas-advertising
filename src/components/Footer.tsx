import { CONTACT } from "../config";
import type { Copy } from "../i18n";
import { LogoTile } from "./Bell";

/** Sister products, each on its own site. A missing label uses the translated one. */
const OTHER_PRODUCTS: { href: string; label?: string }[] = [
  { href: "https://school.garassolutions.com/", label: "GARAS Trans. for Schools" },
  { href: "https://bus.garassolutions.com/", label: "GARAS Trans. for Business" },
  { href: "https://marinaqatar.garassolutions.com/" },
];

/* Same structure as the garas-schools footer: brand + blurb, products, site links,
 * the VETANOIA company card, and a bottom bar with the copyright. */
export default function Footer({ c, home, contactPath }: { c: Copy; home: string; contactPath: string }) {
  const f = c.footer;

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href={home || "#top"}>
              <LogoTile size={48} />
              <span className="brand-text">
                <span className="brand-name">{c.brand}</span>
                <span className="brand-sub">{f.productName}</span>
              </span>
            </a>
            <p>{f.blurb}</p>
          </div>

          <div className="footer-col">
            <h4>{f.products}</h4>
            <ul>
              <li><a href={home || "#top"}>{f.productName}</a></li>
              {OTHER_PRODUCTS.map((p) => (
                <li key={p.href}><a href={p.href} target="_blank" rel="noopener">{p.label ?? f.marina}</a></li>
              ))}
              {CONTACT.appUrl && <li><a href={CONTACT.appUrl}>{c.ctaApp}</a></li>}
            </ul>
          </div>

          <div className="footer-col">
            <h4>{f.siteLinks}</h4>
            <ul>
              <li><a href={`${home}#features`}>{c.nav.features}</a></li>
              <li><a href={`${home}#treasury`}>{c.nav.treasury}</a></li>
              <li><a href={`${home}#patients`}>{c.nav.patients}</a></li>
              <li><a href={`${home}#how`}>{c.nav.how}</a></li>
              <li><a href={contactPath}>{c.nav.contact}</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>{f.company}</h4>
            <div className="footer-vetanoia">
              <img src={`${import.meta.env.BASE_URL}assets/vetanoia-white.png`} alt="VETANOIA Solutions" />
              <span>{f.madeBy}<br />VETANOIA Solutions</span>
            </div>
            <ul>
              <li><a href={contactPath}>{c.cta}</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VETANOIA Solutions. {f.rights}</span>
          <span>{f.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
