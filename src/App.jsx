// ============================================================
//  ShopAI — Root App Component
// ============================================================

import { useCallback, useEffect, useState } from "react";
import { Sidebar, Topbar } from "./components/Layout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import OnboardingPage from "./pages/OnboardingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
import WidgetPage from "./pages/WidgetPage.jsx";
import SubscriptionPage from "./pages/SubscriptionPage.jsx";
import BillingPage from "./pages/BillingPage.jsx";
import { MOCK_PRODUCTS } from "./data/mockData.js";
import { useLocalStorage } from "./hooks/useHooks.js";
import "./styles/global.css";

/* ----------------------------------------------------------
   Simple client-side router
   ---------------------------------------------------------- */
function renderPage(page, opts) {
	const {
		products,
		setProducts,
		onboardingProfile,
		setOnboardingProfile,
		onContinue,
		currentPlan,
		onPlanChange,
		activityLog,
		logActivity,
		onNavigate,
	} = opts;

	switch (page) {
		case "onboarding":
			return (
				<OnboardingPage
					profile={onboardingProfile}
					onSave={setOnboardingProfile}
					onContinue={onContinue}
				/>
			);
		case "dashboard":
			return (
				<DashboardPage
					products={products}
					merchantProfile={onboardingProfile}
					activityLog={activityLog}
					onNavigate={onNavigate}
				/>
			);
		case "products":
			return (
				<ProductsPage
					products={products}
					setProducts={setProducts}
					logActivity={logActivity}
				/>
			);
		case "assistant":
			return <AssistantPage products={products} />;
		case "widget":
			return <WidgetPage />;
		case "subscription":
			return (
				<SubscriptionPage
					currentPlan={currentPlan}
					onPlanChange={onPlanChange}
				/>
			);
		case "billing":
			return <BillingPage />;
		default:
			return (
				<DashboardPage
					products={products}
					merchantProfile={onboardingProfile}
					activityLog={activityLog}
				/>
			);
	}
}

/* ----------------------------------------------------------
   App
   ---------------------------------------------------------- */
export default function App() {
	const [onboardingProfile, setOnboardingProfile] = useLocalStorage(
		"shopai-onboarding-profile",
		null,
	);
	const [currentPlan, setCurrentPlan] = useLocalStorage("shopai-plan", "free");
	const [activityLog, setActivityLog] = useLocalStorage("shopai-activity", []);

	const [page, setPage] = useState(() =>
		onboardingProfile ? "dashboard" : "landing",
	);
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [products, setProducts] = useLocalStorage(
		"shopai-products",
		MOCK_PRODUCTS.filter((p) => p._valid !== false),
	);

	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth > 768) setSidebarOpen(false);
		};
		onResize();
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	const logActivity = useCallback((msg, type = "success") => {
		setActivityLog((prev) => [
			{ msg, type, ts: Date.now() },
			...prev.slice(0, 19),
		]);
	}, [setActivityLog]);

	const handlePlanChange = useCallback((planId, planName) => {
		const prev = currentPlan;
		setCurrentPlan(planId);
		const action = planId === "free" ? "Downgraded" : prev === "free" ? "Upgraded" : "Switched";
		logActivity(`${action} plan: ${planName}`, planId === "free" ? "warn" : "success");
	}, [currentPlan, setCurrentPlan, logActivity]);

	const handleNavigate = (nextPage) => {
		setPage(nextPage);
		setSidebarOpen(false);
	};

	const handleOnboardingComplete = () => {
		logActivity("Merchant profile saved — onboarding complete", "success");
		setPage("dashboard");
		setSidebarOpen(false);
	};

	const handleLogout = () => {
		setOnboardingProfile(null);
		setCurrentPlan("free");
		setActivityLog([]);
		setPage("landing");
	};

	if (page === "landing") {
		return (
			<LandingPage
				hasProfile={!!onboardingProfile}
				onSignIn={() => setPage(onboardingProfile ? "dashboard" : "onboarding")}
				onRegister={() => setPage("onboarding")}
			/>
		);
	}

	return (
		<div className="app-shell">
			{sidebarOpen && (
				<button
					type="button"
					className="sidebar-overlay"
					aria-label="Close navigation menu"
					onClick={() => setSidebarOpen(false)}
				/>
			)}

			<Sidebar
				activePage={page}
				onNavigate={handleNavigate}
				merchantProfile={onboardingProfile}
				currentPlan={currentPlan}
				mobileOpen={sidebarOpen}
				onClose={() => setSidebarOpen(false)}
				onLogout={handleLogout}
			/>

			<div className="main-content">
				<Topbar
					page={page}
					merchantProfile={onboardingProfile}
					activityLog={activityLog}
					onMenuClick={() => setSidebarOpen((v) => !v)}
				/>

				<main className="page-scroll" id="main-content" tabIndex={-1}>
					{renderPage(page, {
						products,
						setProducts,
						onboardingProfile,
						setOnboardingProfile,
						onContinue: handleOnboardingComplete,
						currentPlan,
						onPlanChange: handlePlanChange,
						activityLog,
						logActivity,
						onNavigate: handleNavigate,
					})}
				</main>
			</div>
		</div>
	);
}
