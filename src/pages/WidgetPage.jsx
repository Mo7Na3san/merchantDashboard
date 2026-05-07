// ============================================================
//  ShopAI — Widget Settings Page
// ============================================================

import { useState } from 'react';
import { Card, Toggle, Button, CodeBlock, ColorPicker, PositionPicker, Alert } from '../components/UIComponents.jsx';
import { LANGUAGES, ACCENT_COLORS } from '../data/mockData.js';
import { generateEmbedCode } from '../utils/businessLogic.js';
import { useAsyncAction } from '../hooks/useHooks.js';

/* ----------------------------------------------------------
   Widget Live Preview
   ---------------------------------------------------------- */
function WidgetPreview({ config }) {
  const { position, theme, accentColor, welcomeMsg, enabled } = config;

  const isRight  = position.includes('right');
  const isBottom = position.includes('bottom');

  const fabStyle = {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: '50%',
    background: accentColor,
    boxShadow: `0 4px 20px ${accentColor}66`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    cursor: 'pointer',
    transition: 'all 0.2s',
    [isRight  ? 'right'  : 'left' ]: 18,
    [isBottom ? 'bottom' : 'top'  ]: 18,
  };

  const chatBg     = theme === 'dark'  ? 'rgba(20,20,40,0.95)'    : 'rgba(255,255,255,0.95)';
  const chatText   = theme === 'dark'  ? '#eeeeff'                 : '#111';
  const botBubble  = theme === 'dark'
    ? { background: `${accentColor}18`, border: `1px solid ${accentColor}33`, color: '#eeeeff' }
    : { background: '#f0f0ff', border: `1px solid ${accentColor}44`, color: '#111' };

  return (
    <div className="widget-preview-container" style={{ minHeight: 400 }}>
      {/* Fake store page */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
          Your store page
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
          {[1,2,3].map(i => (
            <div key={i} style={{
              flex: 1, height: 60, borderRadius: 8,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
            }} />
          ))}
        </div>
      </div>

      {/* Chat window */}
      {enabled && (
        <div style={{
          background: chatBg,
          borderRadius: 14,
          padding: '14px',
          maxWidth: '70%',
          border: `1px solid ${accentColor}33`,
        }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${accentColor}22` }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: accentColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✦</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: chatText }}>ShopAI Assistant</div>
            <div style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--green)' }}>● Online</div>
          </div>

          {/* Messages */}
          <div style={{ ...botBubble, borderRadius: '10px 10px 10px 3px', padding: '8px 12px', fontSize: 12, marginBottom: 8, lineHeight: 1.5 }}>
            {welcomeMsg}
          </div>
          <div style={{ background: accentColor, borderRadius: '10px 10px 3px 10px', padding: '8px 12px', fontSize: 12, color: '#fff', marginLeft: 'auto', maxWidth: '80%', marginBottom: 8 }}>
            I need wireless earbuds!
          </div>
          <div style={{ ...botBubble, borderRadius: '10px 10px 10px 3px', padding: '8px 12px', fontSize: 12, lineHeight: 1.5 }}>
            Great choice! The Wireless Earbuds Pro X ($79.99) has HD audio and 24h battery. In stock!
          </div>
        </div>
      )}

      {/* FAB */}
      {enabled && (
        <div style={fabStyle}>💬</div>
      )}

      {!enabled && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)',
          borderRadius: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(2px)',
        }}>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Widget is disabled</div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------
   Widget Settings Page
   ---------------------------------------------------------- */
export default function WidgetPage() {
  const [config, setConfig] = useState({
    enabled:      true,
    position:     'bottom-right',
    theme:        'dark',
    accentColor:  '#7c6cfa',
    welcomeMsg:   "Hi! I'm your shopping assistant 👋 How can I help today?",
    language:     'en',
    storeId:      'store-zara-001',
    apiKey:       'sk-shopai-xxxxxxxxxxxxxxxxxxxx',
  });

  const set = (key) => (val) => setConfig(prev => ({ ...prev, [key]: val }));
  const { loading, success, error, run } = useAsyncAction();

  const embedCode = generateEmbedCode(config);

  const handleSave = () => run(async () => {
    await new Promise(r => setTimeout(r, 1200));
  });

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Widget Settings</h1>
        <p className="page-subtitle">
          Customize how the AI shopping assistant looks and behaves on your store.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Enable / Disable */}
          <Card title="◉ Widget status">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Toggle
                checked={config.enabled}
                onChange={set('enabled')}
                label={config.enabled ? 'Widget is enabled' : 'Widget is disabled'}
              />
              {config.enabled && (
                <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
                  ● Live on store
                </span>
              )}
            </div>
          </Card>

          {/* Appearance */}
          <Card title="🎨 Appearance">
            <div className="form-group">
              <label className="form-label">Position</label>
              <PositionPicker value={config.position} onChange={set('position')} />
            </div>

            <div className="form-group">
              <label className="form-label">Theme</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['dark', 'light'].map(t => (
                  <button
                    key={t}
                    onClick={() => set('theme')(t)}
                    style={{
                      flex: 1, padding: '9px', borderRadius: 8,
                      border: `1px solid ${config.theme === t ? 'var(--accent)' : 'var(--border)'}`,
                      background: config.theme === t ? 'var(--accent-glow)' : 'transparent',
                      cursor: 'pointer', fontSize: 13,
                      color: config.theme === t ? 'var(--accent)' : 'var(--text3)',
                      fontFamily: 'var(--font-body)',
                      textTransform: 'capitalize',
                      transition: 'all 0.15s',
                    }}
                  >
                    {t === 'dark' ? '🌙' : '☀️'} {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Accent color</label>
              <ColorPicker
                colors={ACCENT_COLORS}
                selected={config.accentColor}
                onChange={set('accentColor')}
              />
            </div>
          </Card>

          {/* Behavior */}
          <Card title="💬 Behavior">
            <div className="form-group">
              <label className="form-label">Welcome message</label>
              <textarea
                className="form-textarea"
                value={config.welcomeMsg}
                onChange={e => set('welcomeMsg')(e.target.value)}
                rows={2}
                maxLength={200}
              />
              <div className="form-hint">{config.welcomeMsg.length} / 200 characters</div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Language</label>
              <select
                className="form-select"
                value={config.language}
                onChange={e => set('language')(e.target.value)}
              >
                {LANGUAGES.map(l => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          </Card>

          {/* Save */}
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="primary" onClick={handleSave} loading={loading} full>
              {success ? '✓ Settings saved' : 'Save settings'}
            </Button>
          </div>

          {success && <Alert type="success">Widget configuration saved and deployed.</Alert>}
          {error && <Alert type="error">{error}</Alert>}

          {/* Embed code */}
          <Card title="⎘ Embed code">
            <CodeBlock code={embedCode} />
            <p className="form-hint" style={{ marginTop: 10 }}>
              Add this snippet just before the closing{' '}
              <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent3)' }}>
                {'</body>'}
              </code>{' '}
              tag on your website.
            </p>
          </Card>
        </div>

        {/* Right: Live preview */}
        <div style={{ position: 'sticky', top: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 12 }}>🖥 Live Preview</div>
            <WidgetPreview config={config} />
          </div>

          {/* API key */}
          <Card title="🔑 Integration details" size="sm">
            <div className="form-group">
              <label className="form-label">Store ID</label>
              <input className="form-input" readOnly value={config.storeId} style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">API Key</label>
              <input className="form-input" readOnly value={config.apiKey} type="password" style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }} />
              <div className="form-hint">Keep this key secret. Rotate it in Security settings.</div>
            </div>
          </Card>

          {/* Stats */}
          <Card title="📈 Widget stats" size="sm">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Impressions',      value: '4,821' },
                { label: 'Conversations',    value: '891'   },
                { label: 'Products clicked', value: '2,104' },
                { label: 'Assist rate',      value: '23%'   },
              ].map(s => (
                <div key={s.label} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 12px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 3 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-head)' }}>{s.value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
