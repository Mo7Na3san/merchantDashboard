// ============================================================
//  ShopAI — Products / Upload Page
// ============================================================

import { useState, useRef } from "react";
import {
	Card,
	Alert,
	Button,
	ProgressBar,
} from "../components/UIComponents.jsx";
import { MOCK_PRODUCTS } from "../data/mockData.js";
import {
	parseCSV,
	normalizeAndValidateRow,
	validateProducts,
	formatCurrency,
	formatNumber,
} from "../utils/businessLogic.js";
import { useDragDrop, useUploadProgress } from "../hooks/useHooks.js";

/* ----------------------------------------------------------
   Status Badge helper
   ---------------------------------------------------------- */
function statusBadge(status) {
	const map = {
		active: { label: "Active", cls: "badge-green" },
		low_stock: { label: "Low stock", cls: "badge-amber" },
		out_of_stock: { label: "Out of stock", cls: "badge-red" },
		error: { label: "Error", cls: "badge-red" },
	};
	return map[status] || { label: status, cls: "badge-gray" };
}

/* ----------------------------------------------------------
   Validation Summary Card
   ---------------------------------------------------------- */
function ValidationSummary({ summary, onConfirm, confirmed }) {
	if (!summary)
		return (
			<div
				style={{
					padding: "24px",
					textAlign: "center",
					color: "var(--text4)",
					fontSize: 13,
				}}
			>
				Upload a file to see validation results
			</div>
		);

	const { valid, errors, lowStock, outOfStock, total } = summary;

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{/* Stats grid */}
			<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
				{[
					{ label: "Rows parsed", value: total, color: "var(--text)" },
					{
						label: "Valid products",
						value: valid.length,
						color: "var(--green)",
					},
					{
						label: "Errors",
						value: errors.length,
						color: errors.length ? "var(--red)" : "var(--text3)",
					},
					{
						label: "Low / no stock",
						value: lowStock.length + outOfStock.length,
						color: lowStock.length ? "var(--amber)" : "var(--text3)",
					},
				].map((s) => (
					<div
						key={s.label}
						style={{
							background: "var(--bg3)",
							borderRadius: 10,
							padding: "12px 14px",
							border: "1px solid var(--border)",
						}}
					>
						<div
							style={{ fontSize: 11, color: "var(--text3)", marginBottom: 4 }}
						>
							{s.label}
						</div>
						<div
							style={{
								fontSize: 22,
								fontWeight: 700,
								fontFamily: "var(--font-head)",
								color: s.color,
							}}
						>
							{s.value}
						</div>
					</div>
				))}
			</div>

			{/* Alerts */}
			{errors.length > 0 && (
				<Alert type="error">
					{errors.length} row(s) have critical errors and will be skipped.
				</Alert>
			)}
			{lowStock.length > 0 && (
				<Alert type="warn">
					{lowStock.length} product(s) have low stock (≤ 5 units).
				</Alert>
			)}
			{outOfStock.length > 0 && (
				<Alert type="warn">
					{outOfStock.length} product(s) are currently out of stock.
				</Alert>
			)}
			{errors.length === 0 && valid.length > 0 && (
				<Alert type="success">All rows passed validation successfully.</Alert>
			)}

			{/* Confirm button */}
			{valid.length > 0 && (
				<Button variant="primary" full onClick={onConfirm} disabled={confirmed}>
					{confirmed
						? "✓ Saved — Assistant updated"
						: `Confirm & save ${valid.length} products`}
				</Button>
			)}
		</div>
	);
}

/* ----------------------------------------------------------
   Data Preview Table
   ---------------------------------------------------------- */
