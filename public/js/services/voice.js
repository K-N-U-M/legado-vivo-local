export function scoreSpanishVoice(v) {
  const lang = String(v?.lang || '').toLowerCase();
  if (!lang.startsWith('es')) return -1;
  const name = String(v?.name || '').toLowerCase();
  let score = 0;
  if (lang === 'es-es') score += 40;
  else if (lang.startsWith('es-')) score += 20;
  if (/\b(natural|neural|online|wavenet|studio)\b/.test(name)) score += 60;
  if (/\b(google español|elvira|alvaro|álvaro|dalia|paloma|helena|laura|mónica|monica|paulina|marisol|sabina|lucía|lucia|jorge)\b/.test(name)) score += 25;
  if (!v.localService) score += 10;
  if (/\b(compact|espeak|festival|mbrola)\b/.test(name)) score -= 35;
  return score;
}

export function getSpanishVoices() {
  if (!('speechSynthesis' in window)) return [];
  try {
    return window.speechSynthesis.getVoices()
      .filter(v => String(v?.lang || '').toLowerCase().startsWith('es'))
      .sort((a, b) => scoreSpanishVoice(b) - scoreSpanishVoice(a));
  } catch {
    return [];
  }
}

export function pickBestSpanishVoice(preferredURI = '') {
  const voices = getSpanishVoices();
  if (!voices.length) return null;
  if (preferredURI) {
    const exact = voices.find(v => v.voiceURI === preferredURI);
    if (exact) return exact;
  }
  return voices[0];
}

export function applyBestSpanishVoice(utterance, preferredURI = '', { rate = 0.9, pitch = 1.0 } = {}) {
  const chosen = pickBestSpanishVoice(preferredURI);
  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang || 'es-ES';
  } else {
    utterance.lang = 'es-ES';
  }
  utterance.rate = rate;
  utterance.pitch = pitch;
}

export function createMicMeter() {
  let ctx = null;
  let source = null;
  let analyser = null;
  let raf = null;
  let peakVal = 0;

  function stop(onUpdate) {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    try { source?.disconnect(); } catch {}
    try { analyser?.disconnect(); } catch {}
    source = null;
    analyser = null;
    if (ctx) {
      try { ctx.close(); } catch {}
      ctx = null;
    }
    peakVal = 0;
    onUpdate?.({
      pct: 0,
      peak: 0,
      quality: 'Esperando micrófono',
      badgeClass: 'badge badge-violet',
      detail: '-- dB · Sin lectura',
      device: 'desactivado'
    });
  }

  function start(stream, onUpdate) {
    stop();
    const audioTrack = stream?.getAudioTracks?.()[0];
    if (!audioTrack) {
      onUpdate?.({
        pct: 0, peak: 0,
        quality: 'Sin micrófono',
        badgeClass: 'badge badge-orange',
        detail: '-- dB · No hay pista de audio',
        device: 'no detectado'
      });
      return;
    }
    const devName = audioTrack.label || 'Micrófono del sistema';
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      onUpdate?.({
        pct: 0, peak: 0,
        quality: 'No compatible',
        badgeClass: 'badge badge-orange',
        detail: '-- dB · Sin medidor de audio',
        device: devName
      });
      return;
    }
    ctx = new AC();
    source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser);
    const buffer = new Float32Array(analyser.fftSize);

    const tick = () => {
      if (!analyser) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const trackNow = stream.getAudioTracks?.()[0];
      if (!trackNow || trackNow.readyState === 'ended' || !trackNow.enabled || trackNow.muted) {
        onUpdate?.({
          pct: 0, peak: 0,
          quality: 'Silenciado / desconectado',
          badgeClass: 'badge badge-orange',
          detail: '-- dB · Revisa el botón de silencio',
          device: devName
        });
        raf = requestAnimationFrame(tick);
        return;
      }
      analyser.getFloatTimeDomainData(buffer);
      let sumSq = 0;
      let maxAbs = 0;
      for (let i = 0; i < buffer.length; i++) {
        const s = buffer[i];
        sumSq += s * s;
        const a = Math.abs(s);
        if (a > maxAbs) maxAbs = a;
      }
      const rms = Math.sqrt(sumSq / buffer.length);
      const db = rms > 0.00001 ? 20 * Math.log10(rms) : -90;
      const pct = Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
      peakVal = Math.max(pct, peakVal * 0.94);

      let quality = 'Buena señal';
      let badgeClass = 'badge badge-green';
      let note = 'Lista para grabar';
      if (db < -55) {
        quality = 'Sin señal';
        badgeClass = 'badge badge-violet';
        note = 'Habla cerca del micro';
      } else if (db < -36) {
        quality = 'Señal baja';
        badgeClass = 'badge badge-orange';
        note = 'Acércate un poco más';
      } else if (maxAbs > 0.96 || db > -10) {
        quality = 'Saturación';
        badgeClass = 'badge badge-orange';
        note = 'Demasiado alto, aléjate un poco';
      }

      const dbText = db <= -89 ? '-∞ dB' : `${db.toFixed(0)} dB`;
      onUpdate?.({
        pct,
        peak: peakVal,
        quality,
        badgeClass,
        detail: `${dbText} · ${note}`,
        device: devName
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  return { start, stop };
}
