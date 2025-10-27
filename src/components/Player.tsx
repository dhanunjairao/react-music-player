import { useEffect, useRef, useState } from 'react';
import * as mm from 'music-metadata-browser';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Repeat1 } from 'lucide-react';
import { Song } from '../types';

type RepeatMode = 'none' | 'one' | 'all';

interface PlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onShuffle?: () => void;
  onRepeat?: () => void;
  shuffleMode?: boolean;
  repeatMode?: RepeatMode;
}

export default function Player({
  currentSong,
  isPlaying,
  onPlayPause,
  onNext,
  onPrevious,
  onShuffle,
  onRepeat,
  shuffleMode = false,
  repeatMode = 'none',
}: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [embeddedCoverUrl, setEmbeddedCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;
    if (!currentSong) return;

    // Guard: many Spotify tracks have no preview_url
    if (!currentSong.audio) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      setDuration(0);
      setCurrentTime(0);
      return;
    }

    audioRef.current.src = currentSong.audio;
    audioRef.current.volume = isMuted ? 0 : volume;
    audioRef.current.load();
    if (isPlaying) {
      audioRef.current.play().catch(() => {/* ignore autoplay rejection */});
    }
  }, [currentSong, volume, isMuted]);

  // Attempt to read embedded cover art from MP3 if no cover is provided
  useEffect(() => {
    let revokedUrl: string | null = null;
    const loadEmbeddedCover = async () => {
      if (!currentSong?.audio) {
        setEmbeddedCoverUrl(null);
        return;
      }
      if (currentSong.cover) {
        setEmbeddedCoverUrl(null);
        return; // explicit cover provided
      }
      try {
        const response = await fetch(currentSong.audio);
        if (!response.ok) return;
        const blob = await response.blob();
        const metadata = await mm.parseBlob(blob);
        const picture = metadata.common.picture?.[0];
        if (picture && picture.data) {
          const mimeType = picture.format || 'image/jpeg';
          const imageBlob = new Blob([picture.data], { type: mimeType });
          const objectUrl = URL.createObjectURL(imageBlob);
          revokedUrl = objectUrl;
          setEmbeddedCoverUrl(objectUrl);
        } else {
          setEmbeddedCoverUrl(null);
        }
      } catch {
        setEmbeddedCoverUrl(null);
      }
    };

    loadEmbeddedCover();

    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [currentSong]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (!currentSong?.audio) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => {/* ignore autoplay rejection */});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      onNext();
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && !isDragging) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      audioRef.current.currentTime = percent * duration;
    }
  };

  const handleProgressMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleProgressClick(e);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging && audioRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const newTime = Math.max(0, Math.min(percent * duration, duration));
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleProgressMouseUp = () => {
    setIsDragging(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : newVolume;
    }
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.volume = !isMuted ? 0 : volume;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentSong) {
    return (
      <div className="glass-card rounded-xl p-8 text-center">
        <p className="text-gray-300">Select a song to start playing</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-8 shadow-2xl">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      <div className="flex flex-col items-center">
        <img
          src={currentSong.cover || embeddedCoverUrl || 'https://images.pexels.com/photos/164821/pexels-photo-164821.jpeg?auto=compress&cs=tinysrgb&w=400'}
          alt={currentSong.title}
          className="w-64 h-64 rounded-lg object-cover shadow-2xl mb-6"
        />

        <h2 className="text-2xl font-bold text-white mb-1">{currentSong.title}</h2>
        <p className="text-gray-400 mb-6">{currentSong.artist}</p>

        <div className="w-full mb-6">
          <div
            className="h-2 bg-gray-700 rounded-full cursor-pointer overflow-hidden"
            onClick={handleProgressClick}
            onMouseDown={handleProgressMouseDown}
            onMouseMove={handleProgressMouseMove}
            onMouseUp={handleProgressMouseUp}
            onMouseLeave={handleProgressMouseUp}
          >
            <div
              className="h-full bg-gradient-to-r from-gray-500 to-gray-400 transition-all"
              style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-gray-400 mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume Control */}
        <div className="w-full mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleMuteToggle}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <span className="text-sm text-gray-400 w-10">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          {/* Shuffle Button */}
          <button
            onClick={onShuffle}
            className={`p-2 rounded-full transition-colors ${
              shuffleMode ? 'text-white bg-gray-600' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Shuffle className="w-5 h-5" />
          </button>

          <button
            onClick={onPrevious}
            className="p-3 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
          >
            <SkipBack className="w-6 h-6 text-white" />
          </button>

          <button
            onClick={onPlayPause}
            disabled={!currentSong.audio}
            className={`p-5 rounded-full transition-all shadow-lg ${
              currentSong.audio
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 hover:shadow-gray-500/70 shadow-gray-500/50'
                : 'bg-gray-700 opacity-50 cursor-not-allowed'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 text-white" fill="white" />
            ) : (
              <Play className="w-8 h-8 text-white" fill="white" />
            )}
          </button>

          <button
            onClick={onNext}
            className="p-3 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
          >
            <SkipForward className="w-6 h-6 text-white" />
          </button>

          {/* Repeat Button */}
          <button
            onClick={onRepeat}
            className={`p-2 rounded-full transition-colors ${
              repeatMode !== 'none' ? 'text-white bg-gray-600' : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {repeatMode === 'one' ? <Repeat1 className="w-5 h-5" /> : <Repeat className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
