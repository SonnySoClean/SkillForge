# SkillForge Design Guidelines

## Design Approach

**Selected Approach**: Design System + Reference Hybrid
- **Primary Reference**: Linear (clean data presentation, professional dashboard aesthetic)
- **Secondary Influences**: Notion (approachable onboarding), Stripe (restrained color usage, clear CTAs)
- **Rationale**: SkillForge is a data-intensive productivity tool requiring clarity, trust, and efficient information hierarchy. Linear's sophisticated minimalism paired with Notion's friendly onboarding creates the perfect balance for freelancers analyzing career data.

## Core Design Principles

1. **Data-First Clarity**: Information hierarchy prioritizes actionable insights over decoration
2. **Professional Trust**: Clean, restrained design builds credibility for career-critical decisions
3. **Scannable Efficiency**: Users should grasp trends at a glance before diving deeper
4. **Guided Discovery**: Progressive disclosure from overview → details → actions

---

## Typography System

**Font Families** (via Google Fonts):
- **Primary**: Inter (headings, UI, data labels) - weights: 400, 500, 600, 700
- **Accent**: JetBrains Mono (code snippets, skill tags, GitHub usernames) - weight: 400

**Type Scale**:
- **Hero/H1**: text-5xl (48px) font-bold - landing hero, major dashboard sections
- **H2**: text-3xl (30px) font-semibold - section headers, card titles
- **H3**: text-xl (20px) font-semibold - subsection headers, metric labels
- **Body**: text-base (16px) font-normal - primary content, descriptions
- **Small**: text-sm (14px) - secondary info, captions, metadata
- **Micro**: text-xs (12px) - chart labels, timestamps, auxiliary data

---

## Layout System

**Spacing Primitives** (Tailwind units):
- **Micro spacing**: 2, 3 (tight groupings, form fields)
- **Standard spacing**: 4, 6, 8 (cards, component padding)
- **Section spacing**: 12, 16, 20 (major layout divisions)
- **Hero/Marketing**: 24, 32 (landing page sections)

**Grid System**:
- **Dashboard**: 12-column grid with flexible spans
- **Marketing**: max-w-7xl container, 3-column feature grids on desktop
- **Content width**: max-w-5xl for main content areas
- **Sidebar**: Fixed 280px width on desktop, full-width mobile

**Responsive Breakpoints**:
- Mobile-first approach: base → md: (768px) → lg: (1024px) → xl: (1280px)

---

## Component Library

### Navigation
**Top Bar** (Dashboard):
- Fixed height: h-16
- Logo left, user profile/settings right
- Search bar center (if needed for future features)
- Subtle bottom border for depth

**Sidebar** (Dashboard):
- Sticky navigation with: Dashboard, Trends, Profile Sync, Predictions, Settings
- Active state: subtle background highlight + accent border-left
- Icon + label format (use Heroicons)

### Cards & Containers
**Primary Card**:
- Rounded corners: rounded-xl
- Padding: p-6 (desktop), p-4 (mobile)
- Subtle shadow: shadow-sm with border
- Hover state: shadow-md transition

**Stat/Metric Cards**:
- Compact: p-4
- Large number display (text-3xl font-bold)
- Label below (text-sm opacity-70)
- Optional trend indicator (↑/↓ with percentage)

**Skill Cards**:
- Horizontal layout: Icon/Logo + Skill Name + Level Bar + Demand Score
- Padding: p-3
- Use JetBrains Mono for skill names
- Visual progress bar (h-2 rounded-full background)

### Forms & Inputs
**Input Fields**:
- Height: h-12
- Padding: px-4
- Rounded: rounded-lg
- Border focus state with ring (ring-2 ring-offset-1)
- Placeholder text: opacity-50

**Buttons**:
- **Primary CTA**: px-6 py-3, rounded-lg, font-medium
- **Secondary**: Same size, outlined variant
- **Small**: px-4 py-2, text-sm
- Hover: Slight scale (scale-105) + shadow increase

**GitHub Sync Input**:
- Combined input + button in single container
- Input left, "Sync Profile" button right
- Height: h-14 for prominence

### Data Visualization
**Chart Containers**:
- Full-width with aspect-ratio constraint
- Padding: p-6
- Title above chart (text-xl font-semibold mb-4)
- Chart.js with custom theming (thin gridlines, clear axes)

