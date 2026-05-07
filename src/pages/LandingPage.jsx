// ============================================================
//  ShopAI — Public Landing Page
// ============================================================

import { useState } from "react";
import { PLANS } from "../data/mockData.js";
import { Toggle } from "../components/UIComponents.jsx";

const FEATURES = [
	{
		icon: "✦",
		title: "AI-Powered Recommendations",
		desc: "Let your shoppers find exactly what they want with a conversational AI assistant trained on your catalog.",
	},
	{
		icon: "⊞",
		title: "Smart Analytics Dashboard",
		desc: "Track queries, conversions, and top products in real time. Know what drives sales, not just traffic.",
	},
	{
		icon: "◉",
		title: "Embeddable Widget",
		desc: "Drop a single script tag into your store. The widget adapts to your brand colors, language, and tone.",
	},
	{
		icon: "↑",
		title: "Catalog Sync",
		desc: "Import products via CSV or our API. ShopAI keeps the AI in sync with your latest inventory automatically.",
	},
];

const TRUST_STATS = [
	{ value: "10k+", label: "Active merchants" },
	{ value: "4.9★", label: "Average rating" },
	{ value: "99.9%", label: "Uptime SLA" },
	{ value: "2 min", label: "Time to install" },
];

function PlanCard({ plan, billing, onRegister }) {
	const price = billing === "yearly" ? plan.yearly : plan.monthly;
	const oldPrice = billing === "yearly" && plan.monthly > 0 ? plan.monthly : null;
	const saving = oldPrice ? Math.round((oldPrice - price) * 12) : 0;

	return (
		<div className={`lp-plan-card ${plan.popular ? "lp-plan-featured" : ""}`}>
			{plan.popular && <div className="lp-plan-badge">Most popular</div>}

			<div className="lp-plan-icon" style={{ background: `${plan.color}18`, color: plan.color }}>
				{plan.id === "free" ? "🌱" : plan.id === "basic" ? "⚡" : "🚀"}
			</div>

			<div className="lp-plan-name">{plan.name}</div>
			<div className="lp-plan-desc">{plan.description}</div>

			<div className="lp-plan-price-row">
				<span className="lp-plan-amount">
					{price === 0 ? "Free" : `$${price}`}
				</span>
				{price > 0 && <span className="lp-plan-period">/mo</span>}
			</div>

			{oldPrice && (
				<div className="lp-plan-saving">
					<s style={{ color: "var(--text3)" }}>${oldPrice}/mo</s>
					{" · "}
					<span style={{ color: "var(--green)" }}>Save ${saving}/yr</span>
				</div>
			)}
			{billing === "yearly" && price > 0 && (
				<div className="lp-plan-billed">Billed ${price * 12} annually</div>
			)}

			<ul className="lp-plan-features">
				{plan.features.map((f, i) => (
					<li key={i} className={`lp-plan-feature ${!f.included ? "lp-plan-feature-off" : ""}`}>
						<span className="lp-plan-check">{f.included ? "✓" : "–"}</span>
						{f.text}
					</li>
				))}
			</ul>

			<button
				type="button"
				className={`lp-plan-cta ${plan.popular ? "lp-plan-cta-featured" : ""}`}
				onClick={() => onRegister(plan.id)}
			>
				{plan.id === "free" ? "Start for free" : `Get started with ${plan.name}`}
			</button>
		</div>
	);
}

