// ============================================================
//  ShopAI — Dashboard Page
// ============================================================

import { useMemo } from 'react';
import { StatCard, Card, BarChart } from '../components/UIComponents.jsx';
import { ANALYTICS_WEEKLY } from '../data/mockData.js';
import { formatCurrency, formatNumber, timeAgo } from '../utils/businessLogic.js';

/* ----------------------------------------------------------
   Activity Feed Item
   ---------------------------------------------------------- */
function ActivityItem({ msg, type, ts, time }) {
	const colorMap = {
		success: 'var(--accent)',
		warn:    'var(--amber)',
		error:   'var(--red)',
		info:    'var(--blue)',
	};
	const displayTime = ts ? timeAgo(ts) : time;
	return (
		<div
			className="notification-item"
			style={{ borderLeftColor: colorMap[type] || 'var(--accent)' }}
		>
			<span>{msg}</span>
			<span className="notification-time">{displayTime}</span>
		</div>
	);
}

/* ----------------------------------------------------------
   Product Mini-Table
   ---------------------------------------------------------- */
function statusBadge(status) {
	const map = {
		active:       { label: 'Active',      cls: 'badge-green' },
		low_stock:    { label: 'Low stock',   cls: 'badge-amber' },
		out_of_stock: { label: 'Out of stock',cls: 'badge-red'   },
		error:        { label: 'Error',       cls: 'badge-red'   },
	};
	return map[status] || { label: status, cls: 'badge-gray' };
}

