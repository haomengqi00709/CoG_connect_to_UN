#!/bin/bash
# Google Analytics OAuth Configuration Checker
# Run this to verify your setup

echo "=================================="
echo "GOOGLE ANALYTICS OAUTH DEBUG INFO"
echo "=================================="
echo ""

echo "1. CLIENT ID:"
echo "   387291978268-bl0miuhmhh8v0s48pslqhbuap5082q68.apps.googleusercontent.com"
echo ""

echo "2. REQUIRED GOOGLE CLOUD CONSOLE SETTINGS:"
echo ""
echo "   A. OAuth Consent Screen:"
echo "      - User Type: External"
echo "      - Publishing Status: Published (NOT Testing)"
echo "      - Test Users: YOUR_EMAIL@gmail.com added"
echo ""
echo "   B. OAuth Client (387291978268...):"
echo "      Authorized JavaScript Origins:"
echo "      ✓ http://localhost:3001"
echo "      ✓ http://localhost:3002"
echo ""
echo "      Authorized Redirect URIs:"
echo "      ✓ http://localhost:3001"
echo "      ✓ http://localhost:3002"
echo ""
echo "   C. Scopes (in OAuth Consent Screen):"
echo "      ✓ https://www.googleapis.com/auth/analytics.readonly"
echo ""
echo "   D. APIs Enabled:"
echo "      ✓ Google Analytics Reporting API v4"
echo "      ✓ Google Analytics API"
echo ""

echo "3. CHECKLIST:"
echo "   [ ] OAuth consent screen is 'External'"
echo "   [ ] App is 'Published' (not in Testing mode)"
echo "   [ ] Your email is added as test user"
echo "   [ ] Scope 'analytics.readonly' is added"
echo "   [ ] Both APIs are enabled"
echo "   [ ] Waited 10 minutes after changes"
echo "   [ ] Cleared browser cache and cookies"
echo ""

echo "4. CURRENT FRONTEND CONFIG:"
if [ -f "/Users/aniltv/Claude/Riipen/SDG/frontend/.env" ]; then
    echo "   Frontend .env file exists ✓"
    cat /Users/aniltv/Claude/Riipen/SDG/frontend/.env | grep -E "(PORT|GOOGLE)" || echo "   No Google config found"
else
    echo "   Frontend .env file missing ✗"
fi
echo ""

echo "5. TEST STEPS:"
echo "   1. Go to: http://localhost:3002"
echo "   2. Navigate: Analytics → Google Analytics Style"
echo "   3. Click: Sign in with Google"
echo "   4. Select account with GA access"
echo "   5. Grant permissions"
echo ""

echo "6. IF STILL 403 ERROR:"
echo "   - Check OAuth consent screen Publishing Status"
echo "   - Verify you're signing in with email added as test user"
echo "   - Try incognito/private browsing mode"
echo "   - Clear all Google cookies"
echo ""

echo "=================================="
