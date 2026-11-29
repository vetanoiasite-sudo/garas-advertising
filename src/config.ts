/* Contact details shown on the page — the same WhatsApp, phone and email as the
 * school / transportation and photography landing pages.
 * Any value left empty is simply hidden (and its button is not shown). */
export const CONTACT = {
  /** International format, digits only, e.g. "201001234567" (used for WhatsApp). */
  whatsapp: "201221992000",
  /** Shown as-is and used for tel: links, e.g. "+20 100 123 4567". */
  phone: "+20 122 199 2000",
  email: "Info@vetanoia.com",
  facebook: "https://www.facebook.com/share/14pCtgquQSa",
  linkedin: "https://www.linkedin.com/company/vetanoia-solutions",
  /** Link to the live clinic app's login page, e.g. "https://app.example.com/ar/login". */
  appUrl: "",
};

/* The trial form posts to the shared SimpleProject API (POST /api/Clients), which
 * stores the request in dbo.Clients and emails it to the sales inbox.
 * Empty in development (Vite proxies /api — see vite.config.ts). Set VITE_API_URL at
 * build time when the site is hosted on a different origin than the API. */
export const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
