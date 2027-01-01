import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

const SAFE_MEDIA_RE = /^[a-zA-Z0-9._-]{1,120}$/;

export function sanitizeStateForDisk(input) {
  const s = input && typeof input === 'object' ? input : {};
  const cfg = s.config && typeof s.config === 'object' ? { ...s.config } : {};
  // Nunca persistir claves secretas en disco
  delete cfg.geminiKey;
  delete cfg.elevenKey;
  delete cfg.didKey;
  delete cfg.voiceRef;
  delete cfg.videoRef;

  return {
    name: typeof s.name === 'string' && s.name.trim() ? s.name.trim().slice(0, 80) : 'Mamá',
    bioNotes: typeof s.bioNotes === 'string' ? s.bioNotes : '',
    questions: Array.isArray(s.questions) ? s.questions : [],
    answers: Array.isArray(s.answers) ? s.answers : [],
    timelineEvents: Array.isArray(s.timelineEvents) ? s.timelineEvents : [],
    sessions: Array.isArray(s.sessions) ? s.sessions : [],
    videos: Array.isArray(s.videos) ? s.videos : [],
    currentIdx: Number.isFinite(s.currentIdx) ? Math.max(0, Math.floor(s.currentIdx)) : 0,
    config: {
      llmProvider: ['local', 'gemini'].includes(cfg.llmProvider) ? cfg.llmProvider : 'local',
      geminiModel: typeof cfg.geminiModel === 'string' ? cfg.geminiModel : 'gemini-2.5-flash',
      voiceProvider: ['browser', 'elevenlabs', 'google_tts'].includes(cfg.voiceProvider) ? cfg.voiceProvider : 'browser',
      browserVoiceURI: typeof cfg.browserVoiceURI === 'string' ? cfg.browserVoiceURI : '',
      videoProvider: ['local_avatar', 'did'].includes(cfg.videoProvider) ? cfg.videoProvider : 'local_avatar',
      sessionSize: Number.isFinite(cfg.sessionSize) ? Math.max(3, Math.min(12, Math.floor(cfg.sessionSize))) : 5
    },
    updatedAt: new Date().toISOString()
  };
}

export async function ensureDirs() {
  await fs.mkdir(MEDIA_DIR, { recursive: true });
}

export async function readState() {
  await ensureDirs();
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf8');
    return sanitizeStateForDisk(JSON.parse(raw));
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

export async function writeState(rawState) {
  await ensureDirs();
  const clean = sanitizeStateForDisk(rawState);
  const tmpFile = `${STATE_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(clean, null, 2), 'utf8');
  await fs.rename(tmpFile, STATE_FILE);
  return clean;
}

export function resolveSafeMediaPath(fileName) {
  const base = path.basename(String(fileName || ''));
  if (!SAFE_MEDIA_RE.test(base) || base.startsWith('.')) return null;
  const full = path.join(MEDIA_DIR, base);
  if (!full.startsWith(MEDIA_DIR + path.sep)) return null;
  return { base, full };
}

export async function listMediaFiles() {
  await ensureDirs();
  const entries = await fs.readdir(MEDIA_DIR, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const info = resolveSafeMediaPath(entry.name);
    if (!info) continue;
    const stat = await fs.stat(info.full);
    files.push({
      name: info.base,
      size: stat.size,
      updatedAt: stat.mtime.toISOString(),
      url: `/api/media/${encodeURIComponent(info.base)}`
    });
  }
  files.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return files;
}

export async function getStorageStats() {
  await ensureDirs();
  const media = await listMediaFiles();
  const totalBytes = media.reduce((sum, f) => sum + f.size, 0);
  return {
    dataDir: DATA_DIR,
    mediaCount: media.length,
    mediaBytes: totalBytes
  };
}
