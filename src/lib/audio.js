/**
 * Audio Engine for GitWrapped
 * Plays bundled NCM / royalty-free MP3 tracks from /audio/*.mp3.
 */

export const TRACKS = [
  {
    id: 'better-times-are-coming',
    title: 'Better Times are Coming',
    artist: 'Alejandro Magaña',
    vibe: 'Synthwave · Upbeat',
    src: '/audio/better-times-are-coming.mp3',
  },
  {
    id: 'tech-house-vibes',
    title: 'Tech House Vibes',
    artist: 'Alejandro Magaña',
    vibe: 'Tech House · Groove',
    src: '/audio/tech-house-vibes.mp3',
  },
  {
    id: 'driving-ambition',
    title: 'Driving Ambition',
    artist: 'Ahjay Stelino',
    vibe: 'Uplifting · Energetic',
    src: '/audio/driving-ambition.mp3',
  },
];

class WrappedAudioEngine {
  constructor() {
    this.audioEl = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.currentTrackIndex = 0;
    this.hasAudioFile = false;
    this.playToken = 0;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach(fn => fn(state));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      track: TRACKS[this.currentTrackIndex],
      trackIndex: this.currentTrackIndex,
      hasAudioFile: this.hasAudioFile,
    };
  }

  async start(trackIndex = this.currentTrackIndex) {
    const token = ++this.playToken;
    this.currentTrackIndex = ((trackIndex % TRACKS.length) + TRACKS.length) % TRACKS.length;
    this.stopCurrentSource();

    const track = TRACKS[this.currentTrackIndex];
    const audio = new Audio(track.src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.isMuted ? 0 : 0.45;
    this.audioEl = audio;

    try {
      await audio.play();
      if (token !== this.playToken) {
        audio.pause();
        audio.src = '';
        return;
      }
      this.hasAudioFile = true;
      this.isPlaying = true;
    } catch {
      if (token !== this.playToken) return;
      this.stopCurrentSource();
      this.hasAudioFile = false;
      this.isPlaying = false;
    }

    this.notify();
  }

  stopCurrentSource() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
  }

  pause() {
    this.playToken++;
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.notify();
  }

  async togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else if (this.audioEl) {
      const token = ++this.playToken;
      try {
        await this.audioEl.play();
        if (token === this.playToken) {
          this.isPlaying = true;
          this.notify();
        }
      } catch {
        this.start(this.currentTrackIndex);
      }
    } else {
      this.start(this.currentTrackIndex);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audioEl) {
      this.audioEl.volume = this.isMuted ? 0 : 0.45;
    }
    this.notify();
  }

  selectTrack(index) {
    this.start(index);
  }

  nextTrack() {
    const nextIdx = (this.currentTrackIndex + 1) % TRACKS.length;
    this.start(nextIdx);
  }

  destroy() {
    this.playToken++;
    this.isPlaying = false;
    this.stopCurrentSource();
    this.notify();
  }
}

export const audioEngine = new WrappedAudioEngine();
