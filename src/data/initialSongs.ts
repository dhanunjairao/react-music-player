import { Song } from '../types';

export const initialSongs: Song[] = [
  {
    id: 1,
    title: "Summer Vibes",
    artist: "Acoustic Dreams",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=400"
  },
  {
    id: 2,
    title: "Midnight Jazz",
    artist: "The Cool Quartet",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://images.pexels.com/photos/210922/pexels-photo-210922.jpeg?auto=compress&cs=tinysrgb&w=400"
  },
  {
    id: 3,
    title: "Electric Dreams",
    artist: "Neon Pulse",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=400"
  },
  // Local audio files found under public/audio
  {
    id: 4,
    title: "Hello Romantic Love BGM",
    artist: "Local",
    audio: "/audio/Hello-Romantic-love-BGM-Ringtone.mp3",
    cover: "https://images.pexels.com/photos/164821/pexels-photo-164821.jpeg?auto=compress&cs=tinysrgb&w=400"
  },
  {
    id: 5,
    title: "Dhaga Dhagamaney BGM",
    artist: "Local",
    audio: "/audio/Dhaga-Dhagamaney-BGM-Tone.mp3",
    cover: "https://images.pexels.com/photos/167092/pexels-photo-167092.jpeg?auto=compress&cs=tinysrgb&w=400"
  },
  {
    id: 6,
    title: "People Of Kotha",
    artist: "Local",
    audio: "/audio/People Of Kotha (PenduJatt.Com.Se).mp3",
    cover: "https://images.pexels.com/photos/167092/pexels-photo-167092.jpeg?auto=compress&cs=tinysrgb&w=400"
  }
];
