-- ============================================
-- Seed Data: Page Layouts
-- Author: Nishitha Thatha Anil
-- Default server-driven UI layouts for all main pages.
-- Each slug maps to a frontend route.
-- structure.modules defines which components render and in what order.
-- ============================================

INSERT INTO page_layouts (id, slug, name, structure, is_active, version) VALUES

('layout_home',
 'home',
 'Home Feed',
 '{
   "modules": [
     { "type": "HeroBanner",       "props": { "showWelcome": true, "showStats": true } },
     { "type": "SDGProgressBar",   "props": { "compact": true } },
     { "type": "ActivityFeed",     "props": { "limit": 20, "filter": "all" } },
     { "type": "FeaturedChallenges","props": { "limit": 4 } }
   ]
 }',
 true, 1),

('layout_dashboard',
 'dashboard',
 'User Dashboard',
 '{
   "modules": [
     { "type": "UserStatsCard",    "props": { "showPoints": true, "showRank": true, "showBadges": true } },
     { "type": "SDGProgressWheel", "props": { "showAll17": true } },
     { "type": "ActiveChallenges", "props": { "limit": 5, "status": "in_progress" } },
     { "type": "RecentActivity",   "props": { "limit": 10 } },
     { "type": "FollowingSummary", "props": { "limit": 5 } }
   ]
 }',
 true, 1),

('layout_challenges',
 'challenges',
 'Challenges Explorer',
 '{
   "modules": [
     { "type": "ChallengeFilters", "props": { "showDifficulty": true, "showSDG": true, "showAgeGroup": true } },
     { "type": "ChallengeGrid",    "props": { "pageSize": 12, "sortDefault": "popular" } },
     { "type": "FeaturedBanner",   "props": { "showFeaturedOnly": true } }
   ]
 }',
 true, 1),

('layout_leaderboard',
 'leaderboard',
 'Leaderboard',
 '{
   "modules": [
     { "type": "LeaderboardTable", "props": { "limit": 50, "showSDGBreakdown": true } },
     { "type": "TopContributors",  "props": { "limit": 3, "highlight": true } },
     { "type": "SDGLeaderboard",   "props": { "showPerSDG": true } }
   ]
 }',
 true, 1),

('layout_analytics',
 'analytics',
 'Analytics Dashboard',
 '{
   "modules": [
     { "type": "AnalyticsNav",       "props": { "views": ["overview","cohort","churn","geo","network","timeline"] } },
     { "type": "SDGImpactTimeline",  "props": { "defaultRange": "6months" } },
     { "type": "CohortRetention",    "props": {} },
     { "type": "GeographicHeatMap",  "props": { "defaultZoom": 2 } },
     { "type": "SocialNetworkGraph", "props": { "maxNodes": 100 } },
     { "type": "ChurnRiskPanel",     "props": { "threshold": 0.7 } }
   ]
 }',
 true, 1),

('layout_profile',
 'profile',
 'User Profile',
 '{
   "modules": [
     { "type": "ProfileHeader",      "props": { "showFollowButton": true, "showSDGBadges": true } },
     { "type": "UserPostsFeed",      "props": { "limit": 12 } },
     { "type": "CompletedChallenges","props": { "limit": 10, "showVerified": true } },
     { "type": "FollowersList",      "props": { "limit": 6, "showMutuals": true } }
   ]
 }',
 true, 1),

('layout_admin',
 'admin',
 'Admin Panel',
 '{
   "modules": [
     { "type": "AdminNav",         "props": { "sections": ["users","challenges","posts","analytics","system"] } },
     { "type": "PlatformStats",    "props": { "showRealtime": true } },
     { "type": "FlaggedContent",   "props": { "limit": 20, "autoRefresh": true } },
     { "type": "PendingVerifications", "props": { "limit": 20 } },
     { "type": "AuditLogViewer",   "props": { "limit": 50 } }
   ]
 }',
 true, 1);

DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 7 page layout records (home, dashboard, challenges, leaderboard, analytics, profile, admin)';
END $$;
