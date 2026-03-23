-- ============================================
-- Seed Data: App Configs
-- Author: Nishitha Thatha Anil
-- Runtime configuration: feature flags, navigation, and platform settings.
-- The app reads these at startup (or on cache expiry) instead of hard-coding.
-- ============================================

INSERT INTO app_configs (id, key, value, description) VALUES

('config_feature_flags',
 'feature_flags',
 '{
   "google_auth":           true,
   "blockchain_proof":      true,
   "ipfs_storage":          false,
   "analytics_dashboard":   true,
   "social_feed":           true,
   "leaderboard":           true,
   "challenge_verification":true,
   "email_notifications":   false,
   "push_notifications":    false,
   "dark_mode":             true,
   "server_driven_ui":      true,
   "page_layout_overrides": true,
   "admin_panel":           true,
   "data_export":           false
 }',
 'Feature flags — enable/disable platform features without a deploy'),

('config_main_navigation',
 'main_navigation',
 '{
   "items": [
     { "label": "Home",        "href": "/",              "icon": "Home",       "auth": false },
     { "label": "Challenges",  "href": "/challenges",    "icon": "Target",     "auth": false },
     { "label": "Dashboard",   "href": "/dashboard",     "icon": "LayoutDashboard", "auth": true },
     { "label": "Leaderboard", "href": "/leaderboard",   "icon": "Trophy",     "auth": false },
     { "label": "Analytics",   "href": "/analytics",     "icon": "BarChart2",  "auth": true, "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "label": "Admin",       "href": "/admin",         "icon": "Settings",   "auth": true, "roles": ["ADMIN"] }
   ]
 }',
 'Main navigation items — controls sidebar/header links per role'),

('config_platform_settings',
 'platform_settings',
 '{
   "platform_name":          "SDG Impact Dashboard",
   "platform_tagline":       "Track your impact on the UN Sustainable Development Goals",
   "default_sdg_points":     0,
   "points_per_completion":  null,
   "max_upload_size_mb":     10,
   "allowed_mime_types":     ["image/jpeg","image/png","image/webp","application/pdf","video/mp4"],
   "feed_page_size":         20,
   "leaderboard_page_size":  50,
   "challenge_page_size":    12,
   "supported_locales":      ["en"],
   "default_locale":         "en",
   "blockchain_chain_id":    137,
   "blockchain_network":     "Polygon Mainnet"
 }',
 'Global platform settings — page sizes, upload limits, blockchain config'),

('config_sdg_theme',
 'sdg_theme',
 '{
   "1":  { "color": "#E5243B", "label": "No Poverty" },
   "2":  { "color": "#DDA63A", "label": "Zero Hunger" },
   "3":  { "color": "#4C9F38", "label": "Good Health" },
   "4":  { "color": "#C5192D", "label": "Quality Education" },
   "5":  { "color": "#FF3A21", "label": "Gender Equality" },
   "6":  { "color": "#26BDE2", "label": "Clean Water" },
   "7":  { "color": "#FCC30B", "label": "Affordable Energy" },
   "8":  { "color": "#A21942", "label": "Decent Work" },
   "9":  { "color": "#FD6925", "label": "Industry & Innovation" },
   "10": { "color": "#DD1367", "label": "Reduced Inequalities" },
   "11": { "color": "#FD9D24", "label": "Sustainable Cities" },
   "12": { "color": "#BF8B2E", "label": "Responsible Consumption" },
   "13": { "color": "#3F7E44", "label": "Climate Action" },
   "14": { "color": "#0A97D9", "label": "Life Below Water" },
   "15": { "color": "#56C02B", "label": "Life on Land" },
   "16": { "color": "#00689D", "label": "Peace & Justice" },
   "17": { "color": "#19486A", "label": "Partnerships" }
 }',
 'Official UN SDG colors and labels for frontend theming'),

('config_analytics_views',
 'analytics_views',
 '{
   "views": [
     { "id": "overview",        "label": "Overview",             "icon": "BarChart2",  "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "id": "cohort",          "label": "Cohort Retention",     "icon": "Users",      "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "id": "churn",           "label": "Churn Risk",           "icon": "AlertTriangle","roles": ["ADMIN","ANALYST"] },
     { "id": "geo",             "label": "Geographic Heat Map",  "icon": "Map",        "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "id": "network",         "label": "Social Network Graph", "icon": "Share2",     "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "id": "timeline",        "label": "SDG Impact Timeline",  "icon": "TrendingUp", "roles": ["ADMIN","ANALYST","RESEARCHER"] },
     { "id": "leaderboard_analytics","label": "Leaderboard Analytics","icon": "Trophy","roles": ["ADMIN","ANALYST"] },
     { "id": "verification",    "label": "Verification Stats",   "icon": "CheckCircle","roles": ["ADMIN","MODERATOR"] }
   ]
 }',
 'Available analytics views and their role-based access control');

DO $$
BEGIN
    RAISE NOTICE 'Seed data loaded: 5 app config records (feature_flags, main_navigation, platform_settings, sdg_theme, analytics_views)';
END $$;
