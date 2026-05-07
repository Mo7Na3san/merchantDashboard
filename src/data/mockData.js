// ============================================================
//  ShopAI — Mock Data & Constants
// ============================================================

export const MOCK_PRODUCTS = [
	{
		id: 1,
		name: "Wireless Earbuds Pro X",
		price: 79.99,
		category: "Electronics",
		description: "HD audio, ANC, 24h battery life, IPX5 waterproof",
		imageUrl:
			"https://images.unsplash.com/photo-1590658165737-15a047b7c1e6?w=80&h=80&fit=crop",
		stock: 142,
		status: "active",
		_valid: true,
	},
	{
		id: 2,
		name: "Bamboo Cutting Board Set",
		price: 34.5,
		category: "Kitchen",
		description: "Eco-friendly, antimicrobial, 3-piece set",
		imageUrl:
			"https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=80&h=80&fit=crop",
		stock: 0,
		status: "out_of_stock",
		_valid: true,
	},
	{
		id: 3,
		name: "Yoga Mat Premium",
		price: 55.0,
		category: "Fitness",
		description: "6mm thick, non-slip, eco-friendly TPE",
		imageUrl:
			"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=80&h=80&fit=crop",
		stock: 87,
		status: "active",
		_valid: true,
	},
	{
		id: 4,
		name: "Smart Water Bottle",
		price: 28.99,
		category: "Fitness",
		description: "Temperature tracking display, BPA-free, 750ml",
		imageUrl:
			"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=80&h=80&fit=crop",
		stock: 56,
		status: "active",
		_valid: true,
	},
	{
		id: 5,
		name: "Luxury Scented Candle Set",
		price: 42.0,
		category: "Home",
		description: "Lavender, vanilla & cedar trio — 40h burn each",
		imageUrl:
			"https://images.unsplash.com/photo-1608181831718-c9dd3fd91be6?w=80&h=80&fit=crop",
		stock: 3,
		status: "low_stock",
		_valid: true,
	},
	{
		id: 6,
		name: "Minimalist Leather Wallet",
		price: "abc", // ← intentional error
		category: "Accessories",
		description: "", // ← missing description
		imageUrl: "",
		stock: -1, // ← invalid stock
		status: "error",
		_valid: false,
		_errors: ["Invalid price", "Missing description", "Invalid stock value"],
	},
	{
		id: 7,
		name: "Ceramic Pour-Over Set",
		price: 68.0,
		category: "Kitchen",
		description: "Handcrafted ceramic dripper + server + filters",
		imageUrl:
			"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=80&h=80&fit=crop",
		stock: 29,
		status: "active",
		_valid: true,
	},
	{
		id: 8,
		name: "Noise-Cancelling Headphones",
		price: 199.99,
		category: "Electronics",
		description: "Studio-quality ANC, 30h battery, foldable design",
		imageUrl:
			"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop",
		stock: 18,
		status: "active",
		_valid: true,
	},
];

export const PLANS = [
	{
		id: "free",
		name: "Free",
		monthly: 0,
		yearly: 0,
		description: "Try ShopAI with no commitment",
		color: "var(--text3)",
		features: [
			{ text: "100 products", included: true },
			{ text: "50 AI queries / month", included: true },
			{ text: "1 store", included: true },
			{ text: "Basic analytics", included: true },
			{ text: "Custom widget", included: false },
			{ text: "Priority support", included: false },
		],
	},
	{
		id: "basic",
		name: "Basic",
		monthly: 19,
		yearly: 15,
		description: "For growing stores with real needs",
		color: "var(--blue)",
		features: [
			{ text: "1,000 products", included: true },
			{ text: "500 AI queries / month", included: true },
			{ text: "3 stores", included: true },
			{ text: "Advanced analytics", included: true },
			{ text: "Custom widget", included: true },
			{ text: "Priority support", included: false },
		],
	},
	{
		id: "pro",
		name: "Pro",
		monthly: 49,
		yearly: 39,
		description: "Unlimited power for serious merchants",
		color: "var(--accent)",
		popular: true,
		features: [
			{ text: "Unlimited products", included: true },
			{ text: "10,000 AI queries / month", included: true },
			{ text: "Unlimited stores", included: true },
			{ text: "Full analytics + CSV export", included: true },
			{ text: "Custom widget + white-label", included: true },
			{ text: "Priority support", included: true },
		],
	},
];

