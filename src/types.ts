export interface Song {
  id: number | string;
  title: string;
  artist: string;
  audio: string;
  cover: string;
  duration?: number;
  spotifyId?: string;
  externalUrl?: string;
  album?: string;
  releaseDate?: string;
  popularity?: number;
  isSpotifyTrack?: boolean;
}
