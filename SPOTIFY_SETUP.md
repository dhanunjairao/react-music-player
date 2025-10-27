# 🎵 Spotify Integration Setup Guide

This guide will help you set up Spotify Web API integration for your music player app.

## 📋 Prerequisites

- A Spotify account
- Node.js and npm installed
- Your music player app running

## 🚀 Step 1: Create a Spotify Developer App

1. **Visit the Spotify Developer Dashboard**
   - Go to [https://developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
   - Log in with your Spotify account

2. **Create a New App**
   - Click "Create an App"
   - Fill in the app details:
     - **App name**: `Music Player App` (or any name you prefer)
     - **App description**: `A music player with Spotify integration`
     - **Website**: `http://localhost:5173`
     - **Redirect URI**: `http://localhost:5173` (important!)
     - **API/SDKs**: Leave default
   - Click "Save"

3. **Note Your Credentials**
   - Copy your **Client ID** from the app dashboard
   - You'll need this for the integration

## 🔧 Step 2: Configure Your App

1. **Update the Spotify Service**
   - Open `src/services/spotify.ts`
   - Replace `YOUR_SPOTIFY_CLIENT_ID` with your actual Client ID:
   ```typescript
   const CLIENT_ID = 'your-actual-client-id-here';
   ```

2. **Verify Redirect URI**
   - Make sure the `REDIRECT_URI` in the file matches your Vite dev server port:
   ```typescript
   const REDIRECT_URI = 'http://localhost:5173'; // Should match your dev server
   ```

## 🎯 Step 3: Features Available

Once configured, your music player will have these Spotify features:

### 🔐 **Authentication**
- **Spotify Login**: Users can sign in with their Spotify account
- **Persistent Sessions**: Login state is saved in localStorage
- **User Profile**: Display user's name and follower count

### 🎵 **Music Discovery**
- **Search Spotify**: Search for any song, artist, or album
- **Saved Tracks**: Access user's liked songs
- **Top Tracks**: View user's most played songs
- **30-second Previews**: Play preview audio from Spotify

### 📊 **Enhanced Metadata**
- **Album Information**: Display album names and release dates
- **Song Duration**: Show track length in minutes:seconds
- **Popularity Scores**: Access Spotify's popularity metrics
- **External Links**: Direct links to full tracks on Spotify

### 🎨 **UI Enhancements**
- **Glass Effect Cards**: Beautiful authentication interface
- **Loading States**: Visual feedback during API calls
- **Error Handling**: Graceful error management
- **Responsive Design**: Works on all screen sizes

## 🔑 Step 4: Testing the Integration

1. **Start Your App**
   ```bash
   npm run dev
   ```

2. **Test Authentication**
   - Click "Connect with Spotify"
   - Authorize the app in the Spotify popup
   - Verify you're logged in

3. **Test Features**
   - Search for songs using the search bar
   - Load your saved tracks
   - View your top tracks
   - Play 30-second previews

## 🛠️ Troubleshooting

### Common Issues:

1. **"Invalid redirect URI"**
   - Ensure the redirect URI in your Spotify app matches exactly: `http://localhost:5173`
   - Check for trailing slashes or protocol mismatches

2. **"Client ID not found"**
   - Verify you've replaced `YOUR_SPOTIFY_CLIENT_ID` with your actual Client ID
   - Check for typos in the client ID

3. **"Access token expired"**
   - The app will automatically handle token refresh
   - If issues persist, try logging out and back in

4. **"No preview available"**
   - Not all tracks have preview audio
   - Try searching for popular songs

### Debug Mode:
- Open browser DevTools (F12)
- Check the Console tab for error messages
- Network tab will show API call details

## 🔒 Security Notes

- **Client Secret**: Never expose your Client Secret in frontend code
- **Access Tokens**: Tokens are stored in localStorage (consider more secure storage for production)
- **HTTPS**: Use HTTPS in production for secure token transmission

## 🚀 Production Deployment

For production deployment:

1. **Update Redirect URI**
   - Add your production domain to Spotify app settings
   - Update `REDIRECT_URI` in the code

2. **Environment Variables**
   - Consider using environment variables for the Client ID
   - Never commit sensitive credentials to version control

3. **HTTPS Required**
   - Spotify requires HTTPS for production apps
   - Update all URLs to use HTTPS

## 📚 API Limits

- **Rate Limits**: Spotify has API rate limits (usually 10,000 requests per hour)
- **Preview Audio**: Limited to 30-second previews
- **Full Playback**: Requires Spotify Premium for full track playback

## 🎉 You're Ready!

Your music player now has full Spotify integration! Users can:
- Sign in with Spotify
- Search and discover music
- Access their personal library
- Play previews of millions of tracks
- Enjoy a beautiful, modern interface

Happy coding! 🎵
