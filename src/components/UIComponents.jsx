// ============================================================
//  ShopAI — Reusable UI Components
// ============================================================

import { useState, useRef } from 'react';

/* ----------------------------------------------------------
   Toggle Switch
   ---------------------------------------------------------- */
export function Toggle({ checked, onChange, label, id }) {
  const inputId = id || `toggle-${Math.random().toString(36).slice(2)}`;
  return (
    <div className="toggle-wrapper">
      <label className="toggle" htmlFor={inputId}>
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
        />
        <div className="toggle-track" />
        <div className="toggle-thumb" />
      </label>
      {label && (
        <label className="toggle-label" htmlFor={inputId}>{label}</label>
      )}
    </div>
  );
}

/* ----------------------------------------------------------
   Badge
   ---------------------------------------------------------- */
export function Badge({ children, variant = 'gray', dot = false }) {
  return (
    <span className={`badge badge-${variant}`}>
      {dot && (
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: 'currentColor', display: 'inline-block',
        }} />
      )}
      {children}
    </span>
  );
}

/* ----------------------------------------------------------
   Spinner
   ---------------------------------------------------------- */
export function Spinner({ size = 14 }) {
  return (
    <span
      className="spinner"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}

/* ----------------------------------------------------------
   Button
   ---------------------------------------------------------- */
export function Button({
  children,
  variant = 'ghost',
  size = 'md',
  full = false,
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  style,
}) {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${sizeClass} ${full ? 'btn-full' : ''}`}
      disabled={disabled || loading}
      onClick={onClick}
      style={style}
    >
      {loading ? <Spinner size={12} /> : null}
      {children}
    </button>
  );
}

/* ----------------------------------------------------------
   Alert
   ---------------------------------------------------------- */
export function Alert({ children, type = 'info', onClose }) {
  const icons = { success: '✓', warn: '⚠', error: '✗', info: 'ℹ' };
  return (
    <div className={`alert alert-${type}`} role="alert">
      <span className="alert-icon">{icons[type]}</span>
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'currentColor', fontSize: 14, opacity: 0.7,
            padding: '0 0 0 8px', flexShrink: 0,
          }}
        >✕</button>
      )}
    </div>
  );
}

/* ----------------------------------------------------------
   Tabs
   ---------------------------------------------------------- */
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs-bar" role="tablist">
      {tabs.map(tab => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          className={`tab-btn ${active === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------
   Card
   ---------------------------------------------------------- */
export function Card({ children, title, action, size = 'md', style, className = '' }) {
  const sizeClass = size === 'sm' ? 'card-sm' : size === 'lg' ? 'card-lg' : '';
  return (
    <div className={`card ${sizeClass} ${className} fade-in`} style={style}>
      {(title || action) && (
        <div className="card-header">
          {title && <div className="card-title">{title}</div>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

/* ----------------------------------------------------------
   Stat Card
   ---------------------------------------------------------- */
export function StatCard({ icon, label, value, delta, deltaUp = true }) {
  return (
    <div className="stat-card fade-in">
      {icon && <div className="stat-icon">{icon}</div>}
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {delta && (
        <div className={`stat-delta ${deltaUp ? 'delta-up' : 'delta-down'}`}>
          {deltaUp ? '↑' : '↓'} {delta}
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------
   Bar Chart (pure CSS/HTML)
   ---------------------------------------------------------- */
export function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div className="bar-chart-wrap">
      {data.map((d, i) => (
        <div key={i} className="bar-col">
          <div
            className="bar-fill"
            style={{ height: `${Math.round((d.value / max) * 100)}%` }}
            title={`${d.label}: ${d.value}`}
          />
          <div className="bar-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------
   Progress Bar
   ---------------------------------------------------------- */
export function ProgressBar({ value, max = 100, label }) {
  const pct = Math.round(clamp((value / max) * 100, 0, 100));
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text3)' }}>{label}</span>
          <span style={{ fontSize: 12, color: 'var(--text2)' }}>{pct}%</span>
        </div>
      )}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }

/* ----------------------------------------------------------
   Empty State
   ---------------------------------------------------------- */
export function EmptyState({ icon = '📦', title, subtitle, action }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '48px 24px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-head)', fontSize: 16, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.5, maxWidth: 280 }}>
          {subtitle}
        </div>
      )}
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}

/* ----------------------------------------------------------
   Divider
   ---------------------------------------------------------- */
export function Divider({ label }) {
  if (!label) return <div className="divider" />;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
      <div className="divider" style={{ flex: 1, margin: 0 }} />
      <span style={{ fontSize: 11, color: 'var(--text4)', whiteSpace: 'nowrap' }}>{label}</span>
      <div className="divider" style={{ flex: 1, margin: 0 }} />
    </div>
  );
}

/* ----------------------------------------------------------
   Code Block with copy
   ---------------------------------------------------------- */
export function CodeBlock({ code, language = 'js' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ position: 'relative' }}>
      <pre className="code-block">{code}</pre>
      <button
        className="btn btn-ghost btn-sm"
        style={{ position: 'absolute', top: 8, right: 8 }}
        onClick={handleCopy}
      >
        {copied ? '✓ Copied' : '⎘ Copy'}
      </button>
    </div>
  );
}

/* ----------------------------------------------------------
   Color Swatch Picker
   ---------------------------------------------------------- */
export function ColorPicker({ colors, selected, onChange }) {
  return (
    <div className="color-swatches">
      {colors.map(c => (
        <div
          key={c}
          className={`color-swatch ${selected === c ? 'selected' : ''}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
          title={c}
        />
      ))}
      <input
        type="color"
        value={selected}
        onChange={e => onChange(e.target.value)}
        style={{
          width: 26, height: 26, borderRadius: 4, cursor: 'pointer',
          border: '1px solid var(--border2)', background: 'none', padding: 0,
        }}
        title="Custom color"
      />
    </div>
  );
}

/* ----------------------------------------------------------
   Position Picker (for widget placement)
   ---------------------------------------------------------- */
export function PositionPicker({ value, onChange }) {
  const options = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];
  return (
    <div className="position-grid">
      {options.map(pos => (
        <button
          key={pos}
          className={`position-option ${value === pos ? 'selected' : ''}`}
          onClick={() => onChange(pos)}
        >
          {pos}
        </button>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------
   Typing Indicator (for AI chat)
   ---------------------------------------------------------- */
export function TypingIndicator() {
  return (
    <div className="chat-msg-bot" style={{ padding: '6px 14px', width: 60 }}>
      <div className="typing-dots">
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  );
}
