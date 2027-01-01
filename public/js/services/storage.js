const STATE_KEY = 'legado_vivo_local_state_v1';
const SECRETS_KEY = 'legado_vivo_secrets_v1';

export const storageService = {
  serverOnline: false,

  async checkHealth() {
    if (location.hostname.endsWith('.github.io')) {
      this.serverOnline = false;
      return null;
    }
    try {
      const resp = await fetch('/api/health', { cache: 'no-store' });
      if (!resp.ok) throw new Error('offline');
      const data = await resp.json();
      this.serverOnline = Boolean(data?.ok);
      return data;
    } catch {
      this.serverOnline = false;
      return null;
    }
  },

  loadSecrets() {
    try {
      const raw = sessionStorage.getItem(SECRETS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  saveSecrets(secrets) {
    try {
      sessionStorage.setItem(SECRETS_KEY, JSON.stringify({
        geminiKey: secrets.geminiKey || '',
        elevenKey: secrets.elevenKey || '',
        voiceRef: secrets.voiceRef || '',
        didKey: secrets.didKey || '',
        videoRef: secrets.videoRef || ''
      }));
    } catch {}
  },

  async loadState() {
    if (this.serverOnline) {
      try {
        const resp = await fetch('/api/state', { cache: 'no-store' });
        if (resp.ok) {
          const data = await resp.json();
          if (data?.state) return data.state;
        }
      } catch {}
    }
    try {
      const raw = localStorage.getItem(STATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async saveState(state) {
    const clean = structuredClone(state);
    if (clean.config) {
      delete clean.config.geminiKey;
      delete clean.config.elevenKey;
      delete clean.config.didKey;
      delete clean.config.voiceRef;
      delete clean.config.videoRef;
    }
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(clean));
    } catch {}

    if (this.serverOnline) {
      try {
        await fetch('/api/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: clean })
        });
      } catch {}
    }
  },

  async uploadMedia(fileName, blob) {
    if (!this.serverOnline) return null;
    const resp = await fetch(`/api/media/${encodeURIComponent(fileName)}`, {
      method: 'POST',
      headers: { 'Content-Type': blob.type || 'application/octet-stream' },
      body: blob
    });
    if (!resp.ok) return null;
    return await resp.json();
  },

  async listMedia() {
    if (!this.serverOnline) return [];
    try {
      const resp = await fetch('/api/media', { cache: 'no-store' });
      if (!resp.ok) return [];
      const data = await resp.json();
      return Array.isArray(data?.files) ? data.files : [];
    } catch {
      return [];
    }
  },

  async deleteMedia(fileName) {
    if (!this.serverOnline) return false;
    try {
      const resp = await fetch(`/api/media/${encodeURIComponent(fileName)}`, { method: 'DELETE' });
      return resp.ok;
    } catch {
      return false;
    }
  }
};
