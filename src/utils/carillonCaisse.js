// src/utils/carillonCaisse.js
// Synthetiseur Web Audio autonome du carillon doux de caisse STACK (parite exacte)

export function jouerCarillonCaisse(profil = 'CARILLON', resultat = 'success') {
  if (!profil || profil === 'SILENCIEUX' || typeof window === 'undefined') return false;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const jouerNote = (freq, startOffset, duration, gainPeak, type = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (resultat === 'success') {
      if (profil === 'BOIS') {
        jouerNote(587.33, 0.0, 0.22, 0.16, 'triangle');
        jouerNote(739.99, 0.09, 0.26, 0.15, 'triangle');
        jouerNote(880.0, 0.18, 0.36, 0.14, 'sine');
      } else {
        jouerNote(1046.5, 0.0, 0.28, 0.13, 'sine');
        jouerNote(1567.98, 0.1, 0.42, 0.12, 'sine');
      }
    } else if (profil === 'BOIS') {
      jouerNote(293.66, 0.0, 0.16, 0.15, 'triangle');
      jouerNote(220.0, 0.13, 0.26, 0.15, 'triangle');
    } else {
      jouerNote(329.63, 0.0, 0.15, 0.11, 'sine');
      jouerNote(261.63, 0.12, 0.26, 0.11, 'sine');
    }

    setTimeout(() => {
      try {
        ctx.close();
      } catch (_) {}
    }, 900);
    return true;
  } catch (_) {
    return false;
  }
}

export default jouerCarillonCaisse;
