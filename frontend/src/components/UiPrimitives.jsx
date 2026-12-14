import { useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight, Code2 } from "lucide-react";

export function PageHeader({ title, subtitle, pageRef, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200 mb-5">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold text-slate-900">{title}</h1>
          {pageRef && (
            <span className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-xs font-mono text-slate-600">
              {pageRef}
            </span>
          )}
        </div>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, right, children, className = "" }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white shadow-2xs ${className}`}>
      {(title || right) && (
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
          <div>
            {title && <h2 className="text-sm font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

const BADGE_STYLES = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-rose-50 text-rose-700 border-rose-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({ tone = "slate", children }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium ${
        BADGE_STYLES[tone] || BADGE_STYLES.slate
      }`}
    >
      {children}
    </span>
  );
}

export function AlertBanner({ type = "info", title, message }) {
  if (!message && !title) return null;
  const styles =
    type === "error"
      ? "bg-rose-50 border-rose-200 text-rose-800"
      : type === "success"
      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
      : "bg-indigo-50 border-indigo-200 text-indigo-800";

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`rounded-md border px-3 py-2.5 text-xs flex items-start gap-2 ${styles}`}
    >
      {type === "error" ? (
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {message && <p className="mt-0.5 break-words">{message}</p>}
      </div>
    </div>
  );
}

export function JsonPreview({ title = "Raw API Response", data, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!data) return null;

  return (
    <div className="rounded-md border border-slate-200 bg-slate-900 text-slate-100 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
      >
        <span className="inline-flex items-center gap-1.5">
          <Code2 className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
          {title}
        </span>
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && (
        <pre className="p-3 text-xs font-mono overflow-x-auto max-h-80 border-t border-slate-800 text-emerald-300">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}

export const INPUT_CLS =
  "w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 hover:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500";

export const LABEL_CLS = "block text-xs font-medium text-slate-700 mb-1";

export const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";

export const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors";
