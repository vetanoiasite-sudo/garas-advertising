// The one call the landing page makes: POST /api/Clients on the SimpleProject API
// (D:\Projects\Others\Dot Net\SimpleProject), which stores the row in dbo.Clients and
// emails it to the sales inbox. Errors come back as RFC 7807 ProblemDetails.
import { API_BASE } from "./config";

export type Lead = {
  name: string;
  clinic: string;
  phone: string;
  email: string;
  /** City, number of doctors and the visitor's note, folded into one text. */
  message: string;
  /** Honeypot — must stay empty for real visitors. */
  website: string;
};

// The API's field names that differ from the form's.
const apiToForm: Record<string, string> = { organization: "clinic" };

export class ApiError extends Error {
  status: number;
  /** Field errors from ValidationProblemDetails: { formFieldName: [messages] }. */
  fieldErrors: Record<string, string[]>;

  constructor(status: number, problem: { title?: string; errors?: Record<string, string[]> } | null) {
    super(problem?.title || `Request failed (${status})`);
    this.status = status;
    this.fieldErrors = Object.fromEntries(
      Object.entries(problem?.errors ?? {}).map(([key, messages]) => {
        const name = key.replace(/^\$\./, "").replace(/^[A-Z]/, (ch) => ch.toLowerCase());
        return [apiToForm[name] ?? name, messages];
      }),
    );
  }
}

export async function sendLead(lead: Lead): Promise<void> {
  const body = {
    name: lead.name,
    organization: lead.clinic,
    phone: lead.phone,
    email: lead.email,
    solution: "clinics",
    message: lead.message || null,
    sourcePage: window.location.href.slice(0, 200),
    website: lead.website,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/Clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, null);
  }

  if (!response.ok) {
    let problem = null;
    try { problem = await response.json(); } catch { /* non-JSON error body */ }
    throw new ApiError(response.status, problem);
  }
}

/** Arabic-Indic digits → Latin, separators dropped, local "01…" → "+201…". */
export function normalizePhone(raw: string): string {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\d+]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  else if (/^0\d{10}$/.test(s)) s = "+20" + s.slice(1);
  else if (/^20\d{10}$/.test(s)) s = "+" + s;
  return s;
}

/** Same rule as the API: +20 followed by exactly ten digits. */
export const isEgyptianPhone = (normalized: string) => /^\+20\d{10}$/.test(normalized);