export const BILLING_HISTORY = [
	{
		id: "INV-2024-011",
		date: "Nov 1, 2024",
		amount: 49.0,
		plan: "Pro Monthly",
		status: "paid",
	},
	{
		id: "INV-2024-010",
		date: "Oct 1, 2024",
		amount: 49.0,
		plan: "Pro Monthly",
		status: "paid",
	},
	{
		id: "INV-2024-009",
		date: "Sep 1, 2024",
		amount: 49.0,
		plan: "Pro Monthly",
		status: "paid",
	},
	{
		id: "INV-2024-008",
		date: "Aug 1, 2024",
		amount: 19.0,
		plan: "Basic Monthly",
		status: "paid",
	},
	{
		id: "INV-2024-007",
		date: "Jul 1, 2024",
		amount: 0.0,
		plan: "Free",
		status: "paid",
	},
];

export const ANALYTICS_WEEKLY = [
	{ day: "Mon", queries: 65, conversions: 8 },
	{ day: "Tue", queries: 80, conversions: 12 },
	{ day: "Wed", queries: 72, conversions: 9 },
	{ day: "Thu", queries: 91, conversions: 15 },
	{ day: "Fri", queries: 85, conversions: 11 },
	{ day: "Sat", queries: 110, conversions: 18 },
	{ day: "Sun", queries: 88, conversions: 14 },
];

export const RECENT_ACTIVITY = [
	{
		msg: "Product catalog uploaded — 7 valid rows imported",
		time: "2 min ago",
		type: "success",
	},
	{
		msg: 'Product "Leather Wallet" skipped — validation errors',
		time: "2 min ago",
		type: "error",
	},
	{
		msg: '"Scented Candle Set" stock critical (3 remaining)',
		time: "18 min ago",
		type: "warn",
	},
	{ msg: "Widget installed on mystore.com", time: "2 hr ago", type: "success" },
	{
		msg: "Subscription upgraded: Basic → Pro",
		time: "2 days ago",
		type: "success",
	},
];

export const NAV_SECTIONS = [
	{
		label: "Getting started",
		items: [{ id: "onboarding", label: "Onboarding", icon: "✎", badge: "New" }],
	},
	{
		label: "Main",
		items: [
			{ id: "dashboard", label: "Dashboard", icon: "⊞", badge: null },
			{ id: "products", label: "Products", icon: "↑", badge: null },
			{ id: "assistant", label: "AI Assistant", icon: "✦", badge: "Live" },
		],
	},
	{
		label: "Configuration",
		items: [
			{ id: "widget", label: "Widget Settings", icon: "◉", badge: null },
			{ id: "subscription", label: "Subscription", icon: "⚡", badge: null },
			{ id: "billing", label: "Billing & Account", icon: "◈", badge: null },
		],
	},
];

export const LANGUAGES = [
	{ value: "en", label: "🇺🇸 English" },
	{ value: "ar", label: "🇸🇦 Arabic" },
	{ value: "fr", label: "🇫🇷 French" },
	{ value: "de", label: "🇩🇪 German" },
	{ value: "es", label: "🇪🇸 Spanish" },
	{ value: "ja", label: "🇯🇵 Japanese" },
	{ value: "zh", label: "🇨🇳 Chinese" },
	{ value: "pt", label: "🇧🇷 Portuguese" },
];

export const ACCENT_COLORS = [
	"#7c6cfa",
	"#4fa3ff",
	"#2dca72",
	"#f5a623",
	"#ff4f4f",
	"#ec4899",
	"#14b8a6",
	"#f97316",
];
