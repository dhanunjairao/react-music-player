import { useState, useMemo } from 'react';
import { Music, Trash2, Search, ArrowUpDown } from 'lucide-react';
import { Song } from '../types';

type SortOption = 'name' | 'artist' | 'duration';

interface SongListProps {
  songs: Song[];
  currentSong: Song | null;
  onSelectSong: (song: Song) => void;
  onDeleteSong: (songId: number) => void;
}

export default function SongList({ songs, currentSong, onSelectSong, onDeleteSong }: SongListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filteredAndSortedSongs = useMemo(() => {
    let filtered = songs.filter(song =>
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'artist':
          comparison = a.artist.localeCompare(b.artist);
          break;
        case 'duration':
          // For duration, we'll need to get the actual duration from audio
          // For now, we'll sort by title as a fallback
          comparison = a.title.localeCompare(b.title);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [songs, searchTerm, sortBy, sortOrder]);

  const handleSortChange = () => {
    if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortOrder('asc');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Music className="w-5 h-5" />
        Music Library
      </h2>

      {/* Search and Sort Controls */}
      <div className="space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search songs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          />
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-1 glass border border-white/20 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="name" className="bg-gray-800">Name</option>
            <option value="artist" className="bg-gray-800">Artist</option>
            <option value="duration" className="bg-gray-800">Duration</option>
          </select>
          <button
            onClick={handleSortChange}
            className="p-2 glass border border-white/20 rounded text-gray-400 hover:text-white transition-colors"
            title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
          >
            <ArrowUpDown className={`w-4 h-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {filteredAndSortedSongs.map((song) => (
          <div
            key={song.id}
            className={`w-full p-3 rounded-lg flex items-center gap-3 transition-all glass-hover ${
              currentSong?.id === song.id
                ? 'bg-gradient-to-r from-gray-700/80 to-gray-600/80 shadow-lg shadow-gray-500/50'
                : 'glass-card'
            }`}
          >
            <button
              onClick={() => onSelectSong(song)}
              disabled={!song.audio}
              title={!song.audio ? 'Preview not available' : 'Play preview'}
              className={`flex items-center gap-3 flex-1 text-left ${
                !song.audio ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <img
                src={song.cover}
                alt={song.title}
                className="w-12 h-12 rounded-md object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-white">{song.title}</h3>
                <p className="text-sm text-gray-400">{song.artist}</p>
                {song.album && (
                  <p className="text-xs text-gray-500">{song.album}</p>
                )}
                {song.duration && (
                  <p className="text-xs text-gray-500">
                    {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                  </p>
                )}
              </div>
            </button>
            <div className="flex items-center gap-2">
              {currentSong?.id === song.id && (
                <div className="flex gap-1">
                  <span className="w-1 h-4 bg-white animate-pulse rounded"></span>
                  <span className="w-1 h-4 bg-white animate-pulse rounded delay-75"></span>
                  <span className="w-1 h-4 bg-white animate-pulse rounded delay-150"></span>
                </div>
              )}
              <button
                onClick={() => onDeleteSong(typeof song.id === 'string' ? parseInt(song.id) : song.id)}
                className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                title="Delete song"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
