// ============================================================
//  ShopAI — Billing & Account Page
// ============================================================

import { useState } from 'react';
import {
  Card, Tabs, Alert, Button, Toggle,
} from '../components/UIComponents.jsx';
import { BILLING_HISTORY } from '../data/mockData.js';
import { formatCurrency, mockApiCall } from '../utils/businessLogic.js';
import { useAsyncAction } from '../hooks/useHooks.js';

/* ----------------------------------------------------------
   Billing History Tab
   ---------------------------------------------------------- */
function BillingTab() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card title="🧾 Invoice history">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {BILLING_HISTORY.map(inv => (
                <tr key={inv.id}>
                  <td className="td-mono td-primary">{inv.id}</td>
                  <td>{inv.date}</td>
                  <td><span className="tag">{inv.plan}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>
                    {formatCurrency(inv.amount)}
                  </td>
                  <td>
                    <span className="badge badge-green">✓ Paid</span>
                  </td>
                  <td>
                    <Button variant="ghost" size="sm">↓ PDF</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>
            Cancel subscription
          </div>
          <div style={{ fontSize: 13, color: 'var(--text3)' }}>
            You'll keep access until the end of your current billing period. No partial refunds.
          </div>
        </div>
        <Button variant="danger" size="sm" style={{ marginLeft: 'auto', flexShrink: 0 }}>
          Cancel plan
        </Button>
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------
   Payment Method Tab
   ---------------------------------------------------------- */
function PaymentTab() {
  const { loading, success, error, run } = useAsyncAction();

  const handleSave = () => run(async () => {
    await mockApiCall({});
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Current card */}
      <Card title="💳 Current payment method">
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14,
          background: 'var(--bg3)', border: '1px solid var(--border)',
          borderRadius: 10, padding: '14px 16px', marginBottom: 18,
        }}>
          <div style={{
            width: 48, height: 30, background: '#1434cb', borderRadius: 5,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 800, color: '#fff', letterSpacing: 0.5,
          }}>VISA</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)' }}>
              Visa ending in 4242
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>Expires 12 / 2027</div>
          </div>
          <span className="badge badge-green" style={{ marginLeft: 'auto' }}>Default</span>
        </div>

        {success && <Alert type="success">Payment method updated successfully.</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Card number</label>
            <input className="form-input" placeholder="•••• •••• •••• ••••" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Cardholder name</label>
            <input className="form-input" placeholder="Alex Johnson" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Expiry date</label>
            <input className="form-input" placeholder="MM / YY" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">CVC</label>
            <input className="form-input" placeholder="•••" type="password" />
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <Button variant="primary" onClick={handleSave} loading={loading}>
            Update payment method
          </Button>
        </div>
      </Card>

      {/* Billing address */}
      <Card title="📍 Billing address">
        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Country</label>
            <select className="form-select">
              <option>Saudi Arabia</option>
              <option>United States</option>
              <option>United Kingdom</option>
              <option>UAE</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">City</label>
            <input className="form-input" defaultValue="Dammam" />
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------
   Notification Preferences (stateful)
   ---------------------------------------------------------- */
const NOTIF_PREFS_DEFAULT = [
  { key: 'low_stock',    label: 'Low stock alerts',          desc: 'Notify when products have ≤5 units',  on: true  },
  { key: 'weekly',       label: 'Weekly analytics summary',  desc: 'Receive a weekly email digest',        on: true  },
  { key: 'query_limit',  label: 'AI query limit warnings',   desc: 'Alert at 80% of monthly query limit', on: true  },
  { key: 'announcements',label: 'New feature announcements', desc: 'Product updates from ShopAI',          on: false },
];

function NotificationPrefs() {
  const [prefs, setPrefs] = useState(NOTIF_PREFS_DEFAULT);

  const toggle = (key) =>
    setPrefs(prev => prev.map(p => p.key === key ? { ...p, on: !p.on } : p));

  return (
    <Card title="🔔 Notification preferences">
      {prefs.map((pref, i) => (
        <div key={pref.key} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 0', borderBottom: i < prefs.length - 1 ? '1px solid var(--border)' : 'none',
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>{pref.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{pref.desc}</div>
          </div>
          <Toggle checked={pref.on} onChange={() => toggle(pref.key)} />
        </div>
      ))}
    </Card>
  );
}

/* ----------------------------------------------------------
   Account Settings Tab
   ---------------------------------------------------------- */
function AccountTab() {
  const [form, setForm] = useState({
    storeName:   'Zara Tech Store',
    email:       'alex@zaratech.com',
    phone:       '+966 50 000 0000',
    website:     'https://zaratech.com',
    newPassword: '',
    confirmPass: '',
  });

  const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));
  const { loading, success, error, run } = useAsyncAction();

  const handleSave = () => {
    if (form.newPassword && form.newPassword !== form.confirmPass) {
      return;
    }
    run(async () => { await mockApiCall(form); });
  };

  const passError = form.newPassword && form.confirmPass && form.newPassword !== form.confirmPass
    ? 'Passwords do not match'
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Store details */}
      <Card title="🏪 Store details">
        {success && <Alert type="success">Account settings saved successfully.</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        <div className="form-row" style={{ marginBottom: 16 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Store name</label>
            <input className="form-input" value={form.storeName} onChange={set('storeName')} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Website URL</label>
            <input className="form-input" value={form.website} onChange={set('website')} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Email address</label>
            <input className="form-input" type="email" value={form.email} onChange={set('email')} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Phone number</label>
            <input className="form-input" type="tel" value={form.phone} onChange={set('phone')} />
          </div>
        </div>

        <Button variant="primary" onClick={handleSave} loading={loading}>
          Save changes
        </Button>
      </Card>

      {/* Change password */}
      <Card title="🔒 Change password">
        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Current password</label>
            <input className="form-input" type="password" placeholder="Enter current password" />
          </div>
          <div></div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">New password</label>
            <input className="form-input" type="password" placeholder="Min. 8 characters" value={form.newPassword} onChange={set('newPassword')} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Confirm new password</label>
            <input
              className="form-input"
              type="password"
              placeholder="Repeat new password"
              value={form.confirmPass}
              onChange={set('confirmPass')}
              style={passError ? { borderColor: 'var(--red)' } : {}}
            />
            {passError && <div className="form-error">{passError}</div>}
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Button variant="secondary" disabled={!!passError || !form.newPassword}>
            Update password
          </Button>
        </div>
      </Card>

      <NotificationPrefs />

      {/* Danger zone */}
      <Card title="⚠️ Danger zone" style={{ borderColor: 'rgba(255,79,79,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>
              Delete account
            </div>
            <div style={{ fontSize: 13, color: 'var(--text3)' }}>
              Permanently deletes your account, stores, and all data. This action cannot be undone.
            </div>
          </div>
          <Button variant="danger" size="sm" style={{ flexShrink: 0 }}>
            Delete account
          </Button>
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------------------------------------
   Billing Page
   ---------------------------------------------------------- */
const TABS = [
  { id: 'billing', label: 'Billing history' },
  { id: 'payment', label: 'Payment method' },
  { id: 'account', label: 'Account settings' },
];

export default function BillingPage() {
  const [tab, setTab] = useState('billing');

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Billing & Account</h1>
        <p className="page-subtitle">Manage your invoices, payment details, and account preferences.</p>
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'billing' && <BillingTab />}
      {tab === 'payment' && <PaymentTab />}
      {tab === 'account' && <AccountTab />}
    </div>
  );
}
