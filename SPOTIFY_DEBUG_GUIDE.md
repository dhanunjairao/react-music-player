# 🎵 Spotify Authentication Debug Guide

## 🚨 **Current Issue: Redirect Loop**

Your app shows:
```
Stored token: Not found
No token, redirecting to Spotify login...
```

This happens because Spotify is **never returning the access token**. Here's how to fix it:

## 🔧 **Step-by-Step Fix**

### **1. Spotify Dashboard Configuration**

Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and click on your app:

#### **A. Edit Settings**
- **App Name**: Your app name
- **App Description**: Your app description

#### **B. Redirect URIs**
- **Remove any existing URIs**
- **Add exactly**: `https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback`
- **Must match exactly** (including `/callback` path)

#### **C. Advanced Settings (CRITICAL)**
- ✅ **CHECK "Implicit Grant"** (This is the key!)
- ✅ **CHECK "Web API"**
- **Click "Save"**

#### **D. User Management**
- Go to "Users and Access" tab
- **Add your Spotify account email**
- **Save**

### **2. Test the Authentication URL**

Test this URL directly in a new browser tab:
```
https://accounts.spotify.com/authorize?client_id=2758ea6ccdf54953a909fd7ddf522649&redirect_uri=https%3A%2F%2Funuseful-quinton-oversentimentally.ngrok-free.dev%2Fcallback&response_type=token&scope=user-read-private%20user-read-email%20user-library-read%20user-top-read
```

**Expected Results:**
- ✅ **Shows Spotify login page**: Dashboard is configured correctly
- ❌ **Shows 400 error**: "Implicit Grant" is not enabled
- ❌ **Shows "Invalid redirect URI"**: URI doesn't match exactly

### **3. Common Issues & Solutions**

#### **Issue: "unsupported_response_type"**
- **Cause**: "Implicit Grant" not enabled in dashboard
- **Fix**: Enable "Implicit Grant" in Advanced Settings

#### **Issue: "INVALID_CLIENT: Invalid redirect URI"**
- **Cause**: Redirect URI doesn't match exactly
- **Fix**: Set exact URI: `https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback`

#### **Issue: "INVALID_CLIENT: Invalid client"**
- **Cause**: Client ID is wrong
- **Fix**: Use correct Client ID: `2758ea6ccdf54953a909fd7ddf522649`

#### **Issue: Silent failure (no error, no token)**
- **Cause**: User not added to User Management in dev mode
- **Fix**: Add your Spotify email in "Users and Access"

### **4. Debug Checklist**

Before testing, verify:

- [ ] **Redirect URI**: `https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback`
- [ ] **Response Type**: `token` (Implicit Grant)
- [ ] **Client ID**: `2758ea6ccdf54953a909fd7ddf522649`
- [ ] **Implicit Grant**: ✅ Enabled in Advanced Settings
- [ ] **Web API**: ✅ Enabled in Advanced Settings
- [ ] **User Management**: Your Spotify email added
- [ ] **HTTPS**: Using ngrok URL (not localhost)
- [ ] **ngrok**: Running and accessible

### **5. Testing Steps**

1. **Update Spotify Dashboard** with exact settings above
2. **Test auth URL** directly in browser
3. **If auth URL works**: Test your app
4. **If auth URL fails**: Fix dashboard settings
5. **Check console** for debug messages

### **6. Expected Flow**

1. **User clicks "Connect with Spotify"**
2. **Browser redirects to**: `https://accounts.spotify.com/authorize?...`
3. **User logs in to Spotify**
4. **Spotify redirects to**: `https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback#access_token=...`
5. **App extracts token** from URL hash
6. **Token stored** in localStorage
7. **User authenticated** ✅

## 🎯 **Key Points**

- **Implicit Grant must be enabled** for `response_type=token` to work
- **Redirect URI must match exactly** (including `/callback`)
- **User must be added** to User Management in dev mode
- **Use HTTPS ngrok URL** (not localhost)
- **No auto-redirect** to prevent loops

## 🚀 **After Fixing**

Once dashboard is configured correctly:
1. **Refresh your app** at `https://unuseful-quinton-oversentimentally.ngrok-free.dev`
2. **Click "Connect with Spotify"**
3. **You should see Spotify login page**
4. **After login, you'll be redirected back with token**
5. **App will show "✅ Stored token found"**

---

**The redirect loop will stop once Spotify starts returning the access token!** 🎵