function ProductSnapshotTable({ products }) {
	return (
		<div className="table-wrap">
			<table>
				<thead>
					<tr>
						<th>Product</th>
						<th>Category</th>
						<th>Price</th>
						<th>Stock</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{products.slice(0, 6).map(p => {
						const badge = statusBadge(p.status);
						return (
							<tr key={p.id}>
								<td className="td-primary">{p.name}</td>
								<td><span className="tag">{p.category}</span></td>
								<td>
									{typeof p.price === 'number'
										? formatCurrency(p.price)
										: <span style={{ color: 'var(--red)', fontSize: 11 }}>✗ Invalid</span>}
								</td>
								<td>
									{typeof p.stock === 'number' && p.stock >= 0
										? formatNumber(p.stock)
										: <span style={{ color: 'var(--red)', fontSize: 11 }}>✗ Invalid</span>}
								</td>
								<td>
									<span className={`badge ${badge.cls}`}>{badge.label}</span>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}

/* ----------------------------------------------------------
   Getting Started Checklist
   ---------------------------------------------------------- */
function GettingStarted({ profile, hasProducts, onNavigate }) {
	const steps = [
		{
			label: 'Complete your merchant profile',
			done: !!profile,
			page: 'onboarding',
			desc: 'Set your store name, domain, and target audience.',
		},
		{
			label: 'Upload your product catalog',
			done: hasProducts,
			page: 'products',
			desc: 'Import products via CSV so the AI can recommend them.',
		},
		{
			label: 'Install the widget on your store',
			done: false,
			page: 'widget',
			desc: 'Copy the embed snippet and paste it into your storefront.',
		},
	];

	const doneCount = steps.filter(s => s.done).length;
	if (doneCount === steps.length) return null;

	return (
		<Card
			title="🚀 Getting started"
			action={<span style={{ fontSize: 12, color: 'var(--text3)' }}>{doneCount} / {steps.length} complete</span>}
			style={{ marginBottom: 24 }}
		>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
				{steps.map((step, i) => (
					<div
						key={i}
						onClick={() => !step.done && onNavigate(step.page)}
						style={{
							display: 'flex', alignItems: 'center', gap: 12,
							padding: '10px 12px', borderRadius: 8,
							background: step.done ? 'var(--bg3)' : 'var(--bg4)',
							border: `1px solid ${step.done ? 'var(--border)' : 'var(--border2)'}`,
							cursor: step.done ? 'default' : 'pointer',
							transition: 'border-color 0.15s',
							opacity: step.done ? 0.65 : 1,
						}}
						onMouseEnter={e => { if (!step.done) e.currentTarget.style.borderColor = 'var(--accent)'; }}
						onMouseLeave={e => { if (!step.done) e.currentTarget.style.borderColor = 'var(--border2)'; }}
					>
						<div style={{
							width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
							display: 'flex', alignItems: 'center', justifyContent: 'center',
							fontSize: 11, fontWeight: 700,
							background: step.done ? 'var(--green-bg)' : 'var(--bg5)',
							color: step.done ? 'var(--green)' : 'var(--text3)',
							border: `1px solid ${step.done ? 'rgba(45,202,114,0.2)' : 'var(--border)'}`,
						}}>
							{step.done ? '✓' : i + 1}
						</div>
						<div style={{ flex: 1 }}>
							<div style={{
								fontSize: 13, fontWeight: 600,
								color: step.done ? 'var(--text3)' : 'var(--text)',
								textDecoration: step.done ? 'line-through' : 'none',
							}}>
								{step.label}
							</div>
							{!step.done && (
								<div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
									{step.desc}
								</div>
							)}
						</div>
						{!step.done && (
							<span style={{ fontSize: 12, color: 'var(--accent3)', flexShrink: 0 }}>→</span>
						)}
					</div>
				))}
			</div>
		</Card>
	);
}

/* ----------------------------------------------------------
   Dashboard Page
   ---------------------------------------------------------- */
export default function DashboardPage({ products, merchantProfile, activityLog, onNavigate }) {
	const validProducts = products.filter(p => p._valid !== false);
	const errorProducts = products.filter(p => p.status === 'error');
	const lowStockCount = products.filter(p => p.status === 'low_stock').length;
	const hasProducts   = validProducts.length > 0;

	const merchantName = merchantProfile?.merchantName
		? merchantProfile.merchantName.split(' ')[0]
		: null;

	const displayActivity = useMemo(() => {
		if (activityLog && activityLog.length > 0) return activityLog.slice(0, 6);
		return [
			{ msg: 'Product catalog uploaded — 7 valid rows imported', time: '2 min ago',  type: 'success' },
			{ msg: 'Product "Leather Wallet" skipped — validation errors', time: '2 min ago', type: 'error' },
			{ msg: '"Scented Candle Set" stock critical (3 remaining)',  time: '18 min ago', type: 'warn'    },
			{ msg: 'Widget installed on mystore.com',                    time: '2 hr ago',   type: 'success' },
			{ msg: 'Subscription upgraded: Basic → Pro',                 time: '2 days ago', type: 'success' },
		];
	}, [activityLog]);

	const chartData = ANALYTICS_WEEKLY.map(d => ({ label: d.day, value: d.queries }));

	return (
		<div className="page-container fade-in">
			{/* Header */}
			<div className="page-header">
				<h1 className="page-title">Overview</h1>
				<p className="page-subtitle">
					{merchantName ? `Welcome back, ${merchantName}.` : 'Welcome back.'}{' '}
					Here's your store performance at a glance.
				</p>
			</div>

			{/* Getting started checklist */}
			<GettingStarted
				profile={merchantProfile}
				hasProducts={hasProducts}
				onNavigate={onNavigate}
			/>

			{/* Stats row */}
			<div className="grid-4 mb-6">
				<StatCard
					icon="📦"
					label="Total Products"
					value={formatNumber(validProducts.length)}
					delta={`${errorProducts.length > 0 ? `${errorProducts.length} errors` : 'all valid'}`}
					deltaUp={errorProducts.length === 0}
				/>
				<StatCard
					icon="✦"
					label="AI Queries Today"
					value="1,284"
					delta="8% vs yesterday"
					deltaUp={true}
				/>
				<StatCard
					icon="💸"
					label="Conversion Rate"
					value="3.7%"
					delta="0.4% this week"
					deltaUp={true}
				/>
				<StatCard
					icon="💰"
					label="Est. Monthly Rev."
					value={formatCurrency(12440)}
					delta="2.1% vs last month"
					deltaUp={true}
				/>
			</div>

			{/* Charts + Activity */}
			<div className="grid-2 mb-5">
				<Card title="📊 Weekly AI Interactions">
					<BarChart data={chartData} />
					<div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16 }}>
						<div style={{ fontSize: 12, color: 'var(--text3)' }}>
							Total this week:{' '}
							<strong style={{ color: 'var(--text)' }}>
								{formatNumber(ANALYTICS_WEEKLY.reduce((s, d) => s + d.queries, 0))} queries
							</strong>
						</div>
						<div style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>
							<span style={{ color: 'var(--green)' }}>
								+{formatNumber(ANALYTICS_WEEKLY.reduce((s, d) => s + d.conversions, 0))}
							</span>{' '}conversions
						</div>
					</div>
				</Card>

				<Card title="⚡ Recent Activity">
					{displayActivity.map((item, i) => (
						<ActivityItem key={i} {...item} />
					))}
				</Card>
			</div>

			{/* Product snapshot */}
			{validProducts.length > 0 && (
				<Card
					title="🛒 Product Snapshot"
					action={
						<div style={{ display: 'flex', gap: 8 }}>
							<span className="badge badge-green">✓ {validProducts.length - lowStockCount - errorProducts.length} active</span>
							{lowStockCount > 0 && <span className="badge badge-amber">⚠ {lowStockCount} low stock</span>}
							{errorProducts.length > 0 && <span className="badge badge-red">✗ {errorProducts.length} errors</span>}
						</div>
					}
				>
					<ProductSnapshotTable products={products} />
				</Card>
			)}

			{validProducts.length === 0 && (
				<Card>
					<div style={{ padding: '32px', textAlign: 'center' }}>
						<div style={{ fontSize: 36, marginBottom: 12, opacity: 0.3 }}>📭</div>
						<div style={{ fontSize: 15, fontFamily: 'var(--font-head)', color: 'var(--text)', marginBottom: 6 }}>
							No products in catalog yet
						</div>
						<div style={{ fontSize: 13, color: 'var(--text3)' }}>
							Upload a CSV on the Products page to power the AI assistant.
						</div>
					</div>
				</Card>
			)}
		</div>
	);
}
