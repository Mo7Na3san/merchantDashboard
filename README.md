# ShopAI — Merchant Dashboard

A production-grade SaaS dashboard for e-commerce merchants to manage products,
configure an AI shopping assistant, and handle subscriptions.

## Tech Stack

| Layer       | Technology                             |
|-------------|----------------------------------------|
| UI          | React 18 (functional components + hooks) |
| Business Logic | Vanilla JavaScript (no Redux)       |
| Bundler     | Vite 5                                 |
| Styling     | Plain CSS (no frameworks)              |
| AI          | Anthropic Claude API (claude-sonnet-4) |
| Fonts       | Syne (headings) + DM Sans (body)       |

## Project Structure

```
shopai-dashboard/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                  # Entry point
    ├── App.jsx                   # Root + router
    ├── styles/
    │   └── global.css            # Full design system
    ├── data/
    │   └── mockData.js           # Mock products, plans, billing
    ├── utils/
    │   └── businessLogic.js      # Vanilla JS: CSV parse, validation, formatting
    ├── hooks/
    │   └── useHooks.js           # Custom React hooks
    ├── components/
    │   ├── Layout.jsx            # Sidebar + Topbar
    │   └── UIComponents.jsx      # Reusable: Toggle, Button, Card, Badge, etc.
    └── pages/
        ├── DashboardPage.jsx     # Stats, charts, activity feed
        ├── ProductsPage.jsx      # Drag-drop upload, CSV parse, validation table
        ├── AssistantPage.jsx     # Live AI chat (Claude API)
        ├── WidgetPage.jsx        # Widget config + live preview + embed code
        ├── SubscriptionPage.jsx  # Pricing table, upgrade/downgrade
        └── BillingPage.jsx       # Invoices, payment, account settings
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open browser
open http://localhost:3000
```

## Pages & Features

### Dashboard
- 4 KPI stat cards (products, queries, conversion, revenue)
- Weekly bar chart for AI interactions
- Real-time activity feed
- Product snapshot table with validation status

### Products (Upload)
- Drag-and-drop file upload (.csv / .xlsx)
- Animated upload progress bar
- Vanilla JS CSV parser (`businessLogic.js`)
- Row-level validation with error highlighting
- Confirm & save flow

### AI Assistant
- Live Claude-powered chat (claude-sonnet-4)
- Product catalog injected into system prompt
- Typing indicator animation
- Quick prompt suggestions
- Clear conversation button

### Widget Settings
- Position picker (4 corners)
- Light / dark theme toggle
- Accent color swatches + custom picker
- Welcome message editor
- Language selector (8 languages)
- Live widget preview
- Auto-generated JavaScript embed snippet

### Subscription
- 3-tier pricing: Free / Basic / Pro
- Monthly / yearly billing toggle (~20% savings)
- Animated upgrade/downgrade with mock API
- Feature comparison list

### Billing & Account
- Invoice history table with PDF download
- Payment method form (UI mock)
- Account details (store name, email, phone)
- Password change with validation
- Notification preferences toggles
- Danger zone (delete account)

## Embed Code Example

```html
<!-- ShopAI Widget -->
<script>
  (function(w,d,s,o,f,js,fjs){
    w['ShopAI']=o;w[o]=w[o]||function(){
    (w[o].q=w[o].q||[]).push(arguments)};
    js=d.createElement(s);fjs=d.getElementsByTagName(s)[0];
    js.id='shopai-sdk';js.src=f;js.async=1;
    fjs.parentNode.insertBefore(js,fjs);
  }(window,document,'script','shopai','https://cdn.shopai.io/v2/widget.js'));

  shopai('init', {
    apiKey:      'sk-shopai-xxxx',
    position:    'bottom-right',
    theme:       'dark',
    accentColor: '#7c6cfa',
    welcomeMsg:  "Hi! How can I help today?",
    language:    'en',
    enabled:      true,
  });
</script>
```

## Design System

The entire design is token-based via CSS custom properties in `global.css`:

- **Colors**: `--bg`, `--bg2–5`, `--border`, `--accent`, semantic (`--green`, `--amber`, `--red`, `--blue`)
- **Typography**: `--font-head` (Syne), `--font-body` (DM Sans), `--font-mono`
- **Spacing**: `--radius-sm/md/lg/xl`, rem-based vertical rhythm
- **Transitions**: `--t-fast`, `--t-base`, `--t-slow`

## CSV Product Template

```csv
product_name,price,category,description,image_url,stock
"Wireless Earbuds",79.99,Electronics,"HD audio 24h battery","https://...",142
"Yoga Mat",55.00,Fitness,"6mm non-slip TPE","https://...",87
```

**Required columns:** `product_name`, `price`, `category`, `description`, `image_url`, `stock`
