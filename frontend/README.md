# SDG Dashboard — Frontend

React application for the SDG Impact Measurement Dashboard.

---

## Quick Start

```bash
cd frontend
npm install
npm start     # development server on http://localhost:3004
npm run build # production build → build/
```

---

## Tech Stack

- React 18
- React Router v6
- Chart.js + Highcharts (data visualisation)
- Tailwind CSS
- Axios (API calls)

---

## Folder Structure

```
frontend/
├── public/                 # Static assets and index.html
├── src/
│   ├── App.js              # Root component and all routes
│   ├── index.js            # Entry point
│   │
│   ├── pages/              # Route-level page components
│   │   ├── Dashboard.jsx
│   │   ├── Analytics.jsx           # /analytics
│   │   ├── AdvancedAnalytics.jsx   # /advanced-analytics
│   │   ├── ChallengeExplorer.jsx
│   │   ├── ChallengeDetail.jsx
│   │   ├── SDGDetail.jsx
│   │   ├── Search.jsx
│   │   ├── About.jsx
│   │   ├── ActionSubmit.jsx
│   │   ├── auth/           # Login, Register
│   │   ├── social/         # Feed, Profile, Leaderboard, UserList, EditProfile
│   │   ├── challenges/     # MyChallenges, ChallengeComplete
│   │   ├── admin/          # AdminDashboard, AdminAnalytics, AdminChallenges, AdminUsers
│   │   └── advanced-analytics/views/
│   │       ├── overview/           # PerformanceSummary, Alerts
│   │       ├── sdg-impact/         # SDGSummary, GoalDistribution, TargetAchievement,
│   │       │                       # Interconnections, ImpactTimeline
│   │       ├── user-analytics/     # EngagementOverview, ActivityPatterns, ChurnRisk, etc.
│   │       ├── challenge-analytics/# CompletionRates, DifficultyAnalysis, etc.
│   │       ├── social-analytics/   # PostEngagement, CommentActivity, etc.
│   │       ├── geographic/         # DistributionMap, ByCountry, RegionalTrends
│   │       └── predictive/         # ForecastingModels, TrendPredictions, RiskAlerts
│   │
│   ├── components/         # Reusable UI components
│   │   ├── advanced-analytics/
│   │   │   ├── cards/      # StatCard, ChartCard, AlertBanner
│   │   │   ├── charts/     # ThemedBarChart, ThemedLineChart, ThemedSankeyChart, etc.
│   │   │   ├── common/     # LoadingState, ErrorState, EmptyState
│   │   │   ├── layout/     # Sidebar, Header, ThemeToggle
│   │   │   └── tables/     # LeaderboardTable, DataTable, ProgressBar, RankBadge
│   │   ├── analytics/      # ActivityEngagementChart, SDGCarousel, SDGDetailView
│   │   ├── auth/           # ProtectedRoute
│   │   ├── challenge/      # CompleteForm, JoinButton, ProgressCard, VerificationBadge
│   │   ├── charts/         # BarChart, LineChart, DoughnutChart, RadarChart, etc.
│   │   ├── common/         # Button, Card, Badge, AnimatedNumber, LoadingSpinner
│   │   ├── dashboard/      # LiveActivity
│   │   ├── sdg/            # SDGCard
│   │   ├── search/
│   │   ├── social/         # PostCard, PostCreate, CommentSection, LikeButton, etc.
│   │   └── OAuthRedirectHandler.jsx
│   │
│   ├── context/            # React context providers
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   │
│   ├── services/
│   │   └── api.js          # All API calls (axios)
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   └── formatters.js
│   │
│   └── archive/            # Superseded — do not import
│       ├── pages/          # AnalyticsEnhanced, analytics-tabs, backup files
│       ├── components/     # GoogleAnalyticsView, PowerBIView, etc.
│       ├── config/         # googleAnalytics.js
│       └── services/       # googleAnalytics.js
│
├── docs/                   # Reference documentation
│   ├── DEPENDENCIES.md
│   ├── PROPERTY_ID_CONFIGURED.md
│   ├── REDIRECT_MODE_SETUP.md
│   └── check-oauth.sh
│
└── build/                  # Generated — gitignored, do not commit
```

---

## Key Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Dashboard | Main dashboard |
| `/analytics` | Analytics | SDG analytics (tab view) |
| `/advanced-analytics` | AdvancedAnalytics | Full analytics suite |
| `/challenges` | ChallengeExplorer | Browse challenges |
| `/challenges/:id` | ChallengeDetail | Challenge detail |
| `/sdgs/:id` | SDGDetail | SDG detail |
| `/feed` | Feed | Social feed |
| `/profile/:id` | Profile | User profile |
| `/leaderboard` | Leaderboard | Rankings |
| `/admin` | AdminDashboard | Admin panel |

---

## Environment

```env
REACT_APP_API_URL=http://localhost:3000
```

---

## References

- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Chart.js](https://www.chartjs.org/)
- [Highcharts](https://www.highcharts.com/)
