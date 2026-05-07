// ============================================================
//  ShopAI — Subscription Page
// ============================================================

import { useState } from 'react';
import { Card, Toggle, Button, Alert } from '../components/UIComponents.jsx';
import { PLANS } from '../data/mockData.js';
import { mockApiCall } from '../utils/businessLogic.js';

/* ----------------------------------------------------------
   Pricing Card
   ---------------------------------------------------------- */
function PricingCard({ plan, billing, currentPlan, onSelect, loading }) {
  const isCurrent  = currentPlan === plan.id;
  const price      = billing === 'yearly' ? plan.yearly  : plan.monthly;
  const oldPrice   = billing === 'yearly' ? plan.monthly : null;
  const isLoading  = loading === plan.id;

  return (
    <div className={`pricing-card ${plan.popular ? 'featured' : ''}`}>
      {plan.popular && <div className="pricing-popular">Most popular</div>}

      <div className="pricing-plan-name">{plan.name}</div>
      <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>{plan.description}</div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
        <div className="pricing-amount">
          {price === 0 ? 'Free' : `$${price}`}
        </div>
        {price > 0 && <div className="pricing-period">/mo</div>}
      </div>

      {billing === 'yearly' && oldPrice > 0 && (
        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>
          <s>${oldPrice}/mo</s>{' '}
          <span style={{ color: 'var(--green)' }}>
            Save ${Math.round((oldPrice - price) * 12)}/yr
          </span>
        </div>
      )}

      {billing === 'yearly' && price > 0 && (
        <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>
          Billed ${price * 12} annually
        </div>
      )}

      <ul className="feature-list">
        {plan.features.map((f, i) => (
          <li key={i} className={`feature-item ${!f.included ? 'feature-disabled' : ''}`}>
            <span className={f.included ? 'feature-check' : 'feature-x'}>
              {f.included ? '✓' : '–'}
            </span>
            {f.text}
          </li>
        ))}
      </ul>

      <Button
        variant={isCurrent ? 'ghost' : 'primary'}
        full
        disabled={isCurrent}
        loading={isLoading}
        onClick={() => !isCurrent && onSelect(plan.id)}
      >
        {isCurrent
          ? '✓ Current plan'
          : plan.id === 'free' ? 'Downgrade to Free' : `Upgrade to ${plan.name}`}
      </Button>
    </div>
  );
}

/* ----------------------------------------------------------
   Subscription Page
   ---------------------------------------------------------- */
export default function SubscriptionPage({ currentPlan = 'free', onPlanChange }) {
  const [billing, setBilling] = useState('monthly');
  const [loading, setLoading] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSelect = async (planId) => {
    setLoading(planId);
    setSuccess(null);
    try {
      await mockApiCall({ plan: planId });
      const planName = PLANS.find(p => p.id === planId)?.name || planId;
      onPlanChange?.(planId, planName);
      setSuccess(`Successfully ${planId === 'free' ? 'downgraded' : 'upgraded'} to the ${planName} plan.`);
      setTimeout(() => setSuccess(null), 5000);
    } finally {
      setLoading(null);
    }
  };

  const activePlan = PLANS.find(p => p.id === currentPlan);

  return (
    <div className="page-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Subscription</h1>
        <p className="page-subtitle">Manage your plan and unlock more features as your store grows.</p>
      </div>

      {/* Current plan banner */}
      <Card style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>⚡</div>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 2 }}>Current plan</div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 700 }}>
              {activePlan?.name} {billing === 'yearly' ? 'Yearly' : 'Monthly'}
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="badge badge-green" style={{ fontSize: 12 }}>● Active</span>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>Renews Dec 1, 2024</span>
          </div>
        </div>
      </Card>

      {success && <Alert type="success" onClose={() => setSuccess(null)}>{success}</Alert>}

      {/* Billing toggle */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 14, marginBottom: 28,
      }}>
        <span style={{ fontSize: 14, color: billing === 'monthly' ? 'var(--text)' : 'var(--text3)', transition: 'color 0.2s' }}>
          Monthly
        </span>
        <Toggle
          checked={billing === 'yearly'}
          onChange={v => setBilling(v ? 'yearly' : 'monthly')}
        />
        <span style={{ fontSize: 14, color: billing === 'yearly' ? 'var(--text)' : 'var(--text3)', transition: 'color 0.2s' }}>
          Yearly
        </span>
        {billing === 'yearly' && (
          <span className="badge badge-green">Save up to 20%</span>
        )}
      </div>

      {/* Pricing grid */}
      <div className="grid-3 mb-6">
        {PLANS.map(plan => (
          <PricingCard
            key={plan.id}
            plan={plan}
            billing={billing}
            currentPlan={currentPlan}
            onSelect={handleSelect}
            loading={loading}
          />
        ))}
      </div>

      {/* FAQ / info */}
      <Card title="ℹ️ Plan details">
        <div className="grid-2" style={{ gap: 24 }}>
          {[
            {
              q: 'What happens if I go over my query limit?',
              a: "You'll receive an email notification at 80% usage. The assistant will show a soft error for your customers until the next billing cycle or you upgrade.",
            },
            {
              q: 'Can I cancel anytime?',
              a: 'Yes. You can downgrade or cancel at any time. Access continues until the end of your current billing period with no partial refunds.',
            },
            {
              q: 'What payment methods are accepted?',
              a: 'We accept all major credit cards (Visa, Mastercard, Amex) and PayPal. Enterprise customers can pay by invoice.',
            },
            {
              q: 'Is there a free trial for Pro?',
              a: 'New accounts get a 14-day Pro trial with no credit card required. After that, you can choose any plan.',
            },
          ].map((item, i) => (
            <div key={i}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 5 }}>{item.q}</div>
              <div style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.6 }}>{item.a}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
