// Small shared UI parts so every page looks the same.

// The page name is already in the top bar; this shows the description and page actions.
export function PageHeader({ subtitle, actions }) {
  if (!subtitle && !actions) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      {actions && <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{actions}</div>}
    </div>
  );
}

// fill: the content takes the space the card has without affecting its size (for charts).
export function Card({ title, subtitle, actions, className = "", bodyClassName = "", fill = false, children }) {
  return (
    <section className={`bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 pt-3 pb-2 shrink-0">
          <div className="min-w-0">
            {title && <h3 className="text-sm font-semibold text-slate-800 truncate">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
        </header>
      )}
      {fill ? (
        <div className={`relative flex-1 min-h-0 ${bodyClassName}`}>
          <div className={`absolute inset-x-4 bottom-4 ${title || actions ? "top-0" : "top-4"}`}>{children}</div>
        </div>
      ) : (
        <div className={`px-4 pb-4 ${title || actions ? "" : "pt-4"} flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
      )}
    </section>
  );
}

const TONES = {
  blue: "bg-blue-50 text-blue-600",
  cyan: "bg-cyan-50 text-cyan-600",
  violet: "bg-violet-50 text-violet-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  slate: "bg-slate-100 text-slate-600",
};

export function StatCard({ icon: Icon, label, value, unit, hint, tone = "blue" }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 flex items-center gap-3 min-w-0">
      {Icon && (
        <div className={`w-10 h-10 rounded-lg grid place-items-center shrink-0 ${TONES[tone]}`}>
          <Icon className="text-xl" />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-xs text-slate-500 truncate">{label}</div>
        <div className="text-xl font-bold text-slate-900 leading-tight">
          {value} {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
        </div>
        {hint && <div className="text-[0.6875rem] text-slate-400 truncate">{hint}</div>}
      </div>
    </div>
  );
}

const BUTTONS = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 border-blue-600",
  secondary: "bg-white text-slate-700 hover:bg-slate-50 border-slate-300",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100 border-transparent",
};

export function Button({ variant = "secondary", icon: Icon, children, className = "", ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${BUTTONS[variant]} ${className}`}
    >
      {Icon && <Icon className="text-base" />}
      {children}
    </button>
  );
}

// Segmented control: options [{ value, label }]
export function Segmented({ options, value, onChange, size = "sm" }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-md font-semibold transition ${size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} ${
            value === o.value ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StatusBadge({ status }) {
  const ok = status === "ONLINE";
  const waiting = status === "WAITING";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[0.6875rem] font-semibold ${ok ? "bg-green-50 text-green-700" : waiting ? "bg-slate-100 text-slate-600" : "bg-red-50 text-red-700"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-green-500" : waiting ? "bg-slate-400" : "bg-red-500"}`} />
      {status || "OFFLINE"}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 text-slate-500">
      {Icon && <Icon className="text-4xl text-slate-300 mb-3" />}
      <div className="font-semibold text-slate-700">{title}</div>
      {text && <div className="text-sm mt-1 max-w-sm">{text}</div>}
    </div>
  );
}

export function Notice({ tone = "amber", children }) {
  const cls = tone === "red" ? "bg-red-50 text-red-700 border-red-200" : "bg-amber-50 text-amber-800 border-amber-200";
  return <div className={`rounded-lg border px-3 py-2 text-sm ${cls}`}>{children}</div>;
}
