// ============================================================
//  ShopAI — Merchant Onboarding Page
// ============================================================

import { useEffect, useMemo, useState } from "react";
import {
	Card,
	Button,
	Alert,
	Badge,
	Divider,
} from "../components/UIComponents.jsx";
import { mockApiCall } from "../utils/businessLogic.js";

const CATEGORY_OPTIONS = [
	{ value: "fashion", label: "Fashion" },
	{ value: "food", label: "Food" },
	{ value: "personal-care", label: "Personal care" },
	{ value: "electronics", label: "Electronics" },
];

const SEX_OPTIONS = [
	{ value: "all", label: "All genders" },
	{ value: "male", label: "Male" },
	{ value: "female", label: "Female" },
	{ value: "mixed", label: "Mixed / segmented" },
];

const DEFAULT_FORM = {
	merchantName: "",
	storeDomainUrl: "",
	merchantCategory: "fashion",
	targetSex: "all",
	targetAge: "",
	targetInterests: "",
};

function normalizeProfile(profile) {
	return {
		...DEFAULT_FORM,
		...(profile || {}),
	};
}

function SummaryItem({ label, value }) {
	return (
		<div className="onboarding-summary-item">
			<div className="onboarding-summary-label">{label}</div>
			<div className="onboarding-summary-value">{value || "—"}</div>
		</div>
	);
}

