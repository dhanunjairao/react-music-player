import { useState, useEffect } from 'react';
import { Music, LogIn, LogOut, User, Search } from 'lucide-react';
import { loginWithSpotify, logoutFromSpotify, isAuthenticated, spotifyService, getAccessToken, addNgrokBypassHeader } from '../services/spotify';

interface SpotifyAuthProps {
  onSongsLoaded: (songs: any[]) => void;
}

export default function SpotifyAuth({ onSongsLoaded }: SpotifyAuthProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Add ngrok bypass header
    addNgrokBypassHeader();
    
    // Check if user is already authenticated
    const token = getAccessToken();
    if (token) {
      console.log('✅ Stored token found:', token.substring(0, 20) + '...');
      setIsLoggedIn(true);
      fetchUserProfile();
    } else {
      console.log('❌ No token found. Check dashboard settings:');
      console.log('  1. Redirect URI must match exactly');
      console.log('  2. Add your Spotify email in User Management');
      console.log('  3. Use Authorization Code with PKCE (no Implicit Grant)');
      console.log('  4. Use HTTPS ngrok URL (not localhost)');
      // Don't auto-redirect to prevent loops
    }
  }, []);

  const fetchUserProfile = async () => {
    try {
      const userProfile = await spotifyService.getCurrentUser();
      setUser(userProfile);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // If token is invalid, logout
      logoutFromSpotify();
      setIsLoggedIn(false);
    }
  };

  const handleLogin = async () => {
    try {
      console.log('🎵 Starting Spotify login with PKCE...');
      console.log('📋 Pre-flight checks:');
      console.log('  - Redirect URI:', 'https://unuseful-quinton-oversentimentally.ngrok-free.dev/callback');
      console.log('  - Response Type: code (Authorization Code)');
      console.log('  - Client ID:', '2758ea6ccdf54953a909fd7ddf522649');
      console.log('  - Flow: Authorization Code with PKCE');
      console.log('  - Make sure your Spotify email is added in User Management!');
      await loginWithSpotify();
    } catch (error) {
      console.error('Error during Spotify login:', error);
    }
  };

  const handleLogout = () => {
    logoutFromSpotify();
    setIsLoggedIn(false);
    setUser(null);
    onSongsLoaded([]);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const tracks = await spotifyService.searchTracks(searchQuery, 20);
      const convertedSongs = tracks.map(track => ({
        id: track.id,
        title: track.name,
        artist: track.artists.map((artist: any) => artist.name).join(', '),
        audio: track.preview_url || '',
        cover: track.album.images[0]?.url || '',
        duration: Math.floor(track.duration_ms / 1000),
        spotifyId: track.id,
        externalUrl: track.external_urls.spotify,
        album: track.album.name,
        releaseDate: track.album.release_date,
        popularity: track.popularity,
        isSpotifyTrack: true
      }));
      onSongsLoaded(convertedSongs);
    } catch (error) {
      console.error('Error searching tracks:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const loadSavedTracks = async () => {
    try {
      const savedTracks = await spotifyService.getSavedTracks(50);
      const convertedSongs = savedTracks.map((item: any) => ({
        id: item.track.id,
        title: item.track.name,
        artist: item.track.artists.map((artist: any) => artist.name).join(', '),
        audio: item.track.preview_url || '',
        cover: item.track.album.images[0]?.url || '',
        duration: Math.floor(item.track.duration_ms / 1000),
        spotifyId: item.track.id,
        externalUrl: item.track.external_urls.spotify,
        album: item.track.album.name,
        releaseDate: item.track.album.release_date,
        popularity: item.track.popularity,
        isSpotifyTrack: true
      }));
      onSongsLoaded(convertedSongs);
    } catch (error) {
      console.error('Error loading saved tracks:', error);
    }
  };

  const loadTopTracks = async () => {
    try {
      const topTracks = await spotifyService.getTopTracks('medium_term', 20);
      const convertedSongs = topTracks.map(track => ({
        id: track.id,
        title: track.name,
        artist: track.artists.map((artist: any) => artist.name).join(', '),
        audio: track.preview_url || '',
        cover: track.album.images[0]?.url || '',
        duration: Math.floor(track.duration_ms / 1000),
        spotifyId: track.id,
        externalUrl: track.external_urls.spotify,
        album: track.album.name,
        releaseDate: track.album.release_date,
        popularity: track.popularity,
        isSpotifyTrack: true
      }));
      onSongsLoaded(convertedSongs);
    } catch (error) {
      console.error('Error loading top tracks:', error);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="glass-card rounded-lg p-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Music className="w-6 h-6 text-white" />
            <h3 className="text-xl font-bold text-white">Connect to Spotify</h3>
          </div>
          <p className="text-gray-300 mb-4">
            Sign in to Spotify to access your music library, search for tracks, and discover new music.
          </p>
          
          
          
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/50 hover:shadow-green-500/70"
          >
            <LogIn className="w-5 h-5" />
            Connect with Spotify
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {user?.images?.[0]?.url && (
            <img
              src={user.images[0].url}
              alt={user.display_name}
              className="w-10 h-10 rounded-full"
            />
          )}
          <div>
            <h3 className="text-lg font-bold text-white">
              Welcome, {user?.display_name || user?.id}
            </h3>
            <p className="text-sm text-gray-400">
              {user?.followers?.total} followers
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-400 hover:text-red-400 transition-colors"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={loadSavedTracks}
          className="p-3 glass border border-white/20 rounded-lg text-white text-sm font-medium hover:bg-white/10 transition-all"
        >
          <User className="w-4 h-4 mx-auto mb-1" />
          Saved Tracks
        </button>
        <button
          onClick={loadTopTracks}
          className="p-3 glass border border-white/20 rounded-lg text-white text-sm font-medium hover:bg-white/10 transition-all"
        >
          <Music className="w-4 h-4 mx-auto mb-1" />
          Top Tracks
        </button>
      </div>

      {/* Search */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-200">
          Search Spotify
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search for songs, artists, albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 px-3 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
          />
          <button
            onClick={handleSearch}
            disabled={isSearching || !searchQuery.trim()}
            className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-all"
          >
            {isSearching ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="text-xs text-gray-400 text-center">
        Note: Spotify provides 30-second previews for most tracks
      </div>
    </div>
  );
}
