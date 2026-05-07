// ============================================================
//  ShopAI — Sidebar + Topbar Layout Components
// ============================================================

import { useState, useRef, useEffect } from "react";
import { NAV_SECTIONS } from "../data/mockData.js";
import { timeAgo } from "../utils/businessLogic.js";

const PLAN_LABELS = { free: "Free", basic: "Basic", pro: "Pro" };
const PLAN_BADGE_CLS = { free: "badge-gray", basic: "badge-blue", pro: "badge-purple" };

/* ----------------------------------------------------------
   Sidebar
   ---------------------------------------------------------- */
export function Sidebar({
	activePage,
	onNavigate,
	mobileOpen = false,
	onClose,
	merchantProfile,
	currentPlan = "free",
	onLogout,
}) {
	const merchantName = merchantProfile?.merchantName || "Merchant";
	const storeDomain = merchantProfile?.storeDomainUrl
		? merchantProfile.storeDomainUrl.replace(/^https?:\/\//, "")
		: "your-store.com";

	const planLabel = PLAN_LABELS[currentPlan] || "Free";
	const planCls   = PLAN_BADGE_CLS[currentPlan] || "badge-gray";

	return (
		<aside
			className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}
			role="navigation"
			aria-label="Main navigation"
		>
			{mobileOpen && (
				<button
					type="button"
					className="sidebar-close-btn"
					onClick={onClose}
					aria-label="Close menu"
				>
					✕
				</button>
			)}

			{/* Logo */}
			<div className="sidebar-logo">
				<div className="logo-mark" aria-hidden="true">✦</div>
				<div className="logo-text">ShopAI</div>
				<div className={`logo-badge badge ${planCls}`}>{planLabel}</div>
			</div>

			{/* Nav */}
			<nav className="sidebar-nav">
				{NAV_SECTIONS.map((section) => (
					<div key={section.label}>
						<div className="nav-section-label">{section.label}</div>
						{section.items.map((item) => (
							<div
								key={item.id}
								className={`nav-item ${activePage === item.id ? "active" : ""}`}
								onClick={() => onNavigate(item.id)}
								role="button"
								tabIndex={0}
								aria-current={activePage === item.id ? "page" : undefined}
								onKeyDown={(e) => e.key === "Enter" && onNavigate(item.id)}
							>
								<span className="nav-icon" aria-hidden="true">{item.icon}</span>
								<span className="nav-label">{item.label}</span>
								{item.badge && <span className="nav-badge">{item.badge}</span>}
							</div>
						))}
					</div>
				))}
			</nav>

			{/* Footer user card */}
			<div className="sidebar-footer">
				<div
					className="user-card"
					role="button"
					tabIndex={0}
					aria-label="Account settings"
					onClick={() => onNavigate("billing")}
					onKeyDown={(e) => e.key === "Enter" && onNavigate("billing")}
				>
					<div className="user-avatar" aria-hidden="true">
						{merchantName.slice(0, 2).toUpperCase()}
					</div>
					<div style={{ flex: 1, minWidth: 0 }}>
						<div className="user-name">{merchantName}</div>
						<div className="user-store">{storeDomain}</div>
					</div>
					<div className="online-dot" title="Connected" aria-label="Online" />
				</div>

				<button
					type="button"
					className="sidebar-logout-btn"
					onClick={onLogout}
					title="Sign out"
				>
					<span aria-hidden="true">↩</span>
					Sign out
				</button>
			</div>
		</aside>
	);
}

/* ----------------------------------------------------------
   Notification Bell Dropdown
   ---------------------------------------------------------- */
function NotificationPanel({ activityLog, onClose }) {
	const items = activityLog.slice(0, 8);
	const colorMap = {
		success: "var(--accent)",
		warn:    "var(--amber)",
		error:   "var(--red)",
		info:    "var(--blue)",
	};

	return (
		<div className="notif-panel" role="dialog" aria-label="Notifications">
			<div className="notif-panel-header">
				<span className="notif-panel-title">Notifications</span>
				<button type="button" className="notif-panel-close" onClick={onClose} aria-label="Close">✕</button>
			</div>
			{items.length === 0 ? (
				<div className="notif-panel-empty">No activity yet</div>
			) : (
				items.map((item, i) => (
					<div key={i} className="notif-panel-item" style={{ borderLeftColor: colorMap[item.type] || "var(--accent)" }}>
						<span className="notif-panel-msg">{item.msg}</span>
						<span className="notif-panel-time">{item.ts ? timeAgo(item.ts) : item.time}</span>
					</div>
				))
			)}
		</div>
	);
}

/* ----------------------------------------------------------
   Topbar
   ---------------------------------------------------------- */
const PAGE_LABELS = {
	onboarding:   "Onboarding",
	dashboard:    "Dashboard",
	products:     "Products",
	assistant:    "AI Assistant",
	widget:       "Widget Settings",
	subscription: "Subscription",
	billing:      "Billing & Account",
};

export function Topbar({ page, onMenuClick, merchantProfile, activityLog = [] }) {
	const merchantName = merchantProfile?.merchantName || "Merchant";
	const avatarText =
		merchantName
			.split(" ")
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0])
			.join("")
			.toUpperCase() || "M";

	const [bellOpen, setBellOpen] = useState(false);
	const bellRef = useRef(null);
	const unread = activityLog.length;

	useEffect(() => {
		if (!bellOpen) return;
		const handler = (e) => {
			if (bellRef.current && !bellRef.current.contains(e.target)) {
				setBellOpen(false);
			}
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, [bellOpen]);

	return (
		<header className="topbar" role="banner">
			<button
				className="icon-btn menu-btn"
				onClick={onMenuClick}
				aria-label="Open menu"
			>
				☰
			</button>

			<div className="topbar-breadcrumb">
				<span className="breadcrumb-root">ShopAI</span>
				<span className="breadcrumb-sep">›</span>
				<span className="breadcrumb-current">{PAGE_LABELS[page] || "Dashboard"}</span>
			</div>

			<div className="topbar-actions">
				{/* Bell with dropdown */}
				<div ref={bellRef} style={{ position: "relative" }}>
					<button
						className="icon-btn"
						aria-label="Notifications"
						title="Notifications"
						onClick={() => setBellOpen((v) => !v)}
					>
						🔔
						{unread > 0 && (
							<span className="notif-badge">{unread > 9 ? "9+" : unread}</span>
						)}
					</button>
					{bellOpen && (
						<NotificationPanel
							activityLog={activityLog}
							onClose={() => setBellOpen(false)}
						/>
					)}
				</div>

				<div
					className="user-avatar"
					style={{ width: 34, height: 34, fontSize: 13, cursor: "pointer" }}
					title={merchantName}
					role="img"
					aria-label={`User: ${merchantName}`}
				>
					{avatarText}
				</div>
			</div>
		</header>
	);
}