**Trend Graphs**:
- Line charts: 2px stroke width, rounded joins
- Area fills: Subtle gradient (10% opacity)
- Grid: Minimal, subtle horizontal lines only
- Tooltips: Clean cards with metric + date

**Prediction Cards**:
- Icon left (Heroicons: lightbulb, trending-up, etc.)
- Heading: "AI Prediction" (text-lg font-semibold)
- Body text: 2-3 sentences with actionable insight
- CTA button: "View Courses" or "Update Skills"

### Freemium Elements
**Usage Counter**:
- Subtle banner at top of dashboard: "2 of 3 free scans used"
- Progress bar visual (w-full h-1.5)
- "Upgrade to Pro" link inline

**Upgrade Modal/Banner**:
- Centered modal: max-w-md
- Clear pricing: "$9.99/month for unlimited scans"
- Feature comparison list (3-4 items)
- Prominent CTA button

---

## Page-Specific Layouts

### Landing Page
**Hero Section** (h-screen with centered content):
- Large headline: "Analyze Your Skills. Predict Your Career."
- Subheading: 2-line value prop (max-w-2xl)
- CTA buttons: "Start Free" (primary) + "See How It Works" (secondary)
- **Hero Image**: Right-side dashboard preview mockup showing charts/trends (w-1/2 on desktop)
- Background: Subtle gradient or mesh pattern (very low contrast)

**Features Section** (py-24):
- 3-column grid (grid-cols-1 md:grid-cols-3 gap-8)
- Each feature: Icon (w-12 h-12) + Title + 2-sentence description
- Features: "GitHub Sync", "Trend Radar", "AI Predictions"

**How It Works** (py-20):
- 3-step process with numbered cards (1, 2, 3)
- Each step: Large number + Screenshot/illustration + Description
- Visual flow indicators (arrows between steps)

**Pricing Section** (py-24):
- 2-column comparison: Free vs Pro
- Cards with feature checkmarks
- Prominent CTAs in each column

**Footer**:
- 3-column grid: Product links, Support, Social/Legal
- Newsletter signup form (email input + submit)
- Copyright + "Built with ❤️ for freelancers"

### Dashboard (Post-Login)
**Layout**: Sidebar (left, 280px) + Main content area
**Main Area Sections**:
1. **Welcome Header**: "Welcome back, [Name]" + Quick stats (Total Skills, Last Sync, Usage Count)
2. **Skill Overview Grid**: 2-column grid showing top 6 skills as cards
3. **Trend Chart**: Full-width line chart showing demand trends over 6 months
4. **AI Predictions Panel**: 2-3 prediction cards with recommendations
5. **Quick Actions**: "Sync GitHub Again", "Analyze Trends", "Upgrade"

### Profile Sync Page
- Large centered form (max-w-xl)
- GitHub username input with logo/icon
- "Sync Now" button (full-width, h-14)
- Below form: Recent syncs list (timestamp + skill count)
- If synced: Display extracted skills in grid (pills/tags)

### Trend Analysis Results
- Split view: Skills list (left, w-1/3) + Detailed chart (right, w-2/3)
- Filter controls: Time range selector (1M, 3M, 6M, 1Y)
- Metric cards above chart: "Avg Demand Score", "Growth Rate", "Job Matches"

---

## Images

1. **Landing Hero Image**: Dashboard preview mockup (right side, 50% width on desktop)
   - Shows: Chart visualization, skill cards, clean UI
   - Style: Perspective view, subtle shadow
   
2. **How It Works Section**: Step-by-step screenshots
   - Step 1: GitHub profile input screen
   - Step 2: Skills extraction visualization
   - Step 3: Trend chart with predictions

3. **Feature Icons**: Use Heroicons for all feature icons (chart-bar, code-bracket, light-bulb, etc.)

---

## Accessibility & Interactions

- Focus states: Consistent ring-2 ring-offset-2 on all interactive elements
- Keyboard navigation: Full support for tab order
- ARIA labels: All charts, icons, and interactive elements
- Loading states: Skeleton loaders for charts (animate-pulse)
- Error states: Inline validation with clear messaging
- Success feedback: Toast notifications (top-right, auto-dismiss)

---

**Key Differentiators**: This design balances LinkedIn's professional credibility with Linear's modern efficiency. Freemium elements are present but non-intrusive. The focus is on making complex career data feel approachable and actionable through clear hierarchy and thoughtful data visualization.