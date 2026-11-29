import { useState, type FormEvent } from "react";
import { ApiError, isEgyptianPhone, normalizePhone, sendLead } from "../api";
import type { Copy } from "../i18n";

/* "Request a free trial" form. Submitting posts the request to the shared
 * SimpleProject API (same database and notification email as the school /
 * transportation and photography sites) — see src/api.ts. */
type Field = "name" | "clinic" | "phone" | "email" | "city";
type Status = "" | "sending" | "sent" | "failed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const empty = { name: "", clinic: "", phone: "", email: "", city: "", doctors: "", message: "", website: "" };

export default function TrialForm({ c }: { c: Copy }) {
  const f = c.form;
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("");

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (k in errors) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    const er: Partial<Record<Field, string>> = {};
    (["name", "clinic", "phone", "email"] as const).forEach((k) => { if (!values[k].trim()) er[k] = f.required; });
    const phone = normalizePhone(values.phone);
    if (values.phone.trim() && !isEgyptianPhone(phone)) er.phone = f.phoneInvalid;
    if (values.email.trim() && !EMAIL_RE.test(values.email.trim())) er.email = f.emailInvalid;
    setErrors(er);
    if (Object.keys(er).length) return;

    // The API has no columns for city / number of doctors, so they travel in the message.
    const message = [
      values.city.trim() && `${f.city}: ${values.city.trim()}`,
      values.doctors && `${f.doctors}: ${values.doctors}`,
      values.message.trim(),
    ].filter(Boolean).join("\n");

    setStatus("sending");
    try {
      await sendLead({
        name: values.name.trim(),
        clinic: values.clinic.trim(),
        phone,
        email: values.email.trim(),
        message,
        website: values.website,
      });
      setValues(empty);
      setStatus("sent");
    } catch (err) {
      // Show the API's field errors next to the matching inputs when it sends any.
      if (err instanceof ApiError && err.status === 400) {
        const fieldErrors: Partial<Record<Field, string>> = {};
        for (const [k, msgs] of Object.entries(err.fieldErrors)) {
          if (k in values && msgs[0]) fieldErrors[k as Field] = msgs[0];
        }
        if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); setStatus(""); return; }
      }
      setStatus("failed");
    }
  };

  const input = (k: Field, label: string, opts: { type?: string; required?: boolean; autoComplete?: string; dir?: string; placeholder?: string } = {}) => (
    <label className={`fld${errors[k] ? " bad" : ""}`}>
      <span>{label}{opts.required && <b aria-hidden="true"> *</b>}</span>
      <input
        type={opts.type ?? "text"} value={values[k]} onChange={set(k)} autoComplete={opts.autoComplete}
        dir={opts.dir} placeholder={opts.placeholder}
        aria-invalid={!!errors[k] || undefined} aria-required={opts.required || undefined}
      />
      {errors[k] && <em role="alert">{errors[k]}</em>}
    </label>
  );

  return (
    <form className="trial" onSubmit={submit} noValidate>
      <div className="trial-head">
        <h3>{f.title}</h3>
        <p>{f.lead}</p>
      </div>
      <div className="trial-grid">
        {input("name", f.name, { required: true, autoComplete: "name" })}
        {input("clinic", f.clinic, { required: true, autoComplete: "organization" })}
        {input("phone", f.phone, { required: true, type: "tel", autoComplete: "tel", dir: "ltr", placeholder: "01xx xxx xxxx" })}
        {input("email", f.email, { required: true, type: "email", autoComplete: "email", dir: "ltr" })}
        {input("city", f.city, { autoComplete: "address-level2" })}
        <div className="fld wide">
          <span>{f.doctors}</span>
          <div className="chips" role="radiogroup" aria-label={f.doctors}>
            {f.doctorsOptions.map((o) => (
              <button
                type="button" key={o} role="radio" aria-checked={values.doctors === o}
                className={`chip${values.doctors === o ? " on" : ""}`}
                onClick={() => setValues((v) => ({ ...v, doctors: v.doctors === o ? "" : o }))}
              >{o}</button>
            ))}
          </div>
        </div>
        <label className="fld wide">
          <span>{f.message}</span>
          <textarea rows={3} value={values.message} onChange={set("message")} maxLength={1800} />
        </label>
        {/* Honeypot: hidden from people, filled in by bots. Clipped in place rather than
            pushed off-screen: in an RTL page, an element at left:-9999px makes the page
            scrollable 9999px to the left and the browser can open it scrolled there. */}
        <input
          type="text" name="website" value={values.website} onChange={set("website")}
          tabIndex={-1} autoComplete="off" aria-hidden="true"
          style={{ position: "absolute", width: 1, height: 1, padding: 0, border: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", opacity: 0 }}
        />
      </div>
      <button type="submit" className="btn btn-primary trial-submit" disabled={status === "sending"} aria-busy={status === "sending"}>
        {status === "sending" ? f.sending : f.submit}
      </button>
      {(status === "sent" || status === "failed") && (
        <p className={`trial-status ${status}`} role="status">{status === "sent" ? f.sent : f.failed}</p>
      )}
    </form>
  );
}
