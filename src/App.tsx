import { useState, useRef, useEffect } from 'react';
import { Music2 } from 'lucide-react';
import Player from './components/Player';
import SongList from './components/SongList';
import AddSongForm from './components/AddSongForm';
import SpotifyAuth from './components/SpotifyAuth';
import Particles from './components/Particles';
import { Song } from './types';
import { initialSongs } from './data/initialSongs';
import { getAccessToken } from './services/spotify';

type RepeatMode = 'none' | 'one' | 'all';

// Persist songs across refreshes using localStorage
function getStoredSongs(): Song[] | null {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem('songs') : null;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function App() {
  const storedSongs = getStoredSongs();
  const [songs, setSongs] = useState<Song[]>(storedSongs ?? initialSongs);
  const [currentSong, setCurrentSong] = useState<Song | null>((storedSongs && storedSongs.length > 0) ? storedSongs[0] : initialSongs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none');
  const playedSongs = useRef<number[]>([]);

  // Handle Spotify PKCE callback
  useEffect(() => {
    // PKCE flow handles callback automatically in getAccessToken()
    // No special callback handling needed
    const token = getAccessToken();
    if (token) {
      console.log('✅ Spotify authentication successful!');
    }
  }, []);

  // Save songs to localStorage whenever they change
  useEffect(() => {
    try {
      window.localStorage.setItem('songs', JSON.stringify(songs));
    } catch {
      // Ignore storage errors
    }
  }, [songs]);

  const handleSelectSong = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    if (!playedSongs.current.includes(song.id)) {
      playedSongs.current.push(song.id);
    }
  };

  const handlePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleNext = () => {
    if (!currentSong || songs.length === 0) return;
    
    if (repeatMode === 'one') {
      return; // Let the Player component handle repeat one
    }
    
    let nextSong: Song;
    
    if (shuffleMode) {
      // Shuffle logic - play random songs until all played, then reset
      const unplayedSongs = songs.filter(song => !playedSongs.current.includes(song.id));
      
      if (unplayedSongs.length === 0) {
        // All songs played, reset and start over
        playedSongs.current = [];
        const randomIndex = Math.floor(Math.random() * songs.length);
        nextSong = songs[randomIndex];
        playedSongs.current.push(nextSong.id);
      } else {
        // Pick random unplayed song
        const randomIndex = Math.floor(Math.random() * unplayedSongs.length);
        nextSong = unplayedSongs[randomIndex];
        playedSongs.current.push(nextSong.id);
      }
    } else {
      // Normal sequential play
      const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
      const nextIndex = (currentIndex + 1) % songs.length;
      nextSong = songs[nextIndex];
    }
    
    setCurrentSong(nextSong);
    setIsPlaying(true);
  };

  const handlePrevious = () => {
    if (!currentSong || songs.length === 0) return;
    
    const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
    const previousIndex = currentIndex === 0 ? songs.length - 1 : currentIndex - 1;
    setCurrentSong(songs[previousIndex]);
    setIsPlaying(true);
  };

  const handleAddSong = (newSong: Omit<Song, 'id'>) => {
    const song: Song = {
      ...newSong,
      id: Math.max(...songs.map((s) => s.id), 0) + 1,
    };
    setSongs((prev) => [...prev, song]);
  };

  const handleDeleteSong = (songId: number) => {
    setSongs((prev) => prev.filter((song) => song.id !== songId));
    // Remove from played songs if it exists
    playedSongs.current = playedSongs.current.filter(id => id !== songId);
    
    // If the deleted song was currently playing, select the next available song
    if (currentSong?.id === songId) {
      const remainingSongs = songs.filter((song) => song.id !== songId);
      if (remainingSongs.length > 0) {
        setCurrentSong(remainingSongs[0]);
        setIsPlaying(true);
      } else {
        setCurrentSong(null);
        setIsPlaying(false);
      }
    }
  };

  const handleShuffle = () => {
    setShuffleMode(!shuffleMode);
    // Reset played songs when toggling shuffle
    playedSongs.current = [];
  };

  const handleRepeat = () => {
    const modes: RepeatMode[] = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const handleSpotifySongsLoaded = (spotifySongs: Song[]) => {
    setSongs(spotifySongs);
    if (spotifySongs.length > 0) {
      setCurrentSong(spotifySongs[0]);
      setIsPlaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 relative overflow-hidden">
      {/* Particles Background */}
      <div className="absolute inset-0 z-0">
        <Particles
          particleColors={['#ffffff', '#e5e5e5', '#a3a3a3', '#737373']}
          particleCount={150}
          particleSpread={15}
          speed={0.2}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Music2 className="w-10 h-10 text-white" />
            <h1 className="text-4xl font-bold text-white">Music Player</h1>
          </div>
          <p className="text-gray-300">Your personal music collection</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <div className="lg:col-span-2">
            <Player
              currentSong={currentSong}
              isPlaying={isPlaying}
              onPlayPause={handlePlayPause}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onShuffle={handleShuffle}
              onRepeat={handleRepeat}
              shuffleMode={shuffleMode}
              repeatMode={repeatMode}
            />
          </div>

          <div className="space-y-6">
            <SpotifyAuth onSongsLoaded={handleSpotifySongsLoaded} />
            <AddSongForm onAddSong={handleAddSong} />
            <SongList
              songs={songs}
              currentSong={currentSong}
              onSelectSong={handleSelectSong}
              onDeleteSong={handleDeleteSong}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
