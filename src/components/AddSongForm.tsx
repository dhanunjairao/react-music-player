import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Song } from '../types';

interface AddSongFormProps {
  onAddSong: (song: Omit<Song, 'id'>) => void;
}

export default function AddSongForm({ onAddSong }: AddSongFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    audio: '',
    cover: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.artist && formData.audio) {
      onAddSong(formData);
      setFormData({ title: '', artist: '', audio: '', cover: '' });
      setIsOpen(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-gray-500/50 hover:shadow-gray-500/70"
      >
        {isOpen ? (
          <>
            <X className="w-5 h-5" />
            Cancel
          </>
        ) : (
          <>
            <Plus className="w-5 h-5" />
            Add New Song
          </>
        )}
      </button>

      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 glass-card rounded-lg p-6 space-y-4"
        >
          <h3 className="text-xl font-bold text-white mb-4">Add New Song</h3>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-200 mb-2">
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
              placeholder="Song title"
            />
          </div>

          <div>
            <label htmlFor="artist" className="block text-sm font-medium text-gray-200 mb-2">
              Artist
            </label>
            <input
              type="text"
              id="artist"
              name="artist"
              value={formData.artist}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
              placeholder="Artist name"
            />
          </div>

          <div>
            <label htmlFor="audio" className="block text-sm font-medium text-gray-200 mb-2">
              Audio URL (accepts /audio/filename.mp3 or https://)
            </label>
            <input
              type="text"
              id="audio"
              name="audio"
              value={formData.audio}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
              placeholder="/audio/your-song.mp3"
            />
          </div>

          <div>
            <label htmlFor="cover" className="block text-sm font-medium text-gray-200 mb-2">
              Cover Image URL (optional)
            </label>
            <input
              type="text"
              id="cover"
              name="cover"
              value={formData.cover}
              onChange={handleChange}
              className="w-full px-4 py-2 glass border border-white/20 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
              placeholder="/audio/cover.jpg or https://..."
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 rounded-lg text-white font-semibold transition-all shadow-lg shadow-gray-500/50 hover:shadow-gray-500/70"
          >
            Add Song
          </button>
        </form>
      )}
    </div>
  );
}
