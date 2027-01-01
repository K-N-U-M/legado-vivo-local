# Legado Vivo — Edición Local Modular

Todo funciona **100% en tu ordenador** y con un solo clic, resolviendo de raíz los bloqueos de permisos y el dictado por voz de Chrome al abrir archivos sueltos.

## Cómo abrirla (lo más sencillo)
- **Windows**: haz doble clic en `iniciar_legado_vivo.bat`.
- **Mac / Linux**: ejecuta `./iniciar_legado_vivo.sh`.
- Se abrirá sola en tu navegador en `http://127.0.0.1:4173`.

> **Importante**: no hagas doble clic en `public/index.html`. Usa siempre el lanzador para que el navegador recuerde cámara, micrófono y voz una sola vez para siempre.

## Arquitectura modular
- `server/index.mjs` — Servidor local sin dependencias externas (estáticos + API + streaming de vídeo).
- `server/store.mjs` — Persistencia atómica en `./data/state.json` y `./data/media/` (sin guardar jamás claves secretas en disco).
- `server/ai-proxy.mjs` — Puente local para Gemini (chat y transcripción de audio) y ElevenLabs (síntesis de voz).
- `public/index.html` y `public/styles/app.css` — Interfaz accesible, alegre y responsiva.
- `public/js/services/` — Módulos independientes de almacenamiento, inteligencia artificial y voz/vúmetro.
- `public/js/utils/` — Utilidades DOM seguras.
- `public/js/app.js` — Orquestador de arranque y sincronización con disco.
