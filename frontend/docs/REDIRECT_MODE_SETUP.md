# Google Analytics Redirect Mode Setup

## What Changed

I've switched the authentication from **popup/iframe mode** to **redirect mode** to avoid the 403 token issuance errors you were experiencing.

---

## How Redirect Mode Works

1. User clicks "Sign in with Google"
2. **Browser redirects** to Google's OAuth page
3. User signs in and grants permissions
4. **Google redirects back** to your app
5. App detects signed-in status automatically
6. Analytics data loads

**Benefit:** Avoids popup blockers, CORS issues, and iframe authentication problems.

---

## Required Google Cloud Console Updates

### Step 1: Add Redirect URI

1. Go to: [OAuth Client Settings](https://console.cloud.google.com/apis/credentials)
2. Click on your OAuth 2.0 Client ID: `387291978268...`
3. Under **"Authorized redirect URIs"**, add:
   ```
   http://localhost:3002/
   http://localhost:3002/analytics
   ```
   Note: Include the trailing slash on the first one

4. Click **"SAVE"**
5. **Wait 5-10 minutes** for changes to propagate

### Step 2: Verify Scopes (from previous instructions)

Make sure these 4 scopes are in OAuth Consent Screen:
- ✅ `openid`
- ✅ `https://www.googleapis.com/auth/userinfo.email`
- ✅ `https://www.googleapis.com/auth/userinfo.profile`
- ✅ `https://www.googleapis.com/auth/analytics.readonly`

---

## How to Test

1. **Refresh your browser** (or restart frontend if needed)
2. Go to: http://localhost:3002
3. Navigate to: **Analytics** → **Google Analytics Style** tab
4. Click: **"Sign in with Google"**
5. You'll be **redirected** to Google's sign-in page
6. Sign in with your test user email
7. Grant permissions when prompted
8. You'll be **redirected back** to the Analytics page
9. ✅ You should now be signed in and see data loading

---

## Troubleshooting

### If you see "redirect_uri_mismatch" error:

**Error:**
```
The redirect URI in the request: http://localhost:3002/
does not match the ones authorized for the OAuth client.
```

**Fix:**
1. Check OAuth client settings
2. Add the exact URI shown in the error message
3. Make sure to include/exclude trailing slashes exactly as shown
4. Wait 10 minutes after saving
5. Try again

---

### If sign-in succeeds but you're not authenticated:

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Look for:
   ```
   🟢 [Component] User is signed in (possibly from redirect)
   ```

4. If you see this but authentication still fails:
   - Clear browser cache completely
   - Try in Incognito mode
   - Check that all 4 scopes are properly configured

---

### If you get "access_denied" error:

This means you didn't grant all the required permissions.

**Fix:**
1. Sign out from Google completely
2. Try signing in again
3. Make sure to click "Allow" for all permissions requested

---

## Comparison: Popup vs Redirect Mode

| Feature | Popup Mode (Old) | Redirect Mode (New) |
|---------|------------------|---------------------|
| User Experience | Popup window | Full page redirect |
| Popup Blockers | Can be blocked | Not affected |
| CORS Issues | Common | None |
| Token Issuance | Fails with 403 | Works reliably |
| Testing Mode | Problematic | Works well |
| Mobile Friendly | No | Yes |

---

## Current OAuth Configuration Summary

**Client ID:**
```
387291978268-bl0miuhmhh8v0s48pslqhbuap5082q68.apps.googleusercontent.com
```

**Should Have:**

**Authorized JavaScript Origins:**
- `http://localhost:3001`
- `http://localhost:3002`

**Authorized Redirect URIs:** (NEW - must add these)
- `http://localhost:3002/`
- `http://localhost:3002/analytics`

**Scopes in OAuth Consent Screen:**
- `openid`
- `.../auth/userinfo.email`
- `.../auth/userinfo.profile`
- `.../auth/analytics.readonly`

---

## Next Steps

1. ✅ Code changes are complete
2. ⏳ Add redirect URIs to OAuth client (see Step 1 above)
3. ⏳ Wait 10 minutes for Google to propagate changes
4. ✅ Clear browser cache or use Incognito mode
5. 🎯 Test sign-in with redirect flow

---

**Updated:** January 2026
**Status:** Redirect mode implemented, ready to test after OAuth configuration