export default function OnboardingPage({ profile, onSave, onContinue }) {
	const [form, setForm] = useState(() => normalizeProfile(profile));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	useEffect(() => {
		setForm(normalizeProfile(profile));
	}, [profile]);

	const interests = useMemo(
		() =>
			form.targetInterests
				.split(",")
				.map((item) => item.trim())
				.filter(Boolean),
		[form.targetInterests],
	);

	const setField = (field) => (event) => {
		const value = event.target.value;
		setForm((prev) => ({ ...prev, [field]: value }));
	};

	const validate = () => {
		if (!form.merchantName.trim()) return "Merchant name is required.";
		if (!form.storeDomainUrl.trim()) return "Store domain URL is required.";

		try {
			const parsed = new URL(form.storeDomainUrl.trim());
			if (!["http:", "https:"].includes(parsed.protocol)) {
				return "Store domain URL must start with http:// or https://.";
			}
		} catch {
			return "Enter a valid store domain URL.";
		}

		if (!form.merchantCategory) return "Choose a merchant category.";
		return "";
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setSuccess("");

		const validationError = validate();
		if (validationError) {
			setError(validationError);
			return;
		}

		setSaving(true);
		try {
			const payload = {
				...form,
				merchantName: form.merchantName.trim(),
				storeDomainUrl: form.storeDomainUrl.trim(),
				targetAge: form.targetAge.trim(),
				targetInterests: form.targetInterests.trim(),
			};

			await mockApiCall(payload);
			onSave?.(payload);
			setSuccess("Onboarding details saved successfully.");
			onContinue?.();
		} catch (saveError) {
			setError(saveError?.message || "Unable to save onboarding details.");
		} finally {
			setSaving(false);
		}
	};

	const categoryLabel =
		CATEGORY_OPTIONS.find((item) => item.value === form.merchantCategory)
			?.label || "";
	const sexLabel =
		SEX_OPTIONS.find((item) => item.value === form.targetSex)?.label || "";

	return (
		<div className="page-container onboarding-page fade-in">
			<div className="page-header onboarding-header">
				<Badge variant="purple" dot>
					Getting started
				</Badge>
				<h1 className="page-title">Merchant onboarding</h1>
				<p className="page-subtitle">
					Complete the required business details below. Sex, age, and interests
					are optional and can be added now or later.
				</p>
			</div>

			<div className="onboarding-layout">
				<Card className="onboarding-form-card" title="Business details">
					<form onSubmit={handleSubmit}>
						{error && <Alert type="error">{error}</Alert>}
						{success && <Alert type="success">{success}</Alert>}

						<div className="form-group">
							<label className="form-label" htmlFor="merchantName">
								Merchant name *
							</label>
							<input
								id="merchantName"
								className="form-input"
								value={form.merchantName}
								onChange={setField("merchantName")}
								placeholder="e.g. Zara Tech Store"
								autoComplete="organization"
							/>
							<div className="form-hint">
								This is the public name of the merchant account.
							</div>
						</div>

						<div className="form-group">
							<label className="form-label" htmlFor="storeDomainUrl">
								Store domain URL *
							</label>
							<input
								id="storeDomainUrl"
								className="form-input"
								type="url"
								value={form.storeDomainUrl}
								onChange={setField("storeDomainUrl")}
								placeholder="https://your-store.com"
								autoComplete="url"
							/>
							<div className="form-hint">
								Use the main website or storefront domain linked to the account.
							</div>
						</div>

						<div className="form-row">
							<div className="form-group">
								<label className="form-label" htmlFor="merchantCategory">
									Merchant category *
								</label>
								<select
									id="merchantCategory"
									className="form-select"
									value={form.merchantCategory}
									onChange={setField("merchantCategory")}
								>
									{CATEGORY_OPTIONS.map((option) => (
										<option key={option.value} value={option.value}>
											{option.label}
										</option>
									))}
								</select>
								<div className="form-hint">
									Choose the closest category for personalization and analytics.
								</div>
							</div>

							<div className="form-group">
								<label className="form-label" htmlFor="targetSex">
									Targeted users: sex
								</label>
								<select
									id="targetSex"
									className="form-select"
									value={form.targetSex}
									onChange={setField("targetSex")}
								>
									{SEX_OPTIONS.map((option) => (
										<option key={option.value} value={option.value}>
											{option.label}
										</option>
									))}
								</select>
								<div className="form-hint">
									Optional. Select the main audience gender segment.
								</div>
							</div>
						</div>

						<div className="form-row">
							<div className="form-group">
								<label className="form-label" htmlFor="targetAge">
									Targeted users: age
								</label>
								<input
									id="targetAge"
									className="form-input"
									value={form.targetAge}
									onChange={setField("targetAge")}
									placeholder="e.g. 18-24, 25-34"
								/>
								<div className="form-hint">
									Optional. Add one or more age groups separated by commas.
								</div>
							</div>

							<div className="form-group">
								<label className="form-label" htmlFor="targetInterests">
									Targeted users: interests
								</label>
								<textarea
									id="targetInterests"
									className="form-textarea"
									value={form.targetInterests}
									onChange={setField("targetInterests")}
									placeholder="e.g. skincare, streetwear, healthy meals"
									rows={3}
								/>
								<div className="form-hint">
									Optional. Use commas to separate interests or buying
									motivations.
								</div>
							</div>
						</div>

						<Divider />

						<div className="onboarding-actions">
							<Button type="submit" variant="primary" loading={saving}>
								Save and continue
							</Button>
							<span className="onboarding-save-note">
								Your onboarding data will be stored for future visits.
							</span>
						</div>
					</form>
				</Card>

				<div className="onboarding-side-panel">
					<Card title="Live preview" className="onboarding-preview-card">
						<div className="onboarding-preview-hero">
							<div className="onboarding-avatar">
								{(form.merchantName || "M").slice(0, 1).toUpperCase()}
							</div>
							<div>
								<div className="onboarding-preview-name">
									{form.merchantName || "Merchant name"}
								</div>
								<div className="onboarding-preview-domain">
									{form.storeDomainUrl || "Store domain URL"}
								</div>
							</div>
						</div>

						<div className="onboarding-summary-grid">
							<SummaryItem label="Category" value={categoryLabel} />
							<SummaryItem label="Sex" value={sexLabel} />
							<SummaryItem label="Age" value={form.targetAge} />
						</div>

						<div style={{ marginTop: 18 }}>
							<div
								className="onboarding-summary-label"
								style={{ marginBottom: 8 }}
							>
								Interests
							</div>
							<div className="onboarding-chip-list">
								{interests.length ? (
									interests.map((interest) => (
										<span key={interest} className="onboarding-chip">
											{interest}
										</span>
									))
								) : (
									<span className="onboarding-empty-chip">
										No interests added yet
									</span>
								)}
							</div>
						</div>

						<Divider />

						<div className="onboarding-checklist">
							<div className="onboarding-checklist-title">What this powers</div>
							<ul>
								<li>Personalized dashboard context</li>
								<li>Store-aware AI recommendations</li>
								<li>Better audience segmentation</li>
							</ul>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
