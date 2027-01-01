const DEFAULT_TIMEOUT_MS = 18000;

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function handleGeminiChat(body) {
  const apiKey = String(body?.apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return { status: 400, payload: { error: 'Falta la clave de API de Gemini.' } };
  }
  const model = String(body?.model || 'gemini-2.5-flash').replace(/[^a-zA-Z0-9._-]/g, '') || 'gemini-2.5-flash';
  const reqBody = {
    contents: Array.isArray(body?.contents) ? body.contents : [],
    generationConfig: body?.generationConfig && typeof body.generationConfig === 'object'
      ? body.generationConfig
      : { temperature: 0.7 }
  };
  if (body?.systemInstructionText) {
    reqBody.systemInstruction = { parts: [{ text: String(body.systemInstructionText) }] };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const resp = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(reqBody)
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const msg = data?.error?.message || `Error de conexión con Gemini (${resp.status})`;
    return { status: resp.status, payload: { error: msg } };
  }
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || '';
  return { status: 200, payload: { text, model } };
}

export async function handleGeminiTranscribe(body) {
  const apiKey = String(body?.apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return { status: 400, payload: { error: 'Falta la clave de API de Gemini para transcribir audio.' } };
  }
  const audioBase64 = String(body?.audioBase64 || '').trim();
  const mimeType = String(body?.mimeType || 'audio/webm').split(';')[0].trim();
  if (!audioBase64) {
    return { status: 400, payload: { error: 'No se recibió audio para transcribir.' } };
  }
  const model = String(body?.model || 'gemini-2.5-flash').replace(/[^a-zA-Z0-9._-]/g, '') || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const resp = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          { text: 'Transcribe fielmente en español lo que dice la persona en este audio. Devuelve SOLO el texto transcrito, sin comillas ni comentarios.' },
          { inlineData: { mimeType, data: audioBase64 } }
        ]
      }],
      generationConfig: { temperature: 0.1 }
    })
  }, 25000);

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const msg = data?.error?.message || `Error al transcribir con Gemini (${resp.status})`;
    return { status: resp.status, payload: { error: msg } };
  }
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || '';
  return { status: 200, payload: { text, model } };
}

export async function handleElevenLabsTTS(body) {
  const apiKey = String(body?.apiKey || process.env.ELEVENLABS_API_KEY || '').trim();
  const voiceId = String(body?.voiceId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const text = String(body?.text || '').trim();
  if (!apiKey || !voiceId || !text) {
    return { status: 400, payload: { error: 'Faltan clave, ID de voz o texto para ElevenLabs.' } };
  }

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;
  const resp = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': apiKey,
      'Accept': 'audio/mpeg'
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.55, similarity_boost: 0.78 }
    })
  }, 25000);

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    return { status: resp.status, payload: { error: errText || `Error de ElevenLabs (${resp.status})` } };
  }
  const buf = Buffer.from(await resp.arrayBuffer());
  return { status: 200, contentType: 'audio/mpeg', buffer: buf };
}
