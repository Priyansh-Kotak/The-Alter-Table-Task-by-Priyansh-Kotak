# Design Guidelines: Unified Event Analytics Engine

## Design Approach
**Design System**: Material Design + Carbon Design System hybrid
**Rationale**: Analytics platforms require information-dense layouts, clear data hierarchy, and functional patterns that prioritize readability and efficiency. This system combination excels at data visualization and developer-focused interfaces.

## Typography System

**Font Families** (Google Fonts):
- Primary: 'Inter' (UI text, data labels, navigation)
- Monospace: 'JetBrains Mono' (API keys, code snippets, technical data)

**Hierarchy**:
- Hero/H1: text-5xl, font-bold
- Section Headers/H2: text-3xl, font-semibold
- Card Titles/H3: text-xl, font-semibold
- Body Text: text-base, font-normal
- Data Labels: text-sm, font-medium
- Metric Numbers: text-4xl, font-bold (dashboard stats)
- Code/API Keys: text-sm, font-mono

## Spacing System
**Tailwind Units**: Consistently use 4, 6, 8, 12, 16, 24
- Component padding: p-6 or p-8
- Section spacing: py-16 or py-24
- Card gaps: gap-6
- Form field spacing: space-y-4
- Dashboard grid gaps: gap-8

## Layout Architecture

### Marketing/Landing Page
**Hero Section** (h-screen with content centered):
- Bold headline explaining "Track Every Event, Understand Every User"
- Subheading emphasizing developer-friendly integration
- Dual CTAs: "Start Free Trial" (primary) + "View Documentation" (secondary)
- Large hero image: Dashboard preview/analytics visualization mockup showing graphs and metrics
- Trust indicators below: "Processing 1M+ events daily • 99.9% uptime • SOC 2 compliant"

**Features Section** (3-column grid on desktop, stack on mobile):
- Icon + Title + Description cards for: Real-time Analytics, API Key Management, Multi-platform Support, Redis Caching, Custom Events, Advanced Filtering
- Each card: p-8, rounded-lg borders

**Integration Code Preview Section**:
- Two-column layout: Left shows code snippet in monospace font, Right explains simplicity
- Include actual code example with syntax highlighting styling

**Analytics Dashboard Preview**:
- Full-width screenshot/mockup of the dashboard showing charts and metrics
- Caption: "Monitor events in real-time with intuitive dashboards"

**Pricing/CTA Section**:
- Centered content, generous py-24
- Large CTA button with supporting text about free tier

**Footer**:
- Four-column grid: Product links, Resources, Company, Contact
- Newsletter signup form
- Social links, copyright

### Dashboard Application

**Top Navigation Bar** (fixed, h-16):
- Logo left
- App selector dropdown (if multiple apps registered)
- User profile menu right with Google profile picture
- API key quick-copy button

**Sidebar Navigation** (w-64, fixed left):
- Icon + label links for: Overview, Events, API Keys, Settings, Documentation
- Active state with left border accent

**Main Content Area** (ml-64, p-8):
- Page title (text-3xl) with breadcrumbs
- Content in max-w-7xl container

**Dashboard Overview Layout**:
- Metrics cards row (4 cards): Total Events, Unique Users, Active Apps, API Requests
  - Each card: p-6, displays large number (text-4xl) with label below
- Charts section below (2-column grid):
  - Events over time (line chart)
  - Device distribution (pie/donut chart)
- Recent events table at bottom

**API Keys Management Page**:
- Action bar at top: "Generate New API Key" button (primary)
- Keys displayed as cards (not table) with:
  - App name/label (text-xl)
  - Masked API key with "Copy" and "Regenerate" icons
  - Created date, expiration date
  - Revoke button (destructive styling)

**Analytics/Events Page**:
- Filter bar (sticky): Date range picker, Event type dropdown, App selector
- Results section: Event summary cards + data table
- Pagination at bottom

## Component Library

**Cards**: rounded-lg, border, p-6, with subtle shadow
**Buttons**: 
- Primary: px-6 py-3, rounded-lg, font-medium
- Secondary: outlined variant
- Icon buttons: p-2, rounded-md

**Forms**:
- Labels: text-sm, font-medium, mb-2
- Inputs: p-3, rounded-lg, border, w-full
- Focus states with ring offset

**Data Tables**:
- Header row with text-sm, font-semibold
- Alternating row treatment for readability
- Monospace font for technical data columns (IPs, timestamps)

**Charts**: Use Chart.js or Recharts with clean, minimal styling

**Modals**: 
- Centered overlay with backdrop blur
- Max-width constraints: max-w-2xl
- Close button top-right

**Toast Notifications**: Top-right corner, slide-in animation for success/error messages

## Images

**Hero Image**: Full-width dashboard mockup showing analytics graphs, event lists, and metrics. Should feel professional and data-rich. Position behind or beside hero text depending on layout choice.

**Dashboard Previews**: Include 2-3 polished screenshots of the actual dashboard interface in the marketing page to show the product in action.

**Icons**: Use Heroicons throughout for consistency - outline style for navigation, solid style for buttons and emphasis.

## Key Principles

**Data Clarity**: Use ample whitespace around metrics and charts
**Developer Focus**: Monospace fonts for technical content, clear code examples
**Scannable Information**: Card-based layouts over dense tables where possible
**Responsive Behavior**: Stack multi-column layouts on mobile (always single column below md breakpoint)
**Accessibility**: Maintain consistent form input styling, proper label associations, keyboard navigation support