export default function LandingPage({ onRegister, onSignIn, hasProfile }) {
	const [billing, setBilling] = useState("monthly");

	return (
		<div className="lp-root">
			{/* ── Nav ── */}
			<header className="lp-nav">
				<div className="lp-nav-inner">
					<div className="lp-logo">
						<div className="lp-logo-mark">✦</div>
						<span className="lp-logo-text">ShopAI</span>
					</div>
					<div className="lp-nav-actions">
						<button type="button" className="lp-btn-ghost" onClick={onSignIn}>
							{hasProfile ? "Go to dashboard" : "Sign in"}
						</button>
						<button type="button" className="lp-btn-primary" onClick={() => onRegister("free")}>
							Get started free
						</button>
					</div>
				</div>
			</header>

			{/* ── Hero ── */}
			<section className="lp-hero">
				<div className="lp-hero-glow" />
				<div className="lp-section-inner">
					<div className="lp-hero-badge">Now in public beta · No credit card required</div>
					<h1 className="lp-hero-title">
						The AI shopping assistant<br />
						<span className="lp-hero-accent">your store deserves</span>
					</h1>
					<p className="lp-hero-sub">
						ShopAI embeds a conversational AI into your storefront in minutes.
						Your customers ask, the AI answers — and you sell more.
					</p>
					<div className="lp-hero-actions">
						<button type="button" className="lp-btn-primary lp-btn-lg" onClick={() => onRegister("free")}>
							Start for free
						</button>
						{hasProfile ? (
							<button type="button" className="lp-btn-outline lp-btn-lg" onClick={onSignIn}>
								Back to dashboard
							</button>
						) : (
							<button type="button" className="lp-btn-outline lp-btn-lg" onClick={() => onRegister("pro")}>
								View Pro plan
							</button>
						)}
					</div>

					<div className="lp-trust-row">
						{TRUST_STATS.map((s) => (
							<div key={s.label} className="lp-trust-stat">
								<div className="lp-trust-value">{s.value}</div>
								<div className="lp-trust-label">{s.label}</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── Features ── */}
			<section className="lp-section">
				<div className="lp-section-inner">
					<div className="lp-section-eyebrow">Why ShopAI</div>
					<h2 className="lp-section-title">Everything your store needs to sell smarter</h2>
					<div className="lp-features-grid">
						{FEATURES.map((f) => (
							<div key={f.title} className="lp-feature-card">
								<div className="lp-feature-icon">{f.icon}</div>
								<div className="lp-feature-title">{f.title}</div>
								<div className="lp-feature-desc">{f.desc}</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── Pricing ── */}
			<section className="lp-section lp-section-dark" id="pricing">
				<div className="lp-section-inner">
					<div className="lp-section-eyebrow">Pricing</div>
					<h2 className="lp-section-title">Simple, transparent pricing</h2>
					<p className="lp-section-sub">
						Start free, scale when you're ready. No hidden fees.
					</p>

					<div className="lp-billing-toggle">
						<span className={billing === "monthly" ? "lp-toggle-label lp-toggle-active" : "lp-toggle-label"}>
							Monthly
						</span>
						<Toggle
							checked={billing === "yearly"}
							onChange={(v) => setBilling(v ? "yearly" : "monthly")}
						/>
						<span className={billing === "yearly" ? "lp-toggle-label lp-toggle-active" : "lp-toggle-label"}>
							Yearly
						</span>
						{billing === "yearly" && (
							<span className="lp-save-badge">Save up to 20%</span>
						)}
					</div>

					<div className="lp-plans-grid">
						{PLANS.map((plan) => (
							<PlanCard
								key={plan.id}
								plan={plan}
								billing={billing}
								onRegister={onRegister}
							/>
						))}
					</div>

					<p className="lp-pricing-note">
						All plans include a 14-day Pro trial. Cancel anytime.
					</p>
				</div>
			</section>

			{/* ── CTA Banner ── */}
			<section className="lp-cta-banner">
				<div className="lp-section-inner lp-cta-inner">
					<h2 className="lp-cta-title">Ready to grow your store?</h2>
					<p className="lp-cta-sub">Join thousands of merchants already using ShopAI.</p>
					<button type="button" className="lp-btn-primary lp-btn-lg" onClick={() => onRegister("free")}>
						Create your free account
					</button>
				</div>
			</section>

			{/* ── Footer ── */}
			<footer className="lp-footer">
				<div className="lp-nav-inner">
					<div className="lp-logo">
						<div className="lp-logo-mark">✦</div>
						<span className="lp-logo-text">ShopAI</span>
					</div>
					<p className="lp-footer-copy">© 2026 ShopAI. All rights reserved.</p>
				</div>
			</footer>
		</div>
	);
}
