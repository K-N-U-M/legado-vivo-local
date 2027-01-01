import { blobToBase64 } from '../utils/dom.js';

export const aiService = {
  async chat({ contents, systemInstructionText, model, apiKey, responseMimeType }) {
    const body = { contents, systemInstructionText, model, apiKey };
    if (responseMimeType) {
      body.generationConfig = { responseMimeType, temperature: 0.6 };
    }
    const resp = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.error || `Error de conexión con Gemini (${resp.status})`);
    }
    return data.text || '';
  },

  async transcribeAudioBlob(blob, { model, apiKey }) {
    const audioBase64 = await blobToBase64(blob);
    const resp = await fetch('/api/ai/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audioBase64,
        mimeType: blob.type || 'audio/webm',
        model,
        apiKey
      })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.error || `Error al transcribir (${resp.status})`);
    }
    return data.text || '';
  },

  async synthesizeElevenLabs({ text, voiceId, apiKey }) {
    const resp = await fetch('/api/ai/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceId, apiKey })
    });
    if (!resp.ok) {
      const data = await resp.json().catch(() => ({}));
      throw new Error(data?.error || `Error de ElevenLabs (${resp.status})`);
    }
    return await resp.blob();
  }
};