function PreviewTable({ products }) {
	if (!products.length) return null;

	return (
		<div className="table-wrap">
			<table>
				<thead>
					<tr>
						<th>#</th>
						<th>Name</th>
						<th>Price</th>
						<th>Category</th>
						<th>Description</th>
						<th>Stock</th>
						<th>Image</th>
						<th>Status</th>
						<th>Issues</th>
					</tr>
				</thead>
				<tbody>
					{products.map((p, i) => {
						const badge = statusBadge(p.status);
						return (
							<tr
								key={p.id}
								style={p.status === "error" ? { opacity: 0.65 } : {}}
							>
								<td style={{ color: "var(--text3)", fontSize: 11 }}>{i + 1}</td>
								<td
									className="td-primary"
									style={{
										maxWidth: 160,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
									}}
								>
									{p.name || <span className="td-error">Missing</span>}
								</td>
								<td>
									{typeof p.price === "number" ? (
										formatCurrency(p.price)
									) : (
										<span className="td-error">✗ {p.price || "Missing"}</span>
									)}
								</td>
								<td>
									{p.category ? (
										<span className="tag">{p.category}</span>
									) : (
										<span className="td-error">Missing</span>
									)}
								</td>
								<td
									style={{
										maxWidth: 180,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
									}}
								>
									{p.description || (
										<span style={{ color: "var(--text4)", fontSize: 11 }}>
											—
										</span>
									)}
								</td>
								<td>
									{typeof p.stock === "number" && p.stock >= 0 ? (
										p.stock === 0 ? (
											<span style={{ color: "var(--amber)" }}>0</span>
										) : (
											formatNumber(p.stock)
										)
									) : (
										<span className="td-error">✗ Invalid</span>
									)}
								</td>
								<td>
									{p.imageUrl ? (
										<span className="badge badge-green">✓</span>
									) : (
										<span style={{ color: "var(--text4)", fontSize: 11 }}>
											—
										</span>
									)}
								</td>
								<td>
									<span className={`badge ${badge.cls}`}>{badge.label}</span>
								</td>
								<td
									style={{ fontSize: 11, color: "var(--red)", maxWidth: 180 }}
								>
									{p._errors && p._errors.length > 0
										? p._errors.join(" · ")
										: "—"}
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
   Upload Zone
   ---------------------------------------------------------- */
function UploadZone({ onFile, isDragging, uploadState }) {
	const fileRef = useRef();

	const { isDragging: dragHook, handlers } = useDragDrop(onFile);
	const activeDrag = isDragging || dragHook;

	return (
		<div
			className={`upload-zone ${activeDrag ? "drag-active" : ""}`}
			{...handlers}
			onClick={() => uploadState.status === "idle" && fileRef.current.click()}
		>
			<input
				ref={fileRef}
				type="file"
				accept=".csv"
				style={{ display: "none" }}
				onChange={(e) => e.target.files[0] && onFile(e.target.files[0])}
			/>

			{uploadState.status === "idle" && (
				<>
					<div className="upload-icon">📂</div>
					<div className="upload-title">Drop your CSV file here</div>
					<div className="upload-sub">or click to browse · Max 10 MB</div>
					<div className="upload-file-types">
						<span className="badge badge-gray">.csv</span>
					</div>
				</>
			)}

			{(uploadState.status === "uploading" ||
				uploadState.status === "parsing") && (
				<>
					<div className="upload-icon">⏳</div>
					<div className="upload-title">{uploadState.message}</div>
					<div style={{ width: "80%", margin: "16px auto 0" }}>
						<ProgressBar value={uploadState.progress} />
						<div
							style={{
								textAlign: "center",
								fontSize: 12,
								color: "var(--text3)",
								marginTop: 6,
							}}
						>
							{Math.round(uploadState.progress)}%
						</div>
					</div>
				</>
			)}

			{uploadState.status === "done" && (
				<>
					<div className="upload-icon">✅</div>
					<div className="upload-title">File processed successfully</div>
					<div className="upload-sub">
						Review the data below before confirming
					</div>
				</>
			)}

			{uploadState.status === "error" && (
				<>
					<div className="upload-icon">❌</div>
					<div className="upload-title">Upload failed</div>
					<div className="upload-sub" style={{ color: "var(--red)" }}>
						{uploadState.message}
					</div>
				</>
			)}
		</div>
	);
}

/* ----------------------------------------------------------
   Products Page
   ---------------------------------------------------------- */
export default function ProductsPage({ products, setProducts, logActivity }) {
	const [preview, setPreview] = useState(products);
	const [summary, setSummary] = useState(() => validateProducts(products));
	const [confirmed, setConfirmed] = useState(false);
	const [fileError, setFileError] = useState(null);
	const uploadState = useUploadProgress();

	const hydrateRows = (rows) =>
		rows.map((raw, i) => normalizeAndValidateRow(raw, i + 1));

	const setImportedProducts = (rows) => {
		const normalized = hydrateRows(rows);
		setPreview(normalized);
		setSummary(validateProducts(normalized));
		setFileError(null);
	};

	const readFileAsText = (file) =>
		new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result || ""));
			reader.onerror = () =>
				reject(new Error("Unable to read the selected file."));
			reader.readAsText(file);
		});

	const handleFile = async (file) => {
		setConfirmed(false);
		setFileError(null);
		uploadState.startUpload(file.name);

		try {
			const text = await readFileAsText(file);
			const { rows } = parseCSV(text);

			if (!rows.length) {
				throw new Error("The CSV file does not contain any data rows.");
			}

			setImportedProducts(rows);
		} catch (error) {
			setPreview([]);
			setSummary({
				valid: [],
				errors: [],
				lowStock: [],
				outOfStock: [],
				total: 0,
			});
			setFileError(error.message || "Failed to process the CSV file.");
		}
	};

	const handleConfirm = () => {
		const valid = preview.filter((p) => p._valid !== false);
		setProducts(valid);
		setConfirmed(true);
		logActivity?.(
			`Product catalog saved — ${valid.length} product${valid.length !== 1 ? "s" : ""} imported`,
			"success",
		);
	};

	const handleUseDemoData = () => {
		setConfirmed(false);
		uploadState.startUpload("demo-products.csv");
		const demoRows = MOCK_PRODUCTS.map((raw) => ({
			product_name: raw.name,
			price: raw.price,
			category: raw.category,
			description: raw.description,
			image_url: raw.imageUrl,
			stock: raw.stock,
		}));
		setImportedProducts(demoRows);
	};

	return (
		<div className="page-container fade-in">
			{/* Header */}
			<div className="page-header">
				<h1 className="page-title">Product Catalog</h1>
				<p className="page-subtitle">
					Upload your product data to power the AI shopping assistant. Supports
					CSV files.
				</p>
			</div>

			{/* Upload + Validation row */}
			<div className="grid-2 mb-5">
				{/* Left: Upload zone + actions */}
				<div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
					<UploadZone onFile={handleFile} uploadState={uploadState} />
					{fileError && <Alert type="error">{fileError}</Alert>}
					<div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
						<Button variant="ghost" size="sm" onClick={handleUseDemoData}>
							✦ Load demo data
						</Button>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => {
								const csv =
									'product_name,price,category,description,image_url,stock\n"Example Product",29.99,Electronics,"A great product","",100';
								const blob = new Blob([csv], { type: "text/csv" });
								const url = URL.createObjectURL(blob);
								const a = document.createElement("a");
								a.href = url;
								a.download = "shopai-template.csv";
								a.click();
								URL.revokeObjectURL(url);
							}}
						>
							↓ Download template
						</Button>
						{uploadState.status !== "idle" && (
							<Button variant="ghost" size="sm" onClick={uploadState.reset}>
								✕ Clear
							</Button>
						)}
					</div>

					{/* Column requirements */}
					<Card size="sm" title="Required columns">
						<div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
							{[
								"product_name",
								"price",
								"category",
								"description",
								"image_url",
								"stock",
							].map((col) => (
								<span
									key={col}
									className="tag"
									style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
								>
									{col}
								</span>
							))}
						</div>
						<p
							style={{
								marginTop: 10,
								fontSize: 12,
								color: "var(--text3)",
								lineHeight: 1.5,
							}}
						>
							Prices must be numeric. Stock must be a non-negative integer. Rows
							with critical errors are highlighted and excluded from the save.
						</p>
					</Card>
				</div>

				{/* Right: Validation summary */}
				<Card title="✦ Validation Summary">
					<ValidationSummary
						summary={uploadState.status !== "idle" ? summary : null}
						onConfirm={handleConfirm}
						confirmed={confirmed}
					/>
				</Card>
			</div>

			{/* Data preview table */}
			{preview.length > 0 && uploadState.status !== "idle" && (
				<Card
					title={`📋 Data Preview — ${preview.length} rows`}
					action={
						<span style={{ fontSize: 12, color: "var(--text3)" }}>
							Scroll right to see all columns →
						</span>
					}
				>
					<PreviewTable products={preview} />
				</Card>
			)}

			{/* Empty state when no upload yet */}
			{uploadState.status === "idle" && preview.length === 0 && (
				<Card>
					<div style={{ padding: "32px", textAlign: "center" }}>
						<div style={{ fontSize: 36, marginBottom: 12, opacity: 0.3 }}>
							📭
						</div>
						<div
							style={{
								fontSize: 15,
								fontFamily: "var(--font-head)",
								color: "var(--text)",
								marginBottom: 6,
							}}
						>
							No products uploaded yet
						</div>
						<div style={{ fontSize: 13, color: "var(--text3)" }}>
							Upload a CSV file above to get started.
						</div>
					</div>
				</Card>
			)}
		</div>
	);
}
