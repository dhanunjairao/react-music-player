import axios from 'axios';
import { generatePKCEPair, storePKCEValues, getPKCEValues, clearPKCEValues } from '../utils/pkce';

// Spotify API configuration
const CLIENT_ID = '2758ea6ccdf54953a909fd7ddf522649'; // Your Spotify Client ID
const REDIRECT_URI = 'https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback'; // ngrok URL callback path
const AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
const RESPONSE_TYPE = 'code'; // Changed from 'token' to 'code' for PKCE
const SCOPES = encodeURIComponent(
  'user-read-private user-read-email user-library-read user-top-read'
);

// Generate the authorization URL with PKCE
export const getAuthUrl = async (): Promise<string> => {
  const { codeVerifier, codeChallenge } = await generatePKCEPair();
  const state = generateRandomString(16);
  
  // Store PKCE values for later use
  storePKCEValues(codeVerifier, state);
  
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: RESPONSE_TYPE,
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    state: state
  });
  
  return `${AUTH_ENDPOINT}?${params.toString()}`;
};

// Generate random string for state parameter
function generateRandomString(length: number): string {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

// Add ngrok warning bypass header
export const addNgrokBypassHeader = () => {
  const meta = document.createElement('meta');
  meta.httpEquiv = 'ngrok-skip-browser-warning';
  meta.content = 'true';
  document.head.appendChild(meta);
};

// Initiate Spotify login with PKCE
export const loginWithSpotify = async () => {
  try {
    const authUrl = await getAuthUrl();
    console.log('🎵 Starting Spotify login with PKCE...');
    console.log('🔗 Auth URL:', authUrl);
    console.log('📋 Configuration:');
    console.log('  - Client ID:', CLIENT_ID);
    console.log('  - Redirect URI:', REDIRECT_URI);
    console.log('  - Response Type:', RESPONSE_TYPE, '(Authorization Code)');
    console.log('  - Code Challenge Method: S256');
    console.log('  - Scopes:', SCOPES);
    console.log('  - Flow: Authorization Code with PKCE');
    window.location.href = authUrl;
  } catch (error) {
    console.error('Error generating auth URL:', error);
  }
};

// Exchange authorization code for access token using PKCE
export const exchangeCodeForToken = async (code: string, state: string): Promise<string | null> => {
  try {
    const { codeVerifier, state: storedState } = getPKCEValues();
    
    // Verify state parameter for CSRF protection
    if (state !== storedState) {
      console.error('State parameter mismatch - possible CSRF attack');
      return null;
    }
    
    if (!codeVerifier) {
      console.error('Code verifier not found in localStorage');
      return null;
    }
    
    console.log('🔄 Exchanging authorization code for access token...');
    
    const response = await axios.post(TOKEN_ENDPOINT, new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: REDIRECT_URI,
      client_id: CLIENT_ID,
      code_verifier: codeVerifier
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const { access_token, refresh_token, expires_in } = response.data;
    
    // Store tokens
    localStorage.setItem('spotify_access_token', access_token);
    if (refresh_token) {
      localStorage.setItem('spotify_refresh_token', refresh_token);
    }
    localStorage.setItem('spotify_token_expires_at', (Date.now() + expires_in * 1000).toString());
    
    // Clear PKCE values
    clearPKCEValues();
    
    console.log('✅ Access token obtained successfully');
    return access_token;
    
  } catch (error) {
    console.error('Error exchanging code for token:', error);
    clearPKCEValues();
    return null;
  }
};

// Get access token from URL parameters (for PKCE callback)
export const getAccessToken = (): string | null => {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  const state = urlParams.get('state');
  const error = urlParams.get('error');
  
  console.log('URL Parameters:', {
    code: code ? 'Found' : 'Not found',
    state: state ? 'Found' : 'Not found',
    error: error || 'None'
  });
  
  if (error) {
    console.error('Spotify auth error:', error);
    return null;
  }
  
  if (code && state) {
    // Exchange code for token
    exchangeCodeForToken(code, state).then(token => {
      if (token) {
        // Clear URL parameters and reload to show authenticated state
        window.history.replaceState({}, document.title, window.location.pathname);
        window.location.reload();
      }
    });
    return null; // Will be set after async exchange
  }
  
  // Try to get stored token
  const storedToken = localStorage.getItem('spotify_access_token');
  const expiresAt = localStorage.getItem('spotify_token_expires_at');
  
  if (storedToken && expiresAt && Date.now() < parseInt(expiresAt)) {
    console.log('✅ Valid stored token found');
    return storedToken;
  }
  
  console.log('❌ No valid token found');
  return null;
};

// Remove access token (logout)
export const logoutFromSpotify = () => {
  localStorage.removeItem('spotify_access_token');
  localStorage.removeItem('spotify_refresh_token');
  localStorage.removeItem('spotify_token_expires_at');
  clearPKCEValues();
  console.log('Logged out from Spotify');
  window.location.reload();
};

// Create axios instance with Spotify API base URL
const spotifyApi = axios.create({
  baseURL: 'https://api.spotify.com/v1',
});

// Add request interceptor to include access token
spotifyApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Spotify API service functions
export const spotifyService = {
  // Get current user's profile
  getCurrentUser: async () => {
    try {
      const response = await spotifyApi.get('/me');
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Search for tracks
  searchTracks: async (query: string, limit: number = 20) => {
    try {
      const response = await spotifyApi.get('/search', {
        params: {
          q: query,
          type: 'track',
          limit,
        },
      });
      return response.data.tracks.items;
    } catch (error) {
      console.error('Error searching tracks:', error);
      throw error;
    }
  },

  // Get track details by ID
  getTrack: async (trackId: string) => {
    try {
      const response = await spotifyApi.get(`/tracks/${trackId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching track:', error);
      throw error;
    }
  },

  // Get user's saved tracks
  getSavedTracks: async (limit: number = 50, offset: number = 0) => {
    try {
      const response = await spotifyApi.get('/me/tracks', {
        params: { limit, offset },
      });
      return response.data.items;
    } catch (error) {
      console.error('Error fetching saved tracks:', error);
      throw error;
    }
  },

  // Get user's playlists
  getUserPlaylists: async (limit: number = 50, offset: number = 0) => {
    try {
      const response = await spotifyApi.get('/me/playlists', {
        params: { limit, offset },
      });
      return response.data.items;
    } catch (error) {
      console.error('Error fetching playlists:', error);
      throw error;
    }
  },

  // Get playlist tracks
  getPlaylistTracks: async (playlistId: string, limit: number = 100, offset: number = 0) => {
    try {
      const response = await spotifyApi.get(`/playlists/${playlistId}/tracks`, {
        params: { limit, offset },
      });
      return response.data.items;
    } catch (error) {
      console.error('Error fetching playlist tracks:', error);
      throw error;
    }
  },

  // Get user's top tracks
  getTopTracks: async (timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term', limit: number = 20) => {
    try {
      const response = await spotifyApi.get('/me/top/tracks', {
        params: { time_range: timeRange, limit },
      });
      return response.data.items;
    } catch (error) {
      console.error('Error fetching top tracks:', error);
      throw error;
    }
  },

  // Get user's recently played tracks
  getRecentlyPlayed: async (limit: number = 20) => {
    try {
      const response = await spotifyApi.get('/me/player/recently-played', {
        params: { limit },
      });
      return response.data.items;
    } catch (error) {
      console.error('Error fetching recently played:', error);
      throw error;
    }
  }
};

// Helper function to convert Spotify track to our Song format
export const convertSpotifyTrackToSong = (spotifyTrack: any): any => {
  return {
    id: spotifyTrack.id,
    title: spotifyTrack.name,
    artist: spotifyTrack.artists.map((artist: any) => artist.name).join(', '),
    audio: spotifyTrack.preview_url || '', // Spotify provides 30-second previews
    cover: spotifyTrack.album.images[0]?.url || '',
    duration: Math.floor(spotifyTrack.duration_ms / 1000), // Convert to seconds
    spotifyId: spotifyTrack.id,
    externalUrl: spotifyTrack.external_urls.spotify,
    album: spotifyTrack.album.name,
    releaseDate: spotifyTrack.album.release_date,
    popularity: spotifyTrack.popularity
  };
};

// Helper function to check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};
