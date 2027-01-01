(() => {
      'use strict';

      const STORAGE_KEY = 'legado_vivo_mama_v2';
      const SECRETS_KEY = 'legado_vivo_secrets_v1';
      const DB_NAME = 'legado_vivo_media_v1';
      const DB_STORE = 'clips';
      const ALLOWED_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
      const LEGACY_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'];
      const DEFAULT_MODEL = 'gemini-3.8-flash';
      const TAB_TITLES = {
        inicio: 'Perfil | Legado Vivo',
        captura: 'Vídeos | Legado Vivo',
        entrevista: 'Entrevista | Legado Vivo',
        linea: 'Línea de Vida | Legado Vivo',
        escaner: 'Escáner 3D | Legado Vivo',
        sala: 'Sala | Legado Vivo',
        config: 'Configuración | Legado Vivo'
      };
      const STOP_WORDS = new Set([
        'que', 'como', 'para', 'con', 'una', 'uno', 'las', 'los', 'del',
        'por', 'mas', 'muy', 'sobre', 'algo', 'cuentame', 'dime', 'tus',
        'sus', 'esta', 'este', 'eso', 'esa', 'fue', 'era', 'son', 'hay',
        'cuando', 'donde', 'quien', 'cual', 'pero', 'sin', 'entre', 'todo',
        'toda', 'aqui', 'alli', 'ahora', 'antes', 'despues', 'tiene', 'tienes'
      ]);
      const CATEGORY_KEYWORDS = {
        Identidad: ['nombre', 'llamas', 'naciste', 'nacimiento', 'tierra', 'pueblo', 'ciudad', 'origen', 'pais'],
        Infancia: ['infancia', 'nina', 'nino', 'pequena', 'pequeno', 'colegio', 'escuela', 'juegos', 'jugabas'],
        Familia: ['familia', 'hijos', 'padres', 'hermanos', 'abuela', 'abuelo', 'tradicion', 'navidad', 'domingo', 'reunion'],
        Cocina: ['receta', 'comida', 'plato', 'cocina', 'croquetas', 'guiso', 'postre', 'mesa', 'comer', 'comeremos'],
        Trabajo: ['trabajo', 'oficio', 'profesion', 'empresa', 'jefe', 'aprendi', 'trabajabas', 'empleo'],
        Humor: ['graciosa', 'gracioso', 'risa', 'broma', 'chiste', 'anecdota', 'divertida', 'divertido'],
        Gustos: ['musica', 'cancion', 'pelicula', 'plan', 'libro', 'gusta', 'aficion', 'hobby', 'alegra'],
        Frases: ['frase', 'refran', 'dicho', 'expresion', 'repites', 'muletilla', 'dices'],
        Consejos: ['consejo', 'vida', 'ensenanza', 'aprendizaje', 'momento', 'animo', 'recomiendas', 'ayuda'],
        Legado: ['legado', 'recordar', 'recuerdo', 'siempre', 'futuro', 'mensaje', 'herencia']
      };
      const DEFAULT_QUESTIONS = [
        { category: 'Orígenes', stage: 'Infancia', text: '¿Cómo te llamas completo, en qué año y fecha naciste y en qué pueblo o ciudad?' },
        { category: 'Orígenes', stage: 'Infancia', text: '¿Cómo se llamaban tus padres y hermanos, y en qué calle o casa vivíais?' },
        { category: 'Infancia', stage: 'Infancia', text: '¿A qué colegio o escuela fuiste, en qué años y quién fue tu mejor amistad allí?' },
        { category: 'Infancia', stage: 'Infancia', text: '¿Qué recuerdo o verano concreto de tu niñez recuerdas mejor y qué edad tenías?' },
        { category: 'Juventud', stage: 'Juventud', text: '¿Cuál fue tu primer trabajo o estudio, en qué año empezaste y dónde estaba?' },
        { category: 'Juventud', stage: 'Juventud', text: '¿Cuándo, dónde y en qué año conociste a tu gran amor o pareja?' },
        { category: 'Adultez', stage: 'Adultez', text: '¿En qué año os casasteis o empezasteis a vivir juntos y dónde fue vuestro primer hogar?' },
        { category: 'Adultez', stage: 'Adultez', text: '¿Cómo se llaman tus hijos, en qué años nacieron y qué tradición familiar no faltaba?' },
        { category: 'Madurez', stage: 'Madurez', text: '¿Qué viaje, mudanza o logro importante marcó tu madurez y en qué año ocurrió?' },
        { category: 'Legado', stage: 'Atemporal', text: '¿Qué frase, receta o consejo con tu historia quieres que recordemos siempre?' }
      ];
      const TIMELINE_ERAS = ['Infancia', 'Juventud', 'Adultez', 'Madurez', 'Atemporal'];
      const ERA_ORDER = { Infancia: 0, Juventud: 1, Adultez: 2, Madurez: 3, Atemporal: 4 };
      const EVENT_ICON_TYPES = {
        nacimiento: { label: 'Orígenes', icon: 'ic-baby', dtClass: 'dt-pink', badgeClass: 'badge-pink' },
        infancia: { label: 'Infancia', icon: 'ic-sun', dtClass: 'dt-amber', badgeClass: 'badge-amber' },
        estudios: { label: 'Estudios', icon: 'ic-school', dtClass: 'dt-sky', badgeClass: 'badge-sky' },
        amor: { label: 'Amor', icon: 'ic-rings', dtClass: 'dt-rose', badgeClass: 'badge-pink' },
        familia: { label: 'Familia', icon: 'ic-family', dtClass: 'dt-violet', badgeClass: 'badge-violet' },
        hogar: { label: 'Hogar', icon: 'ic-home', dtClass: 'dt-orange', badgeClass: 'badge-amber' },
        trabajo: { label: 'Trabajo', icon: 'ic-briefcase', dtClass: 'dt-sky', badgeClass: 'badge-sky' },
        viaje: { label: 'Viajes', icon: 'ic-plane', dtClass: 'dt-mint', badgeClass: 'badge-mint' },
        cocina: { label: 'Cocina', icon: 'ic-utensils', dtClass: 'dt-orange', badgeClass: 'badge-amber' },
        musica: { label: 'Música', icon: 'ic-music', dtClass: 'dt-pink', badgeClass: 'badge-pink' },
        logro: { label: 'Logro', icon: 'ic-trophy', dtClass: 'dt-amber', badgeClass: 'badge-amber' },
        legado: { label: 'Legado', icon: 'ic-heart', dtClass: 'dt-violet', badgeClass: 'badge-violet' }
      };
      const STAGE_SEQUENCE = ['Orígenes', 'Infancia', 'Juventud', 'Adultez', 'Madurez', 'Legado'];
      const PENDING_STAGE_META = {
        Orígenes: { label: 'Orígenes (nacimiento, padres y raíces)', minTarget: 2 },
        Infancia: { label: 'Infancia (0–14 años, colegio y niñez)', minTarget: 2 },
        Juventud: { label: 'Juventud (15–29 años, primer trabajo y amor)', minTarget: 2 },
        Adultez: { label: 'Adultez (30–55 años, boda, hijos y hogar)', minTarget: 2 },
        Madurez: { label: 'Madurez (55+ años, logros, nietos y cambios)', minTarget: 2 },
        Legado: { label: 'Legado (recetas, valores y consejos)', minTarget: 2 }
      };
      const ADAPTIVE_QUESTION_BANK = [
        // 1. Orígenes (nacimiento y raíces)
        { category: 'Orígenes', stage: 'Infancia', text: '¿Cómo se llamaban tus abuelos maternos y paternos y de qué pueblo venían?' },
        { category: 'Orígenes', stage: 'Infancia', text: '¿Cuál era el oficio de tus padres y cuántas personas vivíais en esa casa?' },
        // 2. Infancia (0–14 años)
        { category: 'Infancia', stage: 'Infancia', text: '¿Qué años recuerdas de tu infancia y qué juegos o fiestas del barrio no olvidabas?' },
        { category: 'Infancia', stage: 'Infancia', text: '¿Cómo se llamaba tu maestra o profesor más querido y qué aprendiste con él o ella?' },
        { category: 'Infancia', stage: 'Infancia', text: '¿Hubo alguna travesura o anécdota de niña con tus hermanos? ¿Qué edad tendrías?' },
        // 3. Juventud (15–29 años)
        { category: 'Juventud', stage: 'Juventud', text: '¿Qué edad tenías cuando empezaste a trabajar o a estudiar fuera, y en qué ciudad?' },
        { category: 'Juventud', stage: 'Juventud', text: '¿Cómo se llamaban tus amistades de juventud y adónde ibais los fines de semana?' },
        { category: 'Juventud', stage: 'Juventud', text: '¿Qué canción, baile o cine marcó tus años jóvenes y en qué década fue?' },
        // 4. Adultez (30–55 años)
        { category: 'Adultez', stage: 'Adultez', text: '¿Quién estuvo contigo el día de tu boda o mudanza importante y en qué fecha o año fue?' },
        { category: 'Adultez', stage: 'Adultez', text: '¿En qué empresas o lugares trabajaste durante más años y qué fechas recuerdas?' },
        { category: 'Adultez', stage: 'Adultez', text: '¿Cuál fue el primer viaje especial en familia, en qué año y a qué lugar fuisteis?' },
        { category: 'Adultez', stage: 'Adultez', text: '¿Quién te enseñó tu receta más famosa, en qué año la hiciste por primera vez y qué lleva?' },
        // 5. Madurez (55+ años)
        { category: 'Madurez', stage: 'Madurez', text: '¿En qué año te jubilaste o cambiaste de etapa, y qué día recuerdas con más orgullo?' },
        { category: 'Madurez', stage: 'Madurez', text: '¿Cómo viviste la llegada de los nietos o los cambios recientes de la familia? ¿Qué años?' },
        { category: 'Madurez', stage: 'Madurez', text: '¿Qué momento difícil superaste en la vida y qué persona fue tu gran apoyo entonces?' },
        // 6. Legado (valores y cierre)
        { category: 'Legado', stage: 'Atemporal', text: '¿Qué costumbre familiar quieres que sigamos celebrando cada año y quién la empezó?' },
        { category: 'Legado', stage: 'Atemporal', text: 'Si pudieras dejar un consejo con tu experiencia para tus hijos y nietos, ¿qué dirías?' }
      ];
      const THANKS_PHRASES = [
        'Qué bonito recuerdo, muchas gracias.',
        'Me encanta esa historia. Seguimos con otra.',
        'Gracias por contarlo tan bien.'
      ];
      const WELCOME_CHAT = '¡Hola! Guarda las respuestas en "Entrevista" y charlamos aquí.';

      function makeDuotoneIcon(id, colorClass = 'dt-violet', extraClass = '') {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('class', `ico-dt ${colorClass}${extraClass ? ` ${extraClass}` : ''}`);
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', `#${id}`);
        svg.appendChild(use);
        return svg;
      }

      function setButtonWithIcon(btn, iconId, colorClass, label) {
        btn.replaceChildren(makeDuotoneIcon(iconId, colorClass));
        if (label) {
          btn.appendChild(document.createTextNode(` ${label}`));
        }
      }

      function createDefaultState() {
        return {
          name: 'Mamá',
          videos: [],
          questions: DEFAULT_QUESTIONS.map(q => ({ ...q })),
          answers: [],
          sessions: [],
          timelineEvents: [],
          currentIdx: 0,
          config: {
            llmProvider: 'local',
            geminiKey: '',
            geminiModel: DEFAULT_MODEL,
            voiceProvider: 'browser',
            browserVoiceURI: '',
            voiceRef: '',
            elevenKey: '',
            videoProvider: 'local_avatar',
            videoRef: '',
            didKey: '',
            proxyUrl: '',
            sessionSize: 5
          }
        };
      }

      // Gestión de secretos únicamente en sesión
      function readSecrets() {
        try {
          const raw = sessionStorage.getItem(SECRETS_KEY);
          if (!raw) return {};
          const parsed = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (e) {
          return {};
        }
      }

      function writeSecrets(secrets) {
        try {
          sessionStorage.setItem(SECRETS_KEY, JSON.stringify({
            geminiKey: typeof secrets.geminiKey === 'string' ? secrets.geminiKey : '',
            voiceRef: typeof secrets.voiceRef === 'string' ? secrets.voiceRef : '',
            elevenKey: typeof secrets.elevenKey === 'string' ? secrets.elevenKey : '',
            videoRef: typeof secrets.videoRef === 'string' ? secrets.videoRef : '',
            didKey: typeof secrets.didKey === 'string' ? secrets.didKey : ''
          }));
        } catch (e) {}
      }

      function normalizeModel(model) {
        if (typeof model !== 'string') return DEFAULT_MODEL;
        if (ALLOWED_MODELS.includes(model)) return model;
        if (LEGACY_MODELS.includes(model)) return DEFAULT_MODEL;
        return DEFAULT_MODEL;
      }

      function sanitizeImportedData(raw, existingSecrets) {
        const base = createDefaultState();
        if (!raw || typeof raw !== 'object') return { state: base, migratedLegacySecrets: false };

        const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : base.name;
        const questions = Array.isArray(raw.questions)
          ? raw.questions
              .filter(q => q && typeof q.text === 'string' && q.text.trim())
              .map(q => ({
                category: typeof q.category === 'string' && q.category.trim() ? q.category.trim() : 'Especial',
                text: q.text.trim(),
                ...(q.adaptive ? { adaptive: true } : {}),
                ...(typeof q.reason === 'string' && q.reason.trim() ? { reason: q.reason.trim() } : {})
              }))
          : base.questions;
        const validQuestions = questions.length ? questions : base.questions;

        const answers = Array.isArray(raw.answers)
          ? raw.answers
              .filter(a => a && typeof a.question === 'string' && typeof a.answer === 'string' && a.answer.trim())
              .map(a => ({
                id: typeof a.id === 'string' && a.id ? a.id : `a${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
                category: typeof a.category === 'string' && a.category.trim() ? a.category.trim() : 'Recuerdo',
                question: a.question.trim(),
                answer: a.answer.trim(),
                ...(typeof a.sessionId === 'string' && a.sessionId ? { sessionId: a.sessionId } : {}),
                ...(a.adaptive ? { adaptive: true } : {}),
                ...(typeof a.createdAt === 'string' && a.createdAt ? { createdAt: a.createdAt } : {}),
                ...(typeof a.reason === 'string' && a.reason.trim() ? { reason: a.reason.trim() } : {})
              }))
          : [];

        const sessions = Array.isArray(raw.sessions)
          ? raw.sessions
              .filter(s => s && typeof s.id === 'string' && s.id)
              .map((s, idx) => ({
                id: s.id,
                number: Number.isInteger(s.number) && s.number > 0 ? s.number : idx + 1,
                startedAt: typeof s.startedAt === 'string' ? s.startedAt : new Date().toISOString(),
                completedAt: typeof s.completedAt === 'string' ? s.completedAt : null,
                topicFocus: typeof s.topicFocus === 'string' && s.topicFocus.trim() ? s.topicFocus.trim() : 'Adaptativa',
                askedCount: Number.isInteger(s.askedCount) && s.askedCount >= 0 ? s.askedCount : 0,
                answeredCount: Number.isInteger(s.answeredCount) && s.answeredCount >= 0 ? s.answeredCount : 0
              }))
          : [];

        const timelineEvents = Array.isArray(raw.timelineEvents)
          ? raw.timelineEvents
              .filter(ev => ev && typeof ev.title === 'string' && ev.title.trim())
              .map(ev => {
                const rawYear = Number.isInteger(ev.year) ? ev.year : (typeof ev.year === 'string' && /^\d{4}$/.test(ev.year.trim()) ? Number(ev.year.trim()) : null);
                const year = rawYear !== null && rawYear >= 1900 && rawYear <= 2035 ? rawYear : null;
                const era = TIMELINE_ERAS.includes(ev.era) ? ev.era : 'Atemporal';
                const icon = Object.prototype.hasOwnProperty.call(EVENT_ICON_TYPES, ev.icon) ? ev.icon : 'legado';
                const source = ['ai', 'local', 'manual'].includes(ev.source) ? ev.source : 'local';
                return {
                  id: typeof ev.id === 'string' && ev.id ? ev.id : `ev${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
                  title: ev.title.trim().slice(0, 90),
                  year,
                  era,
                  dateLabel: typeof ev.dateLabel === 'string' && ev.dateLabel.trim() ? ev.dateLabel.trim().slice(0, 32) : (year ? String(year) : era),
                  icon,
                  summary: typeof ev.summary === 'string' ? ev.summary.trim().slice(0, 320) : '',
                  sourceAnswerId: typeof ev.sourceAnswerId === 'string' && ev.sourceAnswerId ? ev.sourceAnswerId : null,
                  source,
                  createdAt: typeof ev.createdAt === 'string' ? ev.createdAt : new Date().toISOString()
                };
              })
          : [];

        const videos = Array.isArray(raw.videos)
          ? raw.videos
              .filter(v => v && typeof v.id === 'string' && typeof v.name === 'string')
              .map(v => ({
                id: v.id,
                name: v.name,
                size: typeof v.size === 'string' ? v.size : 'Clip local',
                status: typeof v.status === 'string' ? v.status : 'Listo',
                mimeType: typeof v.mimeType === 'string' ? v.mimeType : 'video/webm',
                hasBlob: Boolean(v.hasBlob),
                url: null
              }))
          : [];

        const rawIdx = Number.isInteger(raw.currentIdx) ? raw.currentIdx : 0;
        const currentIdx = Math.max(0, Math.min(rawIdx, validQuestions.length - 1));

        const rc = raw.config && typeof raw.config === 'object' ? raw.config : {};
        const migratedLegacySecrets = Boolean(
          (typeof rc.geminiKey === 'string' && rc.geminiKey) ||
          (typeof rc.voiceRef === 'string' && rc.voiceRef) ||
          (typeof rc.elevenKey === 'string' && rc.elevenKey) ||
          (typeof rc.videoRef === 'string' && rc.videoRef) ||
          (typeof rc.didKey === 'string' && rc.didKey)
        );
        const secrets = existingSecrets || readSecrets();
        const geminiKey = (typeof secrets.geminiKey === 'string' && secrets.geminiKey) || (typeof rc.geminiKey === 'string' ? rc.geminiKey : '');
        const voiceRef = (typeof secrets.voiceRef === 'string' && secrets.voiceRef) || (typeof rc.voiceRef === 'string' ? rc.voiceRef : '');
        const elevenKey = (typeof secrets.elevenKey === 'string' && secrets.elevenKey) || (typeof rc.elevenKey === 'string' ? rc.elevenKey : '');
        const videoRef = (typeof secrets.videoRef === 'string' && secrets.videoRef) || (typeof rc.videoRef === 'string' ? rc.videoRef : '');
        const didKey = (typeof secrets.didKey === 'string' && secrets.didKey) || (typeof rc.didKey === 'string' ? rc.didKey : '');
        const proxyUrl = typeof rc.proxyUrl === 'string' ? rc.proxyUrl.trim().replace(/\/+$/, '') : '';
        const rawSessionSize = Number.isInteger(rc.sessionSize) ? rc.sessionSize : Number(rc.sessionSize);
        const sessionSize = Number.isFinite(rawSessionSize) && rawSessionSize >= 3 && rawSessionSize <= 10 ? Math.round(rawSessionSize) : 5;

        const llmProvider = ['local', 'gemini', 'custom'].includes(rc.llmProvider) ? rc.llmProvider : 'local';
        const voiceProvider = ['browser', 'google_tts', 'elevenlabs'].includes(rc.voiceProvider) ? rc.voiceProvider : 'browser';
        const videoProvider = ['local_avatar', 'did', 'heygen'].includes(rc.videoProvider) ? rc.videoProvider : 'local_avatar';

        return {
          migratedLegacySecrets,
          state: {
            name,
            videos,
            questions: validQuestions,
            answers,
            sessions,
            timelineEvents,
            currentIdx,
            config: {
              llmProvider,
              geminiKey,
              geminiModel: normalizeModel(rc.geminiModel),
              voiceProvider,
              voiceRef,
              elevenKey,
              videoProvider,
              videoRef,
              didKey,
              proxyUrl,
              sessionSize
            }
          }
        };
      }

      function loadState() {
        const secrets = readSecrets();
        try {
          const rawStr = localStorage.getItem(STORAGE_KEY);
          if (rawStr) {
            const parsed = JSON.parse(rawStr);
            const result = sanitizeImportedData(parsed, secrets);
            if (result.migratedLegacySecrets) {
              writeSecrets(result.state.config);
              persistStateOnly(result.state);
            }
            return result.state;
          }
        } catch (e) {}
        return createDefaultState();
      }

      function persistStateOnly(targetState) {
        try {
          const safe = {
            name: targetState.name,
            videos: targetState.videos.map(v => ({
              id: v.id,
              name: v.name,
              size: v.size,
              status: v.status,
              mimeType: v.mimeType || 'video/webm',
              hasBlob: Boolean(v.hasBlob || v.url),
              url: null
            })),
            questions: targetState.questions,
            answers: targetState.answers,
            sessions: targetState.sessions || [],
            timelineEvents: targetState.timelineEvents || [],
            currentIdx: targetState.currentIdx,
            config: {
              llmProvider: targetState.config.llmProvider,
              geminiModel: targetState.config.geminiModel,
              voiceProvider: targetState.config.voiceProvider,
              videoProvider: targetState.config.videoProvider,
              proxyUrl: targetState.config.proxyUrl || '',
              sessionSize: targetState.config.sessionSize || 5
            }
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
        } catch (e) {}
      }

      function saveState() {
        writeSecrets(state.config);
        persistStateOnly(state);
      }

      // IndexedDB para conservar vídeos entre recargas
      const videoDB = (() => {
        let dbPromise = null;
        function open() {
          if (dbPromise) return dbPromise;
          if (!('indexedDB' in window)) return Promise.resolve(null);
          dbPromise = new Promise(resolve => {
            try {
              const req = indexedDB.open(DB_NAME, 1);
              req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(DB_STORE)) {
                  db.createObjectStore(DB_STORE);
                }
              };
              req.onsuccess = () => resolve(req.result);
              req.onerror = () => resolve(null);
              req.onblocked = () => resolve(null);
            } catch (e) {
              resolve(null);
            }
          });
          return dbPromise;
        }
        return {
          async put(id, blob) {
            try {
              const db = await open();
              if (!db) return false;
              return await new Promise(resolve => {
                const tx = db.transaction(DB_STORE, 'readwrite');
                tx.objectStore(DB_STORE).put(blob, id);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
              });
            } catch (e) {
              return false;
            }
          },
          async get(id) {
            try {
              const db = await open();
              if (!db) return null;
              return await new Promise(resolve => {
                const tx = db.transaction(DB_STORE, 'readonly');
                const req = tx.objectStore(DB_STORE).get(id);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
              });
            } catch (e) {
              return null;
            }
          },
          async del(id) {
            try {
              const db = await open();
              if (!db) return false;
              return await new Promise(resolve => {
                const tx = db.transaction(DB_STORE, 'readwrite');
                tx.objectStore(DB_STORE).delete(id);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
              });
            } catch (e) {
              return false;
            }
          }
        };
      })();

      // Seguimiento de URLs temporales para liberar memoria
      const activeBlobUrls = new Set();
      function trackBlobUrl(blob) {
        const url = URL.createObjectURL(blob);
        activeBlobUrls.add(url);
        return url;
      }
      function revokeBlobUrl(url) {
        if (!url) return;
        if (activeBlobUrls.has(url)) {
          URL.revokeObjectURL(url);
          activeBlobUrls.delete(url);
        }
      }
      function revokeAllBlobUrls() {
        activeBlobUrls.forEach(url => URL.revokeObjectURL(url));
        activeBlobUrls.clear();
      }

      // Estado de la aplicación
      let state = loadState();
      let activeTab = 'inicio';
      let stageMode = 'auto'; // 'auto' | 'video' | 'avatar'
      let speaking = false;
      let mouthOpen = 0;
      let rafId = null;
      let avatarFrame = 0;
      let speakFallbackTimer = null;
      let chatHistory = [];
      let chatBusy = false;
      let toastTimer = null;

      // Estado cámara / grabación
      let camStream = null;
      let mediaRecorder = null;
      let recInterval = null;
      let recStartedAt = 0;
      let recStopPromise = null;

      // Estado dictados y entrevista guiada por IA
      let askRec = null;
      let autoRunning = false;
      let autoRunId = 0;
      let autoRec = null;
      let autoSilenceTimer = null;
      let autoEchoTimer = null;
      let cancelAutoStep = null;
      let selectedPendingFocus = 'auto';

      // Estado del Álbum paginado en Línea de Vida
      const ALBUM_PAGE_SIZE = 5;
      let albumSearchQuery = '';
      let albumCategoryFilterVal = 'Todas';
      let albumSortVal = 'chrono';
      let albumPage = 1;
      let editingAnswerId = null;

      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

      // Referencias DOM principales
      const toastEl = document.getElementById('toast');
      const tabButtons = [...document.querySelectorAll('.nav-btn[role="tab"]')];
      const tabPanels = [...document.querySelectorAll('.tab-panel[role="tabpanel"]')];
      const tablistEl = document.querySelector('.tablist');
      const fileInput = document.getElementById('videoFileInput');
      const dropzone = document.getElementById('dropzone');
      const importFileInput = document.getElementById('importFileInput');
      const camPreview = document.getElementById('cameraPreview');
      const camPlaceholder = document.getElementById('cameraPlaceholder');
      const recIndicator = document.getElementById('recIndicator');
      const recTimer = document.getElementById('recTimer');
      const autoStartBtn = document.getElementById('autoStartBtn');
      const autoStopBtn = document.getElementById('autoStopBtn');
      const autoStatusText = document.getElementById('autoStatusText');
      const pendingTopicSelect = document.getElementById('pendingTopicSelect');
      const liveTranscriptBox = document.getElementById('liveTranscriptBox');
      const fallbackTextWrap = document.getElementById('fallbackTextWrap');
      const fallbackAnswerInput = document.getElementById('fallbackAnswerInput');
      const fallbackSaveBtn = document.getElementById('fallbackSaveBtn');
      const stageVideo = document.getElementById('stageVideo');
      const stage3dCanvas = document.getElementById('stage3dCanvas');
      let scanController = null;
      let model3dController = null;
      let timelineController = null;
      let adaptiveInterviewEngine = null;
      const sessionStatusBadge = document.getElementById('sessionStatusBadge');
      const adaptiveModeBadge = document.getElementById('adaptiveModeBadge');
      const interviewReasonChip = document.getElementById('interviewReasonChip');
      const finishAnswerBtn = document.getElementById('finishAnswerBtn');
      const answersSubtitle = document.getElementById('answersSubtitle');
      const albumSearchInput = document.getElementById('albumSearchInput');
      const albumCategoryFilter = document.getElementById('albumCategoryFilter');
      const albumSortSelect = document.getElementById('albumSortSelect');
      const albumPagination = document.getElementById('albumPagination');
      const albumRangeLabel = document.getElementById('albumRangeLabel');
      const albumPageLabel = document.getElementById('albumPageLabel');
      const albumPrevBtn = document.getElementById('albumPrevBtn');
      const albumNextBtn = document.getElementById('albumNextBtn');
      const avatarCanvas = document.getElementById('avatarCanvas');
      const avatarCtx = avatarCanvas.getContext('2d');
      const portraitFrame = document.getElementById('portraitFrame');
      const stageModeBtn = document.getElementById('stageModeBtn');
      const voiceToggle = document.getElementById('voiceToggle');
      const speakingStatus = document.getElementById('speakingStatus');
      const captionBar = document.getElementById('captionBar');
      const chatMessages = document.getElementById('chatMessages');
      const chatInput = document.getElementById('chatInput');
      const sendChatBtn = document.getElementById('sendChatBtn');
      const voiceAskBtn = document.getElementById('voiceAskBtn');
      const clearChatBtn = document.getElementById('clearChatBtn');
      const testGeminiBtn = document.getElementById('testGeminiBtn');
      const geminiTestStatus = document.getElementById('geminiTestStatus');

      function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
      }

      function normalizeText(str) {
        return String(str || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
      }

      function getBrainLabel() {
        if (state.config.llmProvider === 'gemini' && state.config.geminiKey) {
          return `Gemini (${state.config.geminiModel})`;
        }
        if (state.config.llmProvider === 'gemini') {
          return 'Gemini (falta clave)';
        }
        if (state.config.llmProvider === 'custom') {
          return 'Modo local (escalado pendiente)';
        }
        return 'Modo local';
      }

      // Navegación accesible por pestañas
      function switchTab(tab, { focusTab = false } = {}) {
        if (!TAB_TITLES[tab]) return;
        const previousTab = activeTab;
        if (previousTab === 'entrevista' && tab !== 'entrevista') {
          if (autoRunning) {
            stopAutoInterview(false);
          } else if (camStream) {
            stopCamera();
          }
        }
        if (previousTab === 'escaner' && tab !== 'escaner') {
          scanController?.stop();
        }
        if (previousTab === 'sala' && tab !== 'sala') {
          cancelActiveSpeech();
          pauseStageVideo();
        }
        if (previousTab === 'linea' && tab !== 'linea') {
          timelineController?.stopSpeech();
        }
        activeTab = tab;
        document.title = TAB_TITLES[tab];

        tabButtons.forEach(btn => {
          const selected = btn.dataset.tab === tab;
          btn.setAttribute('aria-selected', String(selected));
          btn.tabIndex = selected ? 0 : -1;
          if (selected) {
            btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            if (focusTab) btn.focus();
          }
        });

        tabPanels.forEach(panel => {
          const show = panel.id === `tab-${tab}`;
          panel.hidden = !show;
        });

        if (tab === 'entrevista' && previousTab !== 'entrevista') {
          renderPendingTopicsSelect();
          startCamera();
        }
        if (tab === 'linea') {
          timelineController?.render();
          renderAnswers();
        }
        syncAvatarLoop();
        model3dController?.syncLoops();
      }

      tabButtons.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      tablistEl.addEventListener('keydown', e => {
        const idx = tabButtons.indexOf(document.activeElement);
        if (idx === -1) return;
        let targetIdx = -1;
        if (e.key === 'ArrowRight') targetIdx = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = tabButtons.length - 1;
        if (targetIdx >= 0) {
          e.preventDefault();
          switchTab(tabButtons[targetIdx].dataset.tab, { focusTab: true });
        }
      });

      // Delegación de botones de navegación/acción sin onclick en línea
      document.querySelectorAll('[data-goto-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.gotoTab;
          switchTab(target);
          if (target === 'entrevista' && btn.classList.contains('btn-primary')) {
            runAutoInterview();
          }
        });
      });
      document.querySelectorAll('[data-action="export"]').forEach(btn => {
        btn.addEventListener('click', exportLegacy);
      });
      document.querySelectorAll('[data-action="import"]').forEach(btn => {
        btn.addEventListener('click', () => importFileInput.click());
      });
      document.querySelectorAll('[data-quick-ask]').forEach(btn => {
        btn.addEventListener('click', () => sendQuestion(btn.dataset.quickAsk));
      });

      function buildLocalBioInsights() {
        const answers = state.answers || [];
        const allCats = [...new Set(state.questions.map(q => q.category))];
        const coveredCats = new Set(answers.map(a => a.category));
        const missingCats = allCats.filter(c => !coveredCats.has(c));

        if (!answers.length) {
          return { summary: '', missingCats, duplicatePairs: 0 };
        }

        // Resumidor extractivo local por riqueza informativa (años, nombres propios, longitud útil)
        const candidates = [];
        answers.forEach(a => {
          const parts = String(a.answer || '').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length >= 18);
          parts.forEach(s => {
            let score = Math.min(3, s.length / 55);
            if (/\b(19\d\d|20\d\d)\b/.test(s)) score += 2.2;
            const properNouns = (s.slice(1).match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}\b/g) || []).length;
            score += Math.min(3, properNouns * 0.9);
            if (/\b(pueblo|casa|abuel|madre|padre|hijos|boda|cocin|receta|trabajo|escuela)\b/i.test(s)) score += 1.4;
            candidates.push({ text: s, score });
          });
        });
        candidates.sort((a, b) => b.score - a.score);
        const picked = [];
        for (const c of candidates) {
          if (picked.length >= 2) break;
          if (!picked.some(p => p === c.text)) picked.push(c.text);
        }

        // Detector local de recuerdos muy similares (similitud de Jaccard sobre palabras normalizadas)
        const tokenSets = answers.map(a => new Set(
          normalizeText(a.answer).split(/[^a-z0-9]+/).filter(t => t.length >= 3 && !STOP_WORDS.has(t))
        ));
        let duplicatePairs = 0;
        for (let i = 0; i < tokenSets.length; i++) {
          if (tokenSets[i].size < 4) continue;
          for (let j = i + 1; j < tokenSets.length; j++) {
            if (tokenSets[j].size < 4) continue;
            let inter = 0;
            tokenSets[i].forEach(t => { if (tokenSets[j].has(t)) inter++; });
            const union = tokenSets[i].size + tokenSets[j].size - inter;
            if (union > 0 && inter / union >= 0.65) duplicatePairs++;
          }
        }

        return { summary: picked.join(' '), missingCats, duplicatePairs };
      }

      // Renderizados específicos para evitar sobrescribir campos sin guardar
      function renderProfile() {
        const initial = (state.name || 'M').trim().charAt(0).toUpperCase() || 'M';
        document.getElementById('profileInitial').textContent = initial;
        document.getElementById('profileNameTitle').textContent = state.name;
        document.getElementById('stageName').textContent = state.name;

        const quickInput = document.getElementById('quickNameInput');
        if (document.activeElement !== quickInput) {
          quickInput.value = state.name;
        }

        const pct = state.questions.length
          ? Math.min(100, Math.round((state.answers.length / state.questions.length) * 100))
          : 0;
        document.getElementById('statVideos').textContent = String(state.videos.length);
        document.getElementById('statAnswers').textContent = String(state.answers.length);
        document.getElementById('statReady').textContent = `${pct}%`;
        document.getElementById('readinessLabel').textContent = `${pct}%`;
        document.getElementById('readinessBar').style.width = `${pct}%`;
        document.getElementById('readinessTrack').setAttribute('aria-valuenow', String(pct));

        const brainLabel = getBrainLabel();
        const brainBadge = document.getElementById('activeBrainBadge');
        brainBadge.replaceChildren(makeDuotoneIcon('ic-brain', 'dt-mint'), document.createTextNode(` ${brainLabel}`));
        document.getElementById('salaProviderBadge').textContent = brainLabel;

        const bioBox = document.getElementById('bioSummaryBox');
        if (bioBox) {
          const insights = buildLocalBioInsights();
          bioBox.replaceChildren();
          const title = document.createElement('strong');
          title.textContent = 'Retrato biográfico local: ';
          bioBox.appendChild(title);
          if (insights.summary) {
            bioBox.appendChild(document.createTextNode(insights.summary));
          } else {
            bioBox.appendChild(document.createTextNode('Aún sin recuerdos. Empieza la entrevista para generar el retrato automático.'));
          }
          const metaLine = document.createElement('div');
          metaLine.style.marginTop = '8px';
          metaLine.style.fontSize = '14px';
          const parts = [];
          if (insights.missingCats.length) {
            parts.push(`Temas pendientes: ${insights.missingCats.slice(0, 4).join(', ')}`);
          } else {
            parts.push('Todas las áreas vitales cubiertas ✨');
          }
          if (insights.duplicatePairs > 0) {
            parts.push(`Posibles recuerdos repetidos: ${insights.duplicatePairs}`);
          }
          metaLine.textContent = parts.join(' · ');
          bioBox.appendChild(metaLine);
        }
      }

      function renderConfig() {
        document.getElementById('cfgLlmProvider').value = state.config.llmProvider;
        document.getElementById('cfgGeminiKey').value = state.config.geminiKey;
        document.getElementById('cfgGeminiModel').value = state.config.geminiModel;
        document.getElementById('cfgVoiceProvider').value = state.config.voiceProvider;
        document.getElementById('cfgVoiceRef').value = state.config.voiceRef;
        document.getElementById('cfgElevenKey').value = state.config.elevenKey || '';
        document.getElementById('cfgVideoProvider').value = state.config.videoProvider;
        document.getElementById('cfgVideoRef').value = state.config.videoRef;
        document.getElementById('cfgDidKey').value = state.config.didKey || '';
        document.getElementById('cfgProxyUrl').value = state.config.proxyUrl || '';
      }

      function encodeMonoWav(samples, sampleRate) {
        const len = samples.length;
        const buf = new ArrayBuffer(44 + len * 2);
        const view = new DataView(buf);
        const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + len * 2, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, len * 2, true);
        for (let i = 0; i < len; i++) {
          const s = Math.max(-1, Math.min(1, samples[i]));
          view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        }
        return new Blob([buf], { type: 'audio/wav' });
      }

      const extractingVoiceIds = new Set();

      async function extractCleanVoiceWav(videoObj, triggerBtn = null) {
        if (extractingVoiceIds.has(videoObj.id)) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          toast('Tu navegador no soporta procesamiento local de audio');
          return;
        }
        extractingVoiceIds.add(videoObj.id);
        if (triggerBtn) triggerBtn.disabled = true;
        let ctx = null;
        try {
          toast('Filtrando ruido grave, limpiando silencios y extrayendo voz... 🎙️');
          const blob = await videoDB.get(videoObj.id);
          const rawBuf = blob ? await blob.arrayBuffer() : await (await fetch(videoObj.url)).arrayBuffer();
          ctx = new AudioCtx();
          const audioBuf = await ctx.decodeAudioData(rawBuf.slice(0));
          const sr = audioBuf.sampleRate;
          const total = audioBuf.length;
          const chCount = audioBuf.numberOfChannels;
          const mono = new Float32Array(total);
          for (let c = 0; c < chCount; c++) {
            const data = audioBuf.getChannelData(c);
            for (let i = 0; i < total; i++) mono[i] += data[i] / chCount;
          }

          // Filtro digital pasa-altos de primer orden (~85 Hz) para eliminar zumbidos y golpes de mesa
          const rc = 1 / (2 * Math.PI * 85);
          const dt = 1 / sr;
          const alpha = rc / (rc + dt);
          let prevX = 0;
          let prevY = 0;
          for (let i = 0; i < total; i++) {
            const x = mono[i];
            const y = alpha * (prevY + x - prevX);
            mono[i] = y;
            prevX = x;
            prevY = y;
          }

          // Puerta de energía por ventanas de 40 ms para recortar silencios largos
          const win = Math.max(1, Math.floor(sr * 0.04));
          const padWins = 4;
          const numWins = Math.ceil(total / win);
          const active = new Uint8Array(numWins);
          const threshold = 0.014;
          for (let w = 0; w < numWins; w++) {
            const start = w * win;
            const end = Math.min(total, start + win);
            let sum = 0;
            for (let i = start; i < end; i++) sum += mono[i] * mono[i];
            const rms = Math.sqrt(sum / Math.max(1, end - start));
            if (rms >= threshold) {
              for (let p = Math.max(0, w - padWins); p <= Math.min(numWins - 1, w + padWins); p++) {
                active[p] = 1;
              }
            }
          }

          let keptLen = 0;
          for (let w = 0; w < numWins; w++) {
            if (active[w]) keptLen += Math.min(win, total - w * win);
          }
          const out = keptLen > sr * 0.3 ? new Float32Array(keptLen) : mono;
          if (out !== mono) {
            let offset = 0;
            for (let w = 0; w < numWins; w++) {
              if (!active[w]) continue;
              const start = w * win;
              const end = Math.min(total, start + win);
              out.set(mono.subarray(start, end), offset);
              offset += end - start;
            }
          }

          // Normalización suave a -1 dB
          let peak = 0;
          for (let i = 0; i < out.length; i++) {
            const a = Math.abs(out[i]);
            if (a > peak) peak = a;
          }
          if (peak > 0.001) {
            const gain = 0.89 / peak;
            for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i] * gain));
          }

          const wavBlob = encodeMonoWav(out, sr);
          const wavUrl = URL.createObjectURL(wavBlob);
          const a = document.createElement('a');
          a.href = wavUrl;
          a.download = `${videoObj.name.replace(/\.[^.]+$/, '')}_voz_limpia.wav`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(wavUrl), 1500);
          toast(`¡Voz limpia y filtrada lista (${(out.length / sr).toFixed(1)}s)! 🎙️`);
        } catch (err) {
          toast('No se pudo extraer la pista de audio de este vídeo');
        } finally {
          extractingVoiceIds.delete(videoObj.id);
          if (triggerBtn) triggerBtn.disabled = false;
          if (ctx) ctx.close().catch(() => {});
        }
      }

      function renderVideos() {
        const box = document.getElementById('videoList');
        box.replaceChildren();
        if (!state.videos.length) {
          const empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'Todavía no hay vídeos guardados. ¡Graba el primero en Entrevista!';
          box.appendChild(empty);
          return;
        }

        state.videos.forEach(v => {
          const card = document.createElement('div');
          card.className = 'item-card';

          const meta = document.createElement('div');
          meta.className = 'item-meta';

          const title = document.createElement('strong');
          title.style.fontSize = '14px';
          title.style.display = 'block';
          title.style.wordBreak = 'break-word';
          title.textContent = v.name;

          const sub = document.createElement('div');
          sub.style.fontSize = '12px';
          sub.style.color = 'var(--muted)';
          sub.style.marginTop = '2px';
          sub.textContent = `${v.size} · `;

          const statusSpan = document.createElement('span');
          statusSpan.style.fontWeight = '700';
          statusSpan.style.color = v.url ? 'var(--mint)' : 'var(--orange)';
          statusSpan.textContent = v.status;
          sub.appendChild(statusSpan);

          meta.appendChild(title);
          meta.appendChild(sub);

          const actions = document.createElement('div');
          actions.className = 'item-actions';

          if (v.url) {
            const vid = document.createElement('video');
            vid.src = v.url;
            vid.controls = true;
            vid.preload = 'metadata';
            vid.playsInline = true;
            vid.setAttribute('aria-label', `Reproducir ${v.name}`);
            actions.appendChild(vid);

            const wavBtn = document.createElement('button');
            wavBtn.type = 'button';
            wavBtn.className = 'icon-btn';
            wavBtn.title = 'Extraer voz limpia (WAV sin silencios)';
            wavBtn.setAttribute('aria-label', `Extraer voz limpia de ${v.name}`);
            wavBtn.appendChild(makeDuotoneIcon('ic-mic', 'dt-mint'));
            wavBtn.addEventListener('click', () => extractCleanVoiceWav(v, wavBtn));
            actions.appendChild(wavBtn);

            const dl = document.createElement('a');
            dl.className = 'icon-btn';
            dl.href = v.url;
            dl.download = v.name;
            dl.setAttribute('aria-label', `Descargar vídeo ${v.name}`);
            dl.appendChild(makeDuotoneIcon('ic-download', 'dt-sky'));
            actions.appendChild(dl);
          }

          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'icon-btn del-btn';
          del.setAttribute('aria-label', `Eliminar vídeo ${v.name}`);
          del.appendChild(makeDuotoneIcon('ic-trash', 'dt-rose'));
          del.addEventListener('click', () => removeVideo(v.id));
          actions.appendChild(del);

          card.appendChild(meta);
          card.appendChild(actions);
          box.appendChild(card);
        });
      }

      function setLiveTranscript(text) {
        if (!liveTranscriptBox) return;
        const clean = String(text || '').trim();
        if (clean) {
          liveTranscriptBox.textContent = clean;
          liveTranscriptBox.classList.remove('is-placeholder');
        } else {
          liveTranscriptBox.textContent = 'Aquí aparecerán tus palabras mientras hablas...';
          liveTranscriptBox.classList.add('is-placeholder');
        }
      }

      function renderPendingTopicsSelect() {
        if (!pendingTopicSelect) return;
        const counts = new Map();
        (state.answers || []).forEach(a => {
          counts.set(a.category, (counts.get(a.category) || 0) + 1);
        });

        const stagesWithMeta = STAGE_SEQUENCE.map((stage, orderIdx) => {
          const count = counts.get(stage) || 0;
          const meta = PENDING_STAGE_META[stage] || { label: stage, minTarget: 2 };
          const statusRank = count === 0 ? 0 : (count < meta.minTarget ? 1 : 2);
          const suffix = count === 0
            ? 'pendiente'
            : (count === 1 ? '1 recuerdo (ampliable)' : `${count} recuerdos (profundizar)`);
          return { stage, orderIdx, statusRank, text: `${meta.label} · ${suffix}` };
        });

        stagesWithMeta.sort((a, b) => (a.statusRank - b.statusRank) || (a.orderIdx - b.orderIdx));

        pendingTopicSelect.replaceChildren();
        const autoOpt = document.createElement('option');
        autoOpt.value = 'auto';
        autoOpt.textContent = 'Automático: la IA guía el recorrido';
        pendingTopicSelect.appendChild(autoOpt);

        stagesWithMeta.forEach(item => {
          const opt = document.createElement('option');
          opt.value = item.stage;
          opt.textContent = item.text;
          pendingTopicSelect.appendChild(opt);
        });

        const validValues = new Set(['auto', ...STAGE_SEQUENCE]);
        if (!validValues.has(selectedPendingFocus)) selectedPendingFocus = 'auto';
        pendingTopicSelect.value = selectedPendingFocus;
      }

      function renderInterview() {
        if (!state.questions.length) return;
        state.currentIdx = Math.max(0, Math.min(state.currentIdx, state.questions.length - 1));
        const q = state.questions[state.currentIdx];
        const catEl = document.getElementById('interviewCategory');
        if (catEl) {
          catEl.replaceChildren(makeDuotoneIcon('ic-sparkle', 'dt-pink'), document.createTextNode(` ${q.category}`));
        }
        const qEl = document.getElementById('interviewQuestion');
        if (qEl) qEl.textContent = q.text;

        const targetSize = state.config.sessionSize || 5;
        const doneSessions = (state.sessions || []).filter(s => s.completedAt).length;
        if (sessionStatusBadge && !autoRunning) {
          sessionStatusBadge.textContent = `Sesión ${doneSessions + 1} · ${targetSize} preguntas`;
        }
        if (adaptiveModeBadge) {
          const usesGemini = state.config.llmProvider === 'gemini' && Boolean(state.config.geminiKey);
          adaptiveModeBadge.textContent = usesGemini ? 'IA adaptativa: Gemini' : 'IA adaptativa: Motor local';
          adaptiveModeBadge.className = `badge ${usesGemini ? 'badge-mint' : 'badge-sky'}`;
        }
        if (interviewReasonChip) {
          if (q.reason) {
            interviewReasonChip.replaceChildren(
              makeDuotoneIcon('ic-bulb', 'dt-amber'),
              document.createTextNode(q.reason)
            );
            interviewReasonChip.hidden = false;
          } else {
            interviewReasonChip.hidden = true;
            interviewReasonChip.replaceChildren();
          }
        }
        renderPendingTopicsSelect();
        if (!autoRunning) {
          setLiveTranscript('');
        }
      }

      function getAnswerStageRank(category) {
        const idx = STAGE_SEQUENCE.indexOf(category);
        if (idx >= 0) return idx;
        const norm = normalizeText(category || '');
        if (norm.includes('identidad') || norm.includes('origen')) return 0;
        if (norm.includes('infancia') || norm.includes('escuela')) return 1;
        if (norm.includes('juventud') || norm.includes('estudio')) return 2;
        if (norm.includes('familia') || norm.includes('hogar') || norm.includes('trabajo') || norm.includes('viaje') || norm.includes('cocina') || norm.includes('amor') || norm.includes('adult')) return 3;
        if (norm.includes('madurez') || norm.includes('superacion') || norm.includes('logro')) return 4;
        return 5;
      }

      function speakAlbumAnswer(answerObj) {
        if (!('speechSynthesis' in window)) {
          toast('Tu navegador no admite lectura por voz');
          return;
        }
        timelineController?.stopSpeech();
        const u = new SpeechSynthesisUtterance(`${answerObj.category}. ${answerObj.question}. ${answerObj.answer}`);
        applyBestSpanishVoice(u, { rate: 0.94, pitch: 1.0 });
        try { window.speechSynthesis.speak(u); } catch (e) {}
      }

      function renderAnswers() {
        const box = document.getElementById('answersList');
        if (!box) return;
        box.replaceChildren();

        const sessionMap = new Map((state.sessions || []).map(s => [s.id, s]));
        if (answersSubtitle) {
          const sCount = (state.sessions || []).length;
          answersSubtitle.textContent = state.answers.length
            ? `${state.answers.length} recuerdos en ${sCount || 1} ${sCount === 1 ? 'sesión' : 'sesiones'}. Busca, filtra, ordena o edita cualquier recuerdo aquí.`
            : 'Todo lo guardado en la entrevista aparecerá aquí ordenado, filtrado y con buscador.';
        }

        // Actualizar opciones del filtro por categoría/etapa
        if (albumCategoryFilter) {
          const uniqueCats = Array.from(new Set(state.answers.map(a => a.category).filter(Boolean)))
            .sort((a, b) => a.localeCompare(b, 'es'));
          if (albumCategoryFilterVal !== 'Todas' && !uniqueCats.includes(albumCategoryFilterVal)) {
            albumCategoryFilterVal = 'Todas';
          }
          albumCategoryFilter.replaceChildren();
          const allOpt = document.createElement('option');
          allOpt.value = 'Todas';
          allOpt.textContent = 'Todas las etapas y temas';
          albumCategoryFilter.appendChild(allOpt);
          uniqueCats.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            albumCategoryFilter.appendChild(opt);
          });
          albumCategoryFilter.value = albumCategoryFilterVal;
        }

        if (!state.answers.length) {
          if (albumPagination) albumPagination.hidden = true;
          const empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'Aún no hay recuerdos guardados. ¡Empieza la entrevista!';
          box.appendChild(empty);
          return;
        }

        const normQuery = normalizeText(albumSearchQuery.trim());
        const filtered = state.answers.filter(a => {
          if (albumCategoryFilterVal !== 'Todas' && a.category !== albumCategoryFilterVal) return false;
          if (!normQuery) return true;
          const sess = a.sessionId ? sessionMap.get(a.sessionId) : null;
          const hay = normalizeText(`${a.category} ${a.question} ${a.answer} ${sess ? `sesion ${sess.number}` : ''}`);
          return hay.includes(normQuery);
        });

        const sorted = filtered.slice().sort((a, b) => {
          const tA = a.createdAt ? Date.parse(a.createdAt) || 0 : 0;
          const tB = b.createdAt ? Date.parse(b.createdAt) || 0 : 0;
          if (albumSortVal === 'newest') return tB - tA;
          if (albumSortVal === 'oldest') return tA - tB;
          if (albumSortVal === 'category') return a.category.localeCompare(b.category, 'es') || (tA - tB);
          // Orden cronológico por defecto
          const rDiff = getAnswerStageRank(a.category) - getAnswerStageRank(b.category);
          return rDiff !== 0 ? rDiff : (tA - tB);
        });

        if (!sorted.length) {
          if (albumPagination) albumPagination.hidden = true;
          const empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'No hay recuerdos que coincidan con tu búsqueda o filtro.';
          box.appendChild(empty);
          return;
        }

        const total = sorted.length;
        const totalPages = Math.max(1, Math.ceil(total / ALBUM_PAGE_SIZE));
        albumPage = Math.max(1, Math.min(albumPage, totalPages));
        const startIdx = (albumPage - 1) * ALBUM_PAGE_SIZE;
        const endIdx = Math.min(total, startIdx + ALBUM_PAGE_SIZE);
        const pageItems = sorted.slice(startIdx, endIdx);

        if (albumPagination) {
          albumPagination.hidden = false;
          if (albumRangeLabel) albumRangeLabel.textContent = `Mostrando ${startIdx + 1}–${endIdx} de ${total} recuerdos`;
          if (albumPageLabel) albumPageLabel.textContent = `Página ${albumPage} de ${totalPages}`;
          if (albumPrevBtn) albumPrevBtn.disabled = albumPage <= 1;
          if (albumNextBtn) albumNextBtn.disabled = albumPage >= totalPages;
        }

        pageItems.forEach(a => {
          const card = document.createElement('article');
          card.className = 'memory-card';

          const head = document.createElement('div');
          head.className = 'memory-head';

          const badgeGroup = document.createElement('div');
          badgeGroup.style.display = 'flex';
          badgeGroup.style.gap = '6px';
          badgeGroup.style.flexWrap = 'wrap';

          const badge = document.createElement('span');
          badge.className = 'badge badge-violet';
          badge.textContent = a.category;
          badgeGroup.appendChild(badge);

          const sess = a.sessionId ? sessionMap.get(a.sessionId) : null;
          if (sess) {
            const sBadge = document.createElement('span');
            sBadge.className = 'badge badge-sky';
            sBadge.textContent = `Sesión ${sess.number}`;
            badgeGroup.appendChild(sBadge);
          }

          const btns = document.createElement('div');
          btns.style.display = 'flex';
          btns.style.gap = '6px';

          const speakBtn = document.createElement('button');
          speakBtn.type = 'button';
          speakBtn.className = 'icon-btn';
          speakBtn.setAttribute('aria-label', `Escuchar recuerdo de ${a.category}`);
          speakBtn.appendChild(makeDuotoneIcon('ic-sound', 'dt-sky'));
          speakBtn.addEventListener('click', () => speakAlbumAnswer(a));

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'icon-btn';
          editBtn.setAttribute('aria-label', `Editar recuerdo de ${a.category}`);
          editBtn.appendChild(makeDuotoneIcon('ic-edit', 'dt-violet'));
          editBtn.addEventListener('click', () => {
            editingAnswerId = editingAnswerId === a.id ? null : a.id;
            renderAnswers();
          });

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'icon-btn del-btn';
          delBtn.setAttribute('aria-label', `Eliminar recuerdo de ${a.category}`);
          delBtn.appendChild(makeDuotoneIcon('ic-trash', 'dt-rose'));
          delBtn.addEventListener('click', () => removeAnswer(a.id));

          btns.appendChild(speakBtn);
          btns.appendChild(editBtn);
          btns.appendChild(delBtn);
          head.appendChild(badgeGroup);
          head.appendChild(btns);

          const qEl = document.createElement('div');
          qEl.className = 'memory-q';
          qEl.textContent = a.question;

          card.appendChild(head);
          card.appendChild(qEl);

          if (editingAnswerId === a.id) {
            const form = document.createElement('div');
            form.className = 'memory-inline-edit';

            const catSelect = document.createElement('select');
            catSelect.setAttribute('aria-label', 'Etapa o tema del recuerdo');
            const editCats = Array.from(new Set([...STAGE_SEQUENCE, a.category].filter(Boolean)));
            editCats.forEach(c => {
              const opt = document.createElement('option');
              opt.value = c;
              opt.textContent = c;
              catSelect.appendChild(opt);
            });
            catSelect.value = a.category;

            const ta = document.createElement('textarea');
            ta.setAttribute('aria-label', 'Texto del recuerdo');
            ta.value = a.answer;

            const row = document.createElement('div');
            row.className = 'btn-row';

            const saveBtn = document.createElement('button');
            saveBtn.type = 'button';
            saveBtn.className = 'btn btn-primary btn-sm';
            setButtonWithIcon(saveBtn, 'ic-save', 'dt-white', 'Guardar cambios');
            saveBtn.addEventListener('click', () => {
              const newText = ta.value.trim();
              if (!newText) {
                toast('El recuerdo no puede quedar vacío');
                ta.focus();
                return;
              }
              a.category = catSelect.value || a.category;
              a.answer = newText;
              editingAnswerId = null;
              saveState();
              timelineController?.syncAnswer(a);
              renderProfile();
              renderPendingTopicsSelect();
              renderAnswers();
              toast('Recuerdo actualizado ✨');
            });

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn btn-secondary btn-sm';
            cancelBtn.textContent = 'Cancelar';
            cancelBtn.addEventListener('click', () => {
              editingAnswerId = null;
              renderAnswers();
            });

            row.appendChild(saveBtn);
            row.appendChild(cancelBtn);
            form.appendChild(catSelect);
            form.appendChild(ta);
            form.appendChild(row);
            card.appendChild(form);
          } else {
            const aEl = document.createElement('p');
            aEl.className = 'memory-a';
            aEl.textContent = a.answer;
            card.appendChild(aEl);
          }

          box.appendChild(card);
        });
      }

      function getFirstPlayableVideo() {
        return state.videos.find(v => Boolean(v.url)) || null;
      }

      function isModel3dStageVisible() {
        return stageMode === 'model3d';
      }

      function isVideoStageVisible() {
        if (stageMode === 'model3d' || stageMode === 'avatar') return false;
        const playable = getFirstPlayableVideo();
        if (!playable) return false;
        return stageMode === 'video' || stageMode === 'auto';
      }

      function renderStageMedia() {
        const playable = getFirstPlayableVideo();
        const show3d = stageMode === 'model3d';
        const showVideo = !show3d && Boolean(playable) && (stageMode === 'video' || stageMode === 'auto');

        stageModeBtn.hidden = !playable && !show3d && !model3dController?.hasLoadedModel();
        if (playable) {
          if (stageVideo.getAttribute('src') !== playable.url) {
            stageVideo.setAttribute('src', playable.url);
            stageVideo.load();
          }
        } else {
          stageVideo.removeAttribute('src');
        }

        if (show3d) {
          stageModeBtn.textContent = playable ? 'Ver vídeo real' : 'Ver avatar animado';
        } else if (showVideo) {
          stageModeBtn.textContent = 'Ver avatar animado';
        } else {
          stageModeBtn.textContent = model3dController?.hasLoadedModel() ? 'Ver modelo 3D' : (playable ? 'Ver vídeo real' : 'Ver modelo 3D');
        }

        stageVideo.hidden = !showVideo;
        stage3dCanvas.hidden = !show3d;
        avatarCanvas.hidden = showVideo || show3d;
        if (!showVideo) pauseStageVideo();
        syncAvatarLoop();
        model3dController?.syncLoops();
      }

      function pauseStageVideo() {
        try { stageVideo.pause(); } catch (e) {}
      }

      async function removeVideo(id) {
        const target = state.videos.find(v => v.id === id);
        if (target && target.url) {
          revokeBlobUrl(target.url);
        }
        state.videos = state.videos.filter(v => v.id !== id);
        await videoDB.del(id);
        saveState();
        renderVideos();
        renderProfile();
        renderStageMedia();
        toast('Vídeo eliminado');
      }

      function removeAnswer(id) {
        if (editingAnswerId === id) editingAnswerId = null;
        state.answers = state.answers.filter(a => a.id !== id);
        state.timelineEvents = (state.timelineEvents || []).filter(ev => ev.source === 'manual' || ev.sourceAnswerId !== id);
        saveState();
        renderAnswers();
        renderProfile();
        renderPendingTopicsSelect();
        timelineController?.render();
        toast('Recuerdo eliminado');
      }

      async function hydrateVideos() {
        let changed = false;
        for (const v of state.videos) {
          if (v.url) continue;
          const blob = await videoDB.get(v.id);
          if (blob) {
            v.url = trackBlobUrl(blob);
            v.hasBlob = true;
            if (v.status === 'Vuelve a subir para reproducir') {
              v.status = 'Guardado localmente';
            }
            changed = true;
          } else {
            v.hasBlob = false;
            if (v.status !== 'Vuelve a subir para reproducir') {
              v.status = 'Vuelve a subir para reproducir';
              changed = true;
            }
          }
        }
        if (changed) saveState();
        renderVideos();
        renderProfile();
        renderStageMedia();
      }

      // Subida de archivos con validación y persistencia en IndexedDB
      async function handleFiles(files) {
        const list = [...files];
        let added = 0;
        let savedInDb = 0;
        for (const file of list) {
          if (!file.type || !file.type.startsWith('video/')) continue;
          const id = `v${Date.now()}_${Math.random().toString(16).slice(2, 6)}`;
          const url = trackBlobUrl(file);
          const persisted = await videoDB.put(id, file);
          if (persisted) savedInDb++;
          state.videos.unshift({
            id,
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            status: persisted ? 'Guardado localmente' : 'Solo esta sesión',
            mimeType: file.type,
            hasBlob: persisted,
            url
          });
          added++;
        }
        fileInput.value = '';
        if (added === 0) {
          toast('Solo se admiten archivos de vídeo (MP4, WebM o MOV)');
          return;
        }
        saveState();
        renderVideos();
        renderProfile();
        renderStageMedia();
        toast(savedInDb === added
          ? `¡${added === 1 ? 'Vídeo añadido' : `${added} vídeos añadidos`} al baúl! 🎉`
          : `Vídeo añadido solo para esta sesión (almacenamiento local lleno o bloqueado)`);
      }

      fileInput.addEventListener('change', e => handleFiles(e.target.files));
      ['dragenter', 'dragover'].forEach(ev => {
        dropzone.addEventListener(ev, e => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });
      ['dragleave', 'drop'].forEach(ev => {
        dropzone.addEventListener(ev, e => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });
      dropzone.addEventListener('drop', e => {
        if (e.dataTransfer?.files?.length) handleFiles(e.dataTransfer.files);
      });

      // Perfil
      document.getElementById('saveQuickNameBtn').addEventListener('click', () => {
        const val = document.getElementById('quickNameInput').value.trim();
        if (!val) {
          toast('Escribe un nombre para actualizar el perfil');
          return;
        }
        state.name = val;
        saveState();
        renderProfile();
        toast('¡Nombre actualizado! 💖');
      });

      // Exportar / Importar copias JSON sin claves
      function exportLegacy() {
        const payload = {
          version: 3,
          exportedAt: new Date().toISOString(),
          name: state.name,
          questions: state.questions,
          answers: state.answers,
          sessions: state.sessions || [],
          timelineEvents: state.timelineEvents || [],
          currentIdx: state.currentIdx,
          videos: state.videos.map(v => ({
            id: v.id,
            name: v.name,
            size: v.size,
            status: 'Referencia exportada (sin vídeo)',
            mimeType: v.mimeType || 'video/webm',
            hasBlob: false,
            url: null
          })),
          config: {
            llmProvider: state.config.llmProvider,
            geminiModel: state.config.geminiModel,
            voiceProvider: state.config.voiceProvider,
            videoProvider: state.config.videoProvider,
            sessionSize: state.config.sessionSize || 5
          }
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'legado_vivo.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast('¡Copia exportada sin claves! 📦');
      }

      importFileInput.addEventListener('change', async e => {
        const file = e.target.files?.[0];
        importFileInput.value = '';
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.answers) && !Array.isArray(parsed.questions))) {
            throw new Error('Formato no válido');
          }
          const preservedVideos = state.videos;
          const preservedSecrets = {
            geminiKey: state.config.geminiKey,
            voiceRef: state.config.voiceRef,
            elevenKey: state.config.elevenKey,
            videoRef: state.config.videoRef,
            didKey: state.config.didKey
          };
          const { state: imported } = sanitizeImportedData(parsed, preservedSecrets);
          imported.videos = preservedVideos;
          state = imported;
          saveState();
          timelineController?.ensureBackfill();
          editingAnswerId = null;
          albumPage = 1;
          selectedPendingFocus = 'auto';
          renderProfile();
          renderConfig();
          renderInterview();
          renderAnswers();
          timelineController?.render();
          toast('¡Copia restaurada con éxito! 📥');
        } catch (err) {
          toast('No se pudo importar el archivo JSON');
        }
      });

      // Selector opcional de período/tema pendiente (la IA siempre mantiene el timón)
      if (pendingTopicSelect) {
        pendingTopicSelect.addEventListener('change', () => {
          selectedPendingFocus = pendingTopicSelect.value || 'auto';
          if (autoRunning) {
            toast(selectedPendingFocus === 'auto'
              ? 'La IA retomará el recorrido automático en la siguiente pregunta.'
              : `La IA pasará a "${selectedPendingFocus}" en la siguiente pregunta.`);
            return;
          }
          if (adaptiveInterviewEngine) {
            const previewQ = adaptiveInterviewEngine.planLocalNextQuestion({
              focusTopic: selectedPendingFocus,
              askedSet: new Set()
            });
            const curQ = state.questions[state.currentIdx];
            if (!curQ || normalizeText(curQ.text) !== normalizeText(previewQ.text)) {
              state.questions.push(previewQ);
              state.currentIdx = state.questions.length - 1;
              saveState();
            }
            renderInterview();
          }
        });
      }

      // Controles del Álbum paginado en Línea de Vida
      if (albumSearchInput) {
        albumSearchInput.addEventListener('input', () => {
          albumSearchQuery = albumSearchInput.value;
          albumPage = 1;
          renderAnswers();
        });
      }
      if (albumCategoryFilter) {
        albumCategoryFilter.addEventListener('change', () => {
          albumCategoryFilterVal = albumCategoryFilter.value || 'Todas';
          albumPage = 1;
          renderAnswers();
        });
      }
      if (albumSortSelect) {
        albumSortSelect.addEventListener('change', () => {
          albumSortVal = albumSortSelect.value || 'chrono';
          albumPage = 1;
          renderAnswers();
        });
      }
      if (albumPrevBtn) {
        albumPrevBtn.addEventListener('click', () => {
          if (albumPage > 1) {
            albumPage--;
            renderAnswers();
          }
        });
      }
      if (albumNextBtn) {
        albumNextBtn.addEventListener('click', () => {
          albumPage++;
          renderAnswers();
        });
      }

      // Respaldo de texto únicamente cuando el navegador no admite reconocimiento de voz
      if (fallbackSaveBtn && fallbackAnswerInput) {
        fallbackSaveBtn.addEventListener('click', async () => {
          const text = fallbackAnswerInput.value.trim();
          if (!text) {
            toast('Escribe tu recuerdo antes de continuar');
            fallbackAnswerInput.focus();
            return;
          }
          fallbackSaveBtn.disabled = true;
          try {
            const q = state.questions[state.currentIdx];
            const savedAns = saveAnswerForQuestion(q, text, null);
            fallbackAnswerInput.value = '';
            if (selectedPendingFocus !== 'auto' && q.category === selectedPendingFocus) {
              selectedPendingFocus = 'auto';
            }
            saveState();
            renderAnswers();
            renderProfile();
            timelineController?.syncAnswer(savedAns);
            if (adaptiveInterviewEngine) {
              const nextQ = await adaptiveInterviewEngine.generateNextQuestion({
                sessionNumber: (state.sessions || []).length + 1,
                stepInSession: 1,
                sessionSize: state.config.sessionSize || 5,
                lastQuestion: q.text,
                lastAnswer: text,
                focusTopic: selectedPendingFocus,
                askedSet: new Set([q.text])
              });
              state.questions.push(nextQ);
              state.currentIdx = state.questions.length - 1;
              saveState();
            }
            renderInterview();
            toast('¡Recuerdo guardado! 🌈');
          } finally {
            fallbackSaveBtn.disabled = false;
          }
        });
      }

      function saveAnswerForQuestion(q, text, sessionId = null) {
        const idx = state.answers.findIndex(a => a.question === q.text);
        if (idx >= 0) {
          state.answers[idx].answer = text;
          if (sessionId && !state.answers[idx].sessionId) state.answers[idx].sessionId = sessionId;
          if (q.adaptive) state.answers[idx].adaptive = true;
          if (q.reason && !state.answers[idx].reason) state.answers[idx].reason = q.reason;
          return state.answers[idx];
        }
        const newObj = {
          id: `a${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
          category: q.category,
          question: q.text,
          answer: text,
          createdAt: new Date().toISOString(),
          ...(sessionId ? { sessionId } : {}),
          ...(q.adaptive ? { adaptive: true } : {}),
          ...(q.reason ? { reason: q.reason } : {})
        };
        state.answers.unshift(newObj);
        return newObj;
      }

      // Cámara y grabación de vídeo robusta
      function pickVideoMimeType() {
        if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
          return { mimeType: '', ext: 'webm' };
        }
        const candidates = [
          { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
          { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
          { mimeType: 'video/webm', ext: 'webm' },
          { mimeType: 'video/mp4', ext: 'mp4' }
        ];
        return candidates.find(c => MediaRecorder.isTypeSupported(c.mimeType)) || { mimeType: '', ext: 'webm' };
      }

      function isRecording() {
        return Boolean(mediaRecorder && mediaRecorder.state === 'recording');
      }

      let micMeterCtx = null;
      let micMeterSource = null;
      let micMeterAnalyser = null;
      let micMeterRaf = null;
      let micMeterPeakVal = 0;

      function updateMicMeterUI({ pct = 0, peak = 0, db = -90, quality = 'Esperando micrófono', badgeClass = 'badge badge-violet', detail = '-- dB · Sin lectura', device = '' } = {}) {
        const fill = document.getElementById('micMeterFill');
        const peakEl = document.getElementById('micMeterPeak');
        const track = document.getElementById('micMeterTrack');
        const badge = document.getElementById('micQualityBadge');
        const dbLabel = document.getElementById('micDbLabel');
        const devLabel = document.getElementById('micDeviceLabel');
        if (fill) fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        if (peakEl) peakEl.style.left = `${Math.max(0, Math.min(98, peak))}%`;
        if (track) track.setAttribute('aria-valuenow', String(Math.round(pct)));
        if (badge) {
          badge.className = badgeClass;
          badge.textContent = quality;
        }
        if (dbLabel) dbLabel.textContent = detail;
        if (devLabel && device) devLabel.textContent = `Dispositivo: ${device}`;
      }

      function stopMicMeter() {
        if (micMeterRaf) {
          cancelAnimationFrame(micMeterRaf);
          micMeterRaf = null;
        }
        try { micMeterSource?.disconnect(); } catch (e) {}
        try { micMeterAnalyser?.disconnect(); } catch (e) {}
        micMeterSource = null;
        micMeterAnalyser = null;
        if (micMeterCtx) {
          try { micMeterCtx.close(); } catch (e) {}
          micMeterCtx = null;
        }
        micMeterPeakVal = 0;
        updateMicMeterUI({
          pct: 0,
          peak: 0,
          quality: 'Esperando micrófono',
          badgeClass: 'badge badge-violet',
          detail: '-- dB · Sin lectura',
          device: 'desactivado'
        });
      }

      function startMicMeter(stream) {
        stopMicMeter();
        const audioTrack = stream?.getAudioTracks?.()[0];
        if (!audioTrack) {
          updateMicMeterUI({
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
          updateMicMeterUI({
            quality: 'No compatible',
            badgeClass: 'badge badge-orange',
            detail: '-- dB · Navegador sin medidor de audio',
            device: devName
          });
          return;
        }
        try {
          micMeterCtx = new AC();
          micMeterSource = micMeterCtx.createMediaStreamSource(stream);
          micMeterAnalyser = micMeterCtx.createAnalyser();
          micMeterAnalyser.fftSize = 1024;
          micMeterAnalyser.smoothingTimeConstant = 0.72;
          micMeterSource.connect(micMeterAnalyser);
          const buffer = new Float32Array(micMeterAnalyser.fftSize);

          const tick = () => {
            if (!micMeterAnalyser || !camStream) return;
            if (micMeterCtx.state === 'suspended') {
              micMeterCtx.resume().catch(() => {});
            }
            const trackNow = camStream.getAudioTracks?.()[0];
            if (!trackNow || trackNow.readyState === 'ended' || !trackNow.enabled || trackNow.muted) {
              updateMicMeterUI({
                pct: 0,
                peak: 0,
                quality: 'Silenciado / desconectado',
                badgeClass: 'badge badge-orange',
                detail: '-- dB · Revisa el botón de silencio',
                device: devName
              });
              micMeterRaf = requestAnimationFrame(tick);
              return;
            }
            micMeterAnalyser.getFloatTimeDomainData(buffer);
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
            micMeterPeakVal = Math.max(pct, micMeterPeakVal * 0.94);

            let quality = 'Buena señal';
            let badgeClass = 'badge badge-green';
            let statusNote = 'Lista para grabar';
            if (db < -55) {
              quality = 'Sin señal';
              badgeClass = 'badge badge-violet';
              statusNote = 'Habla cerca del micro';
            } else if (db < -36) {
              quality = 'Señal baja';
              badgeClass = 'badge badge-orange';
              statusNote = 'Acércate un poco más';
            } else if (maxAbs > 0.96 || db > -10) {
              quality = 'Saturación';
              badgeClass = 'badge badge-orange';
              statusNote = 'Demasiado alto, aléjate un poco';
            }

            const dbText = db <= -89 ? '-∞ dB' : `${db.toFixed(0)} dB`;
            updateMicMeterUI({
              pct,
              peak: micMeterPeakVal,
              db,
              quality,
              badgeClass,
              detail: `${dbText} · ${statusNote}`,
              device: devName
            });
            micMeterRaf = requestAnimationFrame(tick);
          };
          micMeterRaf = requestAnimationFrame(tick);
        } catch (e) {
          stopMicMeter();
          updateMicMeterUI({
            quality: 'Error al medir',
            badgeClass: 'badge badge-orange',
            detail: '-- dB · No se pudo leer la señal',
            device: devName
          });
        }
      }

      function setSpeechDiag(label, badgeClass = 'badge badge-violet') {
        const el = document.getElementById('speechDiagBadge');
        if (!el) return;
        el.className = badgeClass;
        el.textContent = label;
      }

      let startupBannerDismissed = false;

      function warmUpSpeechRecognizer() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          setSpeechDiag('Voz: no soportada', 'badge badge-orange');
          return Promise.resolve(false);
        }
        return new Promise(resolve => {
          let settled = false;
          let probe;
          const finish = (ok, label, cls) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (probe) {
              probe.onstart = probe.onaudiostart = probe.onerror = probe.onend = null;
              try { probe.abort(); } catch (e) {}
            }
            if (label) setSpeechDiag(label, cls);
            resolve(ok);
          };
          const timer = setTimeout(() => finish(true, 'Voz: lista para escuchar', 'badge badge-green'), 1600);
          try {
            probe = new SR();
            probe.lang = 'es-ES';
            probe.continuous = false;
            probe.interimResults = false;
            probe.onstart = () => {
              setTimeout(() => finish(true, 'Voz: lista para escuchar', 'badge badge-green'), 150);
            };
            probe.onaudiostart = () => {
              setTimeout(() => finish(true, 'Voz: lista para escuchar', 'badge badge-green'), 120);
            };
            probe.onerror = err => {
              const code = err?.error || 'desconocido';
              if (code === 'no-speech' || code === 'aborted') {
                finish(true, 'Voz: lista para escuchar', 'badge badge-green');
                return;
              }
              finish(false, `Voz: error (${code})`, 'badge badge-orange');
            };
            probe.onend = () => finish(true, 'Voz: lista para escuchar', 'badge badge-green');
            probe.start();
          } catch (e) {
            finish(false, 'Voz: fallo al iniciar', 'badge badge-orange');
          }
        });
      }

      async function refreshMediaPermissionsUI() {
        const camBadge = document.getElementById('permCamBadge');
        const micBadge = document.getElementById('permMicBadge');
        const btn = document.getElementById('grantMediaBtn');
        const banner = document.getElementById('startupPermBanner');
        const isLocalFile = location.protocol === 'file:';
        const formatState = s => {
          if (s === 'granted') return { txt: 'permitida', cls: 'badge badge-green' };
          if (s === 'denied') return { txt: 'bloqueada', cls: 'badge badge-orange' };
          if (s === 'prompt') return { txt: 'pendiente', cls: 'badge badge-violet' };
          return { txt: 'desconocida', cls: 'badge badge-violet' };
        };
        if (!window.isSecureContext && !isLocalFile) {
          if (camBadge) { camBadge.className = 'badge badge-orange'; camBadge.textContent = 'Cámara: requiere HTTPS/localhost'; }
          if (micBadge) { micBadge.className = 'badge badge-orange'; micBadge.textContent = 'Micro: requiere HTTPS/localhost'; }
          if (banner) banner.hidden = true;
          return;
        }
        const liveCam = Boolean(camStream?.getVideoTracks?.().some(t => t.readyState === 'live'));
        const liveMic = Boolean(camStream?.getAudioTracks?.().some(t => t.readyState === 'live'));
        let camState = liveCam ? 'granted' : 'unknown';
        let micState = liveMic ? 'granted' : 'unknown';
        if (navigator.permissions?.query) {
          if (!liveCam) {
            try {
              const cp = await navigator.permissions.query({ name: 'camera' });
              camState = cp.state;
            } catch (e) {}
          }
          if (!liveMic) {
            try {
              const mp = await navigator.permissions.query({ name: 'microphone' });
              micState = mp.state;
            } catch (e) {}
          }
        }
        if (camBadge) {
          const fc = formatState(camState);
          camBadge.className = fc.cls;
          camBadge.textContent = `Cámara: ${fc.txt}`;
        }
        if (micBadge) {
          const fm = formatState(micState);
          micBadge.className = fm.cls;
          micBadge.textContent = `Micro: ${fm.txt}`;
        }
        const allGranted = camState === 'granted' && micState === 'granted';
        if (btn) {
          btn.hidden = allGranted;
        }
        if (banner) {
          banner.hidden = allGranted || startupBannerDismissed;
        }
        if (isLocalFile) {
          setSpeechDiag('Voz: modo archivo local (sin memoria de permisos)', 'badge badge-orange');
        }
      }

      async function authorizeAllMediaByGesture() {
        const okCam = await startCamera({ preload: true });
        await warmUpSpeechRecognizer();
        await refreshMediaPermissionsUI();
        if (okCam) {
          startupBannerDismissed = true;
          const banner = document.getElementById('startupPermBanner');
          if (banner) banner.hidden = true;
          toast('¡Cámara, micrófono y voz listos para la entrevista!');
        } else {
          toast('No se pudieron activar los permisos. Revisa el candado de la barra de direcciones.');
        }
      }

      document.getElementById('grantMediaBtn')?.addEventListener('click', authorizeAllMediaByGesture);
      document.getElementById('startupEnableMediaBtn')?.addEventListener('click', authorizeAllMediaByGesture);
      document.getElementById('startupDismissMediaBtn')?.addEventListener('click', () => {
        startupBannerDismissed = true;
        const banner = document.getElementById('startupPermBanner');
        if (banner) banner.hidden = true;
      });

      let camStartPromise = null;

      async function startCamera({ preload = false } = {}) {
        if (camStream) return true;
        if (camStartPromise) return camStartPromise;
        if (!navigator.mediaDevices?.getUserMedia) {
          toast('Tu navegador no permite usar la cámara aquí');
          refreshMediaPermissionsUI();
          return false;
        }
        camStartPromise = (async () => {
          try {
            let stream;
            try {
              stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true });
            } catch (firstErr) {
              stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            }
            if (!preload && activeTab !== 'entrevista' && !autoRunning) {
              stream.getTracks().forEach(t => t.stop());
              return false;
            }
            camStream = stream;
            camPreview.srcObject = camStream;
            camPreview.style.display = 'block';
            camPlaceholder.style.display = 'none';
            startMicMeter(camStream);
            refreshMediaPermissionsUI();
            if (!preload) {
              toast('¡Cámara lista! 📸');
            }
            return true;
          } catch (err) {
            if (!preload) {
              toast('Sin acceso a cámara o micrófono');
            }
            updateMicMeterUI({
              quality: 'Sin permiso',
              badgeClass: 'badge badge-orange',
              detail: '-- dB · Permite acceso al micrófono',
              device: 'bloqueado'
            });
            refreshMediaPermissionsUI();
            return false;
          } finally {
            camStartPromise = null;
          }
        })();
        return camStartPromise;
      }

      function startRecording() {
        if (!camStream || isRecording() || typeof MediaRecorder === 'undefined') return false;
        const { mimeType, ext } = pickVideoMimeType();
        const chunks = [];
        const category = state.questions[state.currentIdx]?.category || 'clip';
        const started = Date.now();
        let recorder;
        try {
          recorder = mimeType ? new MediaRecorder(camStream, { mimeType }) : new MediaRecorder(camStream);
        } catch (e) {
          toast('Este navegador no soporta grabación de vídeo');
          return false;
        }
        mediaRecorder = recorder;
        recStartedAt = started;

        recStopPromise = new Promise(resolve => {
          recorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
          };
          recorder.onerror = () => {
            clearInterval(recInterval);
            recIndicator.style.display = 'none';
            mediaRecorder = null;
            resolve();
          };
          recorder.onstop = async () => {
            clearInterval(recInterval);
            recIndicator.style.display = 'none';
            const durationSec = Math.max(1, Math.round((Date.now() - started) / 1000));
            mediaRecorder = null;
            if (chunks.length) {
              const type = recorder.mimeType || mimeType || 'video/webm';
              const blob = new Blob(chunks, { type });
              const id = `v${Date.now()}_${Math.random().toString(16).slice(2, 6)}`;
              const url = trackBlobUrl(blob);
              const persisted = await videoDB.put(id, blob);
              state.videos.unshift({
                id,
                name: `Entrevista_${category}_${durationSec}s.${ext}`,
                size: `${(blob.size / (1024 * 1024)).toFixed(2)} MB`,
                status: persisted ? 'Grabado y guardado' : 'Grabado (esta sesión)',
                mimeType: type,
                hasBlob: persisted,
                url
              });
              saveState();
              renderVideos();
              renderProfile();
              renderStageMedia();
              toast('¡Clip guardado en Vídeos! 🎉');
            }
            resolve();
          };
        });

        try {
          recorder.start(1000);
        } catch (e) {
          mediaRecorder = null;
          recStopPromise = null;
          toast('No se pudo iniciar la grabación');
          return false;
        }

        recTimer.textContent = '0:00';
        recIndicator.style.display = 'inline-block';
        clearInterval(recInterval);
        recInterval = setInterval(() => {
          const secs = Math.floor((Date.now() - recStartedAt) / 1000);
          recTimer.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
        }, 1000);
        return true;
      }

      async function stopRecording() {
        const pending = recStopPromise;
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          try { mediaRecorder.stop(); } catch (e) {}
        }
        if (pending) {
          await pending;
          recStopPromise = null;
        }
      }

      async function stopCamera() {
        stopMicMeter();
        if (isRecording()) {
          await stopRecording();
        }
        if (camStream) {
          camStream.getTracks().forEach(t => t.stop());
          camStream = null;
        }
        camPreview.srcObject = null;
        camPreview.style.display = 'none';
        camPlaceholder.style.display = 'block';
        recIndicator.style.display = 'none';
        clearInterval(recInterval);
      }

      // Entrevista guiada por IA para personas mayores

      function waitMs(ms, runId) {
        return new Promise(resolve => {
          if (runId !== autoRunId) return resolve();
          const timer = setTimeout(() => {
            if (cancelAutoStep === cancel) cancelAutoStep = null;
            resolve();
          }, ms);
          const cancel = () => {
            clearTimeout(timer);
            resolve();
          };
          autoEchoTimer = timer;
          cancelAutoStep = cancel;
        });
      }

      function scoreSpanishVoice(v) {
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

      function getSpanishVoices() {
        if (!('speechSynthesis' in window)) return [];
        try {
          return window.speechSynthesis.getVoices()
            .filter(v => String(v?.lang || '').toLowerCase().startsWith('es'))
            .sort((a, b) => scoreSpanishVoice(b) - scoreSpanishVoice(a));
        } catch (e) {
          return [];
        }
      }

      function pickBestSpanishVoice() {
        const voices = getSpanishVoices();
        if (!voices.length) return null;
        const preferred = state.config.browserVoiceURI;
        if (preferred) {
          const exact = voices.find(v => v.voiceURI === preferred);
          if (exact) return exact;
        }
        return voices[0];
      }

      function applyBestSpanishVoice(utterance, { rate = 0.9, pitch = 1.0 } = {}) {
        const chosen = pickBestSpanishVoice();
        if (chosen) {
          utterance.voice = chosen;
          utterance.lang = chosen.lang || 'es-ES';
        } else {
          utterance.lang = 'es-ES';
        }
        utterance.rate = rate;
        utterance.pitch = pitch;
      }

      function populateBrowserVoiceSelect() {
        const sel = document.getElementById('cfgBrowserVoice');
        if (!sel) return;
        const currentVal = state.config.browserVoiceURI || '';
        const voices = getSpanishVoices();
        sel.replaceChildren();
        const autoOpt = document.createElement('option');
        autoOpt.value = '';
        autoOpt.textContent = voices[0]
          ? `Automática (${voices[0].name})`
          : 'Automática (mejor voz natural en español)';
        sel.appendChild(autoOpt);
        voices.forEach(v => {
          const opt = document.createElement('option');
          opt.value = v.voiceURI;
          opt.textContent = `${v.name} (${v.lang})`;
          sel.appendChild(opt);
        });
        sel.value = voices.some(v => v.voiceURI === currentVal) ? currentVal : '';
      }

      if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', populateBrowserVoiceSelect);
      }
      document.getElementById('testBrowserVoiceBtn')?.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) {
          toast('Tu navegador no admite síntesis de voz');
          return;
        }
        const tempURI = document.getElementById('cfgBrowserVoice')?.value || '';
        const prevURI = state.config.browserVoiceURI;
        state.config.browserVoiceURI = tempURI;
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance('Hola, qué alegría escucharte hoy. Cuéntame con calma tu primer recuerdo.');
          applyBestSpanishVoice(u, { rate: 0.9, pitch: 1.0 });
          window.speechSynthesis.speak(u);
        } catch (e) {}
        state.config.browserVoiceURI = prevURI;
      });

      function speakPromise(text, rate = 0.9, runId = autoRunId) {
        return new Promise(resolve => {
          if (!autoRunning || runId !== autoRunId) return resolve();
          pauseAutoRecognizerForTTS();
          if (!('speechSynthesis' in window)) {
            return waitMs(Math.max(1800, text.length * 45), runId).then(resolve);
          }
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(watchdog);
            if (cancelAutoStep === cancel) cancelAutoStep = null;
            resolve();
          };
          const cancel = () => {
            try { window.speechSynthesis.cancel(); } catch (e) {}
            finish();
          };
          const watchdog = setTimeout(finish, Math.max(4500, text.length * 130 + 3500));
          cancelAutoStep = cancel;

          try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            applyBestSpanishVoice(u, { rate, pitch: 1.0 });
            u.onend = finish;
            u.onerror = finish;
            window.speechSynthesis.speak(u);
          } catch (e) {
            finish();
          }
        });
      }

      let autoRecActive = false;
      let autoListenHandler = null;
      let autoBaseResultIndex = 0;
      let autoLatestResultIndex = 0;
      let autoRecRestartTimer = null;

      function clearAutoRecRestart() {
        if (autoRecRestartTimer) {
          clearTimeout(autoRecRestartTimer);
          autoRecRestartTimer = null;
        }
      }

      function showMicFallbackNotice(message) {
        toast(message);
        if (fallbackTextWrap) fallbackTextWrap.hidden = false;
      }

      function detachAndStopAutoRec() {
        clearAutoRecRestart();
        const old = autoRec;
        autoRec = null;
        autoRecActive = false;
        if (old) {
          old.onstart = null;
          old.onaudiostart = null;
          old.onsoundstart = null;
          old.onspeechstart = null;
          old.onspeechend = null;
          old.onnomatch = null;
          old.onresult = null;
          old.onerror = null;
          old.onend = null;
          try { old.abort(); } catch (e) {
            try { old.stop(); } catch (e2) {}
          }
        }
      }

      function pauseAutoRecognizerForTTS() {
        detachAndStopAutoRec();
        setSpeechDiag('Voz: hablando entrevistadora', 'badge badge-violet');
      }

      function ensureAutoRecognizer() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          setSpeechDiag('Voz: no soportada', 'badge badge-orange');
          showMicFallbackNotice('Este navegador no admite reconocimiento de voz; usa el cuadro de texto');
          return false;
        }
        if (autoRec && autoRecActive) return true;

        detachAndStopAutoRec();
        const rec = new SR();
        rec.lang = 'es-ES';
        rec.continuous = true;
        rec.interimResults = true;
        autoRec = rec;
        autoRecActive = true;
        autoBaseResultIndex = 0;
        autoLatestResultIndex = 0;
        setSpeechDiag('Voz: iniciando...', 'badge badge-violet');

        rec.onstart = () => {
          if (rec !== autoRec) return;
          setSpeechDiag('Voz: escuchando', 'badge badge-green');
        };
        rec.onaudiostart = () => {
          if (rec !== autoRec) return;
          setSpeechDiag('Voz: audio abierto', 'badge badge-green');
        };
        rec.onsoundstart = () => {
          if (rec !== autoRec) return;
          setSpeechDiag('Voz: sonido detectado', 'badge badge-green');
        };
        rec.onspeechstart = () => {
          if (rec !== autoRec) return;
          setSpeechDiag('Voz: hablando detectado', 'badge badge-green');
        };
        rec.onspeechend = () => {
          if (rec !== autoRec) return;
          if (autoRecActive) setSpeechDiag('Voz: procesando frase...', 'badge badge-violet');
        };
        rec.onnomatch = () => {
          if (rec !== autoRec) return;
          setSpeechDiag('Voz: sin coincidencia', 'badge badge-orange');
        };

        rec.onresult = e => {
          if (rec !== autoRec) return;
          autoLatestResultIndex = e.results.length;
          setSpeechDiag('Voz: transcribiendo ✓', 'badge badge-green');
          if (!autoListenHandler) return;
          let transcript = '';
          for (let i = autoBaseResultIndex; i < e.results.length; i++) {
            transcript += `${e.results[i][0].transcript} `;
          }
          autoListenHandler.onResult(transcript.trim());
        };

        rec.onerror = err => {
          if (rec !== autoRec) return;
          const code = err?.error || 'desconocido';
          if (code === 'no-speech') {
            setSpeechDiag('Voz: esperando habla', 'badge badge-violet');
            return;
          }
          setSpeechDiag(`Voz: error (${code})`, 'badge badge-orange');
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            detachAndStopAutoRec();
            showMicFallbackNotice('Permite el acceso al micrófono en el navegador para usar la entrevista por voz');
            if (autoListenHandler) autoListenHandler.onFatal();
            return;
          }
          if (code === 'audio-capture') {
            detachAndStopAutoRec();
            showMicFallbackNotice('No se detecta micrófono o está ocupado por otra aplicación');
            if (autoListenHandler) autoListenHandler.onFatal();
            return;
          }
          if (code === 'network') {
            detachAndStopAutoRec();
            showMicFallbackNotice('Sin conexión con el servicio de voz del navegador; puedes escribir tu respuesta');
            if (autoListenHandler) autoListenHandler.onFatal();
            return;
          }
          // Otros errores transitorios (ej. aborted): dejar que onend gestione un único reinicio
        };

        rec.onend = () => {
          if (rec !== autoRec) return;
          autoRecActive = false;
          if (autoRunning && autoListenHandler) {
            setSpeechDiag('Voz: reiniciando...', 'badge badge-violet');
            autoListenHandler.onEnd();
          } else {
            setSpeechDiag('Voz: en espera', 'badge badge-violet');
          }
        };

        try {
          rec.start();
          return true;
        } catch (e) {
          detachAndStopAutoRec();
          setSpeechDiag('Voz: fallo al iniciar', 'badge badge-orange');
          showMicFallbackNotice('No se pudo activar el micrófono; revisa los permisos o escribe tu respuesta');
          return false;
        }
      }

      function listenForAnswer(runId, opts = {}) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          return Promise.resolve({ text: '', unsupported: true });
        }
        const requireConfirm = Boolean(opts.requireConfirm);
        const INITIAL_WAIT_MS = opts.initialWaitMs ?? (requireConfirm ? 600000 : 18000);
        const SILENCE_AFTER_SPEECH_MS = opts.silenceAfterSpeechMs ?? 4200;
        const updateTextarea = opts.updateTextarea !== false;

        // Aviso temprano si la pista de audio de la cámara está silenciada o desconectada
        const audioTrack = camStream?.getAudioTracks?.()[0];
        if (audioTrack && (!audioTrack.enabled || audioTrack.muted || audioTrack.readyState === 'ended')) {
          toast('El micrófono del dispositivo parece estar silenciado o desconectado');
        }

        return new Promise(resolve => {
          let priorCollected = '';
          let sessionCollected = '';
          let finished = false;

          const getFullText = () => `${priorCollected} ${sessionCollected}`.replace(/\s+/g, ' ').trim();

          const onConfirmClick = () => {
            finish({ text: getFullText() });
          };

          const finish = result => {
            if (finished) return;
            finished = true;
            clearTimeout(autoSilenceTimer);
            clearAutoRecRestart();
            autoListenHandler = null;
            if (requireConfirm && finishAnswerBtn) {
              finishAnswerBtn.removeEventListener('click', onConfirmClick);
              finishAnswerBtn.hidden = true;
            }
            if (cancelAutoStep === cancel) cancelAutoStep = null;
            resolve(result);
          };

          const cancel = () => finish({ text: getFullText(), cancelled: true });
          cancelAutoStep = cancel;

          if (requireConfirm && finishAnswerBtn) {
            finishAnswerBtn.addEventListener('click', onConfirmClick);
            finishAnswerBtn.hidden = false;
          }

          autoBaseResultIndex = autoLatestResultIndex;
          autoListenHandler = {
            onResult(clean) {
              if (finished || runId !== autoRunId) return;
              if (clean) {
                sessionCollected = clean;
                if (updateTextarea) {
                  setLiveTranscript(getFullText());
                }
                if (!requireConfirm) {
                  clearTimeout(autoSilenceTimer);
                  autoSilenceTimer = setTimeout(() => finish({ text: getFullText() }), SILENCE_AFTER_SPEECH_MS);
                }
              }
            },
            onFatal() {
              finish({ text: '', fatal: true });
            },
            onEnd() {
              if (finished || runId !== autoRunId) return;
              if (requireConfirm) {
                // Conservar lo ya dicho si el navegador corta por pausa larga y evitar reinicios duplicados
                priorCollected = getFullText();
                sessionCollected = '';
                clearAutoRecRestart();
                autoRecRestartTimer = setTimeout(() => {
                  autoRecRestartTimer = null;
                  if (!finished && runId === autoRunId) {
                    autoBaseResultIndex = 0;
                    ensureAutoRecognizer();
                  }
                }, 300);
                return;
              }
              finish({ text: getFullText() });
            }
          };

          clearTimeout(autoSilenceTimer);
          autoSilenceTimer = setTimeout(() => finish({ text: getFullText() }), INITIAL_WAIT_MS);

          if (!ensureAutoRecognizer()) {
            finish({ text: '', fatal: true });
          }
        });
      }

      function parseVoiceConsent(rawText) {
        const t = normalizeText(rawText);
        if (!t) return 'unclear';
        if (/\bno hay problema\b/.test(t)) return 'yes';
        if (/\b(no|nop|ahora no|mejor no|otro momento|otro dia|cancelar|salir|parar|espera|todavia no|aun no|prefiero no)\b/.test(t)) {
          return 'no';
        }
        if (/\b(si|vale|claro|por supuesto|de acuerdo|acepto|adelante|empezar|empecemos|vamos|bueno|ok|okey|perfecto|venga|cuando quieras|autorizo|consiento|quiero|me apetece)\b/.test(t)) {
          return 'yes';
        }
        return 'unclear';
      }

      async function askInterviewConsentByVoice(runId) {
        const introText = `Hola, ${state.name}. Vamos a recorrer tu historia por etapas, desde tus orígenes hasta hoy, para guardar tus recuerdos y fechas importantes en vídeo. Tómate todo el tiempo que necesites al hablar: cuando termines de contar cada recuerdo, pulsa el botón grande que dice He terminado de contar. ¿Estás de acuerdo y te apetece empezar ahora? Di sí para comenzar, o no si prefieres dejarlo para otro momento.`;
        const quickBar = document.getElementById('consentQuickBar');
        const yesBtn = document.getElementById('consentYesBtn');
        const noBtn = document.getElementById('consentNoBtn');

        for (let attempt = 0; attempt < 2; attempt++) {
          if (quickBar) quickBar.hidden = true;
          autoStatusText.textContent = attempt === 0
            ? 'Explicando en qué consiste la entrevista y pidiendo consentimiento...'
            : 'Esperando confirmación: di "sí" para empezar o "no" para dejarlo...';
          await speakPromise(
            attempt === 0
              ? introText
              : 'Perdona, no te he escuchado bien. Si quieres empezar la entrevista ahora, di sí. Si prefieres otro momento, di no.',
            0.9,
            runId
          );
          if (!autoRunning || runId !== autoRunId) return 'cancelled';

          await waitMs(400, runId);
          if (!autoRunning || runId !== autoRunId) return 'cancelled';

          autoStatusText.textContent = 'Escuchando tu respuesta... (di "sí" o pulsa el botón para empezar)';
          let manualDecision = null;
          let onYes = null;
          let onNo = null;
          const cleanupQuick = () => {
            if (yesBtn && onYes) yesBtn.removeEventListener('click', onYes);
            if (noBtn && onNo) noBtn.removeEventListener('click', onNo);
            if (quickBar) quickBar.hidden = true;
          };
          if (quickBar && yesBtn && noBtn) {
            onYes = () => {
              manualDecision = 'yes';
              if (cancelAutoStep) cancelAutoStep();
            };
            onNo = () => {
              manualDecision = 'no';
              if (cancelAutoStep) cancelAutoStep();
            };
            yesBtn.addEventListener('click', onYes);
            noBtn.addEventListener('click', onNo);
            quickBar.hidden = false;
          }

          const result = await listenForAnswer(runId, {
            initialWaitMs: 16000,
            silenceAfterSpeechMs: 2500,
            updateTextarea: true
          });
          cleanupQuick();

          if (!autoRunning || runId !== autoRunId) return 'cancelled';
          if (manualDecision) return manualDecision;
          if (result.cancelled) return 'cancelled';
          if (result.fatal) return 'fatal';

          const decision = parseVoiceConsent(result.text);
          if (decision === 'yes' || decision === 'no') {
            return decision;
          }
        }
        return 'no';
      }

      function evaluateVideoFrameQuality(videoEl) {
        if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return null;
        const cw = 96, ch = 72;
        const off = document.createElement('canvas');
        off.width = cw;
        off.height = ch;
        const ctx = off.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(videoEl, 0, 0, cw, ch);
        const { data } = ctx.getImageData(0, 0, cw, ch);

        const gray = new Float32Array(cw * ch);
        let lumSum = 0, lumCount = 0;
        for (let y = 0; y < ch; y++) {
          for (let x = 0; x < cw; x++) {
            const idx = (y * cw + x) * 4;
            const l = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            gray[y * cw + x] = l;
            if (x >= cw * 0.25 && x <= cw * 0.75 && y >= ch * 0.18 && y <= ch * 0.82) {
              lumSum += l;
              lumCount++;
            }
          }
        }
        const avgLum = lumSum / Math.max(1, lumCount);

        let lapSum = 0, lapSq = 0, lapN = 0;
        for (let y = 1; y < ch - 1; y++) {
          for (let x = 1; x < cw - 1; x++) {
            const c = gray[y * cw + x];
            const lap = gray[(y - 1) * cw + x] + gray[(y + 1) * cw + x] + gray[y * cw + (x - 1)] + gray[y * cw + (x + 1)] - 4 * c;
            lapSum += lap;
            lapSq += lap * lap;
            lapN++;
          }
        }
        const lapMean = lapSum / Math.max(1, lapN);
        const sharpness = (lapSq / Math.max(1, lapN)) - lapMean * lapMean;

        if (avgLum < 58) return { ok: false, tip: 'Hay poca luz en la cara. Si puedes, acércate a una lámpara o ventana.' };
        if (avgLum > 222) return { ok: false, tip: 'Hay demasiada luz directa detrás o delante. Gira un poquito para evitar el contraluz.' };
        if (sharpness < 26) return { ok: false, tip: 'La imagen se ve un poco borrosa. Quédate quietecita un segundo para enfocar.' };
        return { ok: true, tip: 'Luz y enfoque perfectos.' };
      }

      async function runAutoInterview() {
        if (autoRunning) return;
        autoRunning = true;
        const runId = ++autoRunId;
        autoStartBtn.hidden = true;
        autoStopBtn.hidden = false;
        setLiveTranscript('');

        // Inicio inteligente si la última pregunta ya está respondida
        const lastIdx = state.questions.length - 1;
        const lastQ = state.questions[lastIdx];
        if (state.currentIdx >= lastIdx && lastQ && state.answers.some(a => a.question === lastQ.text)) {
          const firstUnanswered = state.questions.findIndex(q => !state.answers.some(a => a.question === q.text));
          state.currentIdx = firstUnanswered >= 0 ? firstUnanswered : 0;
          saveState();
        }
        renderInterview();

        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          if (fallbackTextWrap) fallbackTextWrap.hidden = false;
          autoStatusText.textContent = 'Tu navegador no admite micrófono automático. Puedes escribir abajo y la IA te seguirá guiando.';
          await speakPromise(`Hola, ${state.name}. En este navegador no puedo escuchar tu voz automáticamente, así que puedes escribir tu recuerdo en el recuadro de abajo y pulsar guardar.`, 0.9, runId);
          if (runId === autoRunId) stopAutoInterview(true);
          return;
        }
        if (fallbackTextWrap) fallbackTextWrap.hidden = true;

        // Primero explica la entrevista y pide consentimiento antes de encender la cámara o grabar
        const consent = await askInterviewConsentByVoice(runId);
        if (!autoRunning || runId !== autoRunId || consent === 'cancelled') return;
        if (consent === 'fatal') {
          autoStatusText.textContent = 'Sin permiso de micrófono. Actívalo y vuelve a intentarlo.';
          stopAutoInterview(false);
          return;
        }
        if (consent !== 'yes') {
          autoStatusText.textContent = 'Entrevista cancelada. Cuando te apetezca, pulsa "Empezar entrevista".';
          await speakPromise('No pasa nada, lo dejamos para otro momento. Estaremos aquí siempre que quieras.', 0.92, runId);
          if (runId === autoRunId) stopAutoInterview(true);
          return;
        }

        // Solo tras el consentimiento se enciende la cámara y comienza la grabación
        autoStatusText.textContent = 'Gracias por tu consentimiento. Encendiendo cámara y empezando a grabar...';
        await speakPromise('¡Estupendo, muchas gracias! Encendemos la cámara y empezamos con la primera pregunta.', 0.92, runId);
        if (!autoRunning || runId !== autoRunId) return;

        if (!camStream && navigator.mediaDevices?.getUserMedia) {
          await startCamera();
          if (!autoRunning || runId !== autoRunId) return;
          await waitMs(450, runId);
          if (!autoRunning || runId !== autoRunId) return;
          const quality = evaluateVideoFrameQuality(camPreview);
          if (quality && !quality.ok) {
            autoStatusText.textContent = `Coach de cámara: ${quality.tip}`;
            await speakPromise(quality.tip, 0.92, runId);
            await waitMs(1200, runId);
            if (!autoRunning || runId !== autoRunId) return;
          }
        }
        if (camStream && !isRecording()) {
          startRecording();
        }

        const sessionSize = state.config.sessionSize || 5;
        const session = {
          id: `s${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
          number: (state.sessions || []).length + 1,
          startedAt: new Date().toISOString(),
          completedAt: null,
          topicFocus: selectedPendingFocus === 'auto' ? 'Adaptativa' : selectedPendingFocus,
          askedCount: 0,
          answeredCount: 0
        };
        if (!Array.isArray(state.sessions)) state.sessions = [];
        state.sessions.push(session);
        saveState();

        const sessionAsked = new Set();
        if ((state.answers.length > 0 || selectedPendingFocus !== 'auto') && adaptiveInterviewEngine) {
          autoStatusText.textContent = selectedPendingFocus === 'auto'
            ? `Preparando sesión ${session.number} inteligente según sus recuerdos...`
            : `Preparando pregunta sobre "${selectedPendingFocus}"...`;
          const lastAns = state.answers[0] || null;
          const openingQ = await adaptiveInterviewEngine.generateNextQuestion({
            sessionNumber: session.number,
            stepInSession: 1,
            sessionSize,
            lastQuestion: lastAns ? lastAns.question : '',
            lastAnswer: lastAns ? lastAns.answer : '',
            focusTopic: selectedPendingFocus,
            askedSet: sessionAsked
          });
          if (!autoRunning || runId !== autoRunId) {
            if (runId === autoRunId) stopAutoInterview(false);
            return;
          }
          state.questions.push(openingQ);
          state.currentIdx = state.questions.length - 1;
          saveState();
        }

        let completed = false;
        for (let step = 0; step < sessionSize && autoRunning && runId === autoRunId; step++) {
          renderInterview();
          setLiveTranscript('');
          if (sessionStatusBadge) {
            sessionStatusBadge.textContent = `Sesión ${session.number} · ${step + 1}/${sessionSize}`;
          }
          const q = state.questions[state.currentIdx];
          autoStatusText.textContent = `Sesión ${session.number} (${step + 1}/${sessionSize}): leyendo en voz alta...`;
          await speakPromise(q.text, 0.9, runId);
          if (!autoRunning || runId !== autoRunId) break;

          // Pausa anti-eco para no grabar el final del altavoz
          await waitMs(400, runId);
          if (!autoRunning || runId !== autoRunId) break;

          autoStatusText.textContent = 'Escuchando con calma... Pulsa "He terminado de contar" cuando acabes.';
          const result = await listenForAnswer(runId, {
            requireConfirm: true,
            initialWaitMs: 600000
          });
          if (!autoRunning || runId !== autoRunId || result.cancelled) break;
          if (result.fatal) {
            autoStatusText.textContent = 'Sin permiso de micrófono. Actívalo y vuelve a intentarlo.';
            break;
          }

          session.askedCount++;
          sessionAsked.add(q.text);

          if (result.text) {
            const savedAns = saveAnswerForQuestion(q, result.text, session.id);
            session.answeredCount++;
            // Si el usuario había elegido un período concreto, tras cubrirlo la IA retoma el control autónomo
            if (selectedPendingFocus !== 'auto' && q.category === selectedPendingFocus) {
              selectedPendingFocus = 'auto';
            }
            saveState();
            renderAnswers();
            renderProfile();
            renderPendingTopicsSelect();
            // Sincronización no bloqueante con la Línea de Vida
            timelineController?.syncAnswer(savedAns);

            if (step < sessionSize - 1) {
              const thanks = THANKS_PHRASES[step % THANKS_PHRASES.length];
              autoStatusText.textContent = 'Guardado. Pensando la siguiente pregunta según su historia...';
              const [, nextQ] = await Promise.all([
                speakPromise(thanks, 0.94, runId),
                adaptiveInterviewEngine.generateNextQuestion({
                  sessionNumber: session.number,
                  stepInSession: step + 2,
                  sessionSize,
                  lastQuestion: q.text,
                  lastAnswer: result.text,
                  focusTopic: selectedPendingFocus,
                  askedSet: sessionAsked
                })
              ]);
              if (!autoRunning || runId !== autoRunId) break;
              state.questions.push(nextQ);
              state.currentIdx = state.questions.length - 1;
              saveState();
            } else {
              completed = true;
            }
          } else if (step < sessionSize - 1) {
            autoStatusText.textContent = 'Probando con otro tema bonito...';
            const [, nextQ] = await Promise.all([
              speakPromise('No pasa nada, probamos con otro tema bonito.', 0.92, runId),
              adaptiveInterviewEngine.generateNextQuestion({
                sessionNumber: session.number,
                stepInSession: step + 2,
                sessionSize,
                lastQuestion: q.text,
                lastAnswer: '',
                focusTopic: selectedPendingFocus,
                askedSet: sessionAsked
              })
            ]);
            if (!autoRunning || runId !== autoRunId) break;
            state.questions.push(nextQ);
            state.currentIdx = state.questions.length - 1;
            saveState();
          } else {
            completed = true;
          }
        }

        if (completed && autoRunning && runId === autoRunId) {
          session.completedAt = new Date().toISOString();
          saveState();
          renderProfile();
          renderAnswers();
          renderPendingTopicsSelect();
          autoStatusText.textContent = `¡Sesión ${session.number} completada! ${session.answeredCount} recuerdos guardados.`;
          await speakPromise(`Muchas gracias, ${state.name}, por compartir estos recuerdos en la sesión ${session.number}. Ha sido precioso escucharte.`, 0.92, runId);
        }

        if (runId === autoRunId) {
          stopAutoInterview(completed);
        }
      }

      function stopAutoInterview(completed = false) {
        autoRunId++;
        autoRunning = false;
        clearTimeout(autoSilenceTimer);
        clearTimeout(autoEchoTimer);
        if (cancelAutoStep) {
          const fn = cancelAutoStep;
          cancelAutoStep = null;
          fn();
        }
        autoListenHandler = null;
        detachAndStopAutoRec();
        if (finishAnswerBtn) finishAnswerBtn.hidden = true;
        setSpeechDiag('Voz: en espera', 'badge badge-violet');
        if ('speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        if (isRecording()) {
          stopRecording();
        }
        autoStartBtn.hidden = false;
        autoStopBtn.hidden = true;
        renderInterview();
        if (!completed && !autoStatusText.textContent.startsWith('Sin permiso') && !autoStatusText.textContent.startsWith('Tu navegador no admite')) {
          autoStatusText.textContent = 'Entrevista en pausa. Pulsa "Empezar entrevista" para seguir.';
        }
      }

      autoStartBtn.addEventListener('click', () => runAutoInterview());
      autoStopBtn.addEventListener('click', () => stopAutoInterview(false));

      // Configuración y prueba de Gemini
      function showGeminiStatus(msg, kind = '') {
        geminiTestStatus.hidden = false;
        geminiTestStatus.textContent = msg;
        geminiTestStatus.className = `status-note${kind ? ` ${kind}` : ''}`;
      }

      const mediaTestStatus = document.getElementById('mediaTestStatus');
      const testMediaBtn = document.getElementById('testMediaBtn');

      function showMediaStatus(msg, kind = '') {
        mediaTestStatus.hidden = false;
        mediaTestStatus.textContent = msg;
        mediaTestStatus.className = `status-note${kind ? ` ${kind}` : ''}`;
      }

      document.getElementById('saveConfigBtn').addEventListener('click', () => {
        state.config = {
          llmProvider: document.getElementById('cfgLlmProvider').value,
          geminiKey: document.getElementById('cfgGeminiKey').value.trim(),
          geminiModel: normalizeModel(document.getElementById('cfgGeminiModel').value),
          voiceProvider: document.getElementById('cfgVoiceProvider').value,
          browserVoiceURI: document.getElementById('cfgBrowserVoice')?.value || '',
          voiceRef: document.getElementById('cfgVoiceRef').value.trim(),
          elevenKey: document.getElementById('cfgElevenKey').value.trim(),
          videoProvider: document.getElementById('cfgVideoProvider').value,
          videoRef: document.getElementById('cfgVideoRef').value.trim(),
          didKey: document.getElementById('cfgDidKey').value.trim(),
          proxyUrl: document.getElementById('cfgProxyUrl').value.trim().replace(/\/+$/, ''),
          sessionSize: state.config.sessionSize || 5
        };
        saveState();
        renderProfile();
        renderInterview(false);
        toast('¡Configuración guardada! ⚙️');
      });

      document.getElementById('clearKeysBtn').addEventListener('click', () => {
        state.config.geminiKey = '';
        state.config.voiceRef = '';
        state.config.elevenKey = '';
        state.config.videoRef = '';
        state.config.didKey = '';
        state.config.llmProvider = 'local';
        saveState();
        renderConfig();
        renderProfile();
        renderInterview(false);
        geminiTestStatus.hidden = true;
        mediaTestStatus.hidden = true;
        toast('Claves borradas de la sesión');
      });

      function toBase64Utf8(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
      }

      async function fetchWithTimeout(url, options = {}, timeoutMs = 15000, externalSignal = null) {
        const controller = new AbortController();
        const onExternalAbort = () => controller.abort();
        if (externalSignal) {
          if (externalSignal.aborted) {
            controller.abort();
          } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
          }
        }
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          return await fetch(url, { ...options, signal: controller.signal });
        } finally {
          clearTimeout(timer);
          if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
        }
      }

      testMediaBtn.addEventListener('click', async () => {
        const elevenKey = document.getElementById('cfgElevenKey').value.trim();
        const voiceRef = document.getElementById('cfgVoiceRef').value.trim();
        const didKey = document.getElementById('cfgDidKey').value.trim();
        const videoRef = document.getElementById('cfgVideoRef').value.trim();
        const proxyUrl = document.getElementById('cfgProxyUrl').value.trim().replace(/\/+$/, '');

        if (!elevenKey && !didKey && !proxyUrl) {
          showMediaStatus('Añade al menos una clave de ElevenLabs, D-ID o una URL de proxy.', 'err');
          return;
        }
        testMediaBtn.disabled = true;
        showMediaStatus('Comprobando configuración de voz y vídeo...');
        const notes = [];
        try {
          if (elevenKey) {
            if (!voiceRef) {
              notes.push('ElevenLabs: falta Voice ID.');
            } else {
              const res = await fetchWithTimeout(proxyUrl ? `${proxyUrl}/elevenlabs/voices` : 'https://api.elevenlabs.io/v1/user', {
                method: 'GET',
                headers: proxyUrl ? {} : { 'xi-api-key': elevenKey },
                referrerPolicy: 'no-referrer'
              }, 12000);
              notes.push(res.ok ? 'ElevenLabs: ✅ conectado.' : `ElevenLabs: ⚠️ HTTP ${res.status}.`);
            }
          }
          if (didKey) {
            if (!videoRef) {
              notes.push('D-ID: falta URL de imagen fuente.');
            } else {
              const auth = toBase64Utf8(`${didKey}:`);
              const res = await fetchWithTimeout(proxyUrl ? `${proxyUrl}/did/credits` : 'https://api.d-id.com/credits', {
                method: 'GET',
                headers: proxyUrl ? {} : { Authorization: `Basic ${auth}` },
                referrerPolicy: 'no-referrer'
              }, 12000);
              notes.push(res.ok ? 'D-ID: ✅ conectado.' : `D-ID: ⚠️ HTTP ${res.status}.`);
            }
          }
          if (!notes.length && proxyUrl) {
            notes.push('Proxy propio guardado. Las llamadas usarán tu servidor.');
          }
          const hasErr = notes.some(n => n.includes('⚠️') || n.includes('falta'));
          showMediaStatus(notes.join(' | '), hasErr ? 'err' : 'ok');
        } catch (err) {
          showMediaStatus(
            err?.name === 'AbortError'
              ? 'Tiempo de espera agotado al comprobar voz y vídeo.'
              : 'El navegador bloqueó la comprobación (posible CORS). Configura un servidor proxy propio para producción.',
            'err'
          );
        } finally {
          testMediaBtn.disabled = false;
        }
      });

      function mapGeminiError(status, err) {
        if (err?.name === 'AbortError') return 'Tiempo de espera agotado al conectar con Gemini.';
        if (status === 400 || status === 401 || status === 403) return 'Clave de Gemini no válida o sin permiso.';
        if (status === 429) return 'Límite temporal de Gemini alcanzado. Espera un momento e inténtalo de nuevo.';
        if (status) return `Error de conexión con Gemini (${status}).`;
        return 'No se pudo conectar con Gemini. Revisa tu conexión.';
      }

      async function requestGemini({ contents, systemInstructionText, model, apiKey, timeoutMs = 20000, signal = null, responseMimeType = null }) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const body = { contents };
        if (systemInstructionText) {
          body.systemInstruction = { parts: [{ text: systemInstructionText }] };
        }
        if (responseMimeType) {
          body.generationConfig = { responseMimeType, temperature: 0.6 };
        }
        try {
          const res = await fetchWithTimeout(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            referrerPolicy: 'no-referrer',
            body: JSON.stringify(body)
          }, timeoutMs, signal);
          if (!res.ok) {
            throw Object.assign(new Error(mapGeminiError(res.status)), { status: res.status });
          }
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) {
            const blocked = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason;
            throw new Error(blocked ? 'Gemini no pudo responder a esa consulta por filtros de seguridad.' : 'Gemini devolvió una respuesta vacía.');
          }
          return text.trim();
        } catch (err) {
          if (err?.status) throw err;
          throw new Error(mapGeminiError(0, err));
        }
      }

      function parseStrictJsonFromText(raw) {
        if (typeof raw !== 'string') return null;
        let cleaned = raw.trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
        }
        try {
          return JSON.parse(cleaned);
        } catch (e) {}
        const firstObj = cleaned.indexOf('{');
        const lastObj = cleaned.lastIndexOf('}');
        const firstArr = cleaned.indexOf('[');
        const lastArr = cleaned.lastIndexOf(']');
        const candidates = [];
        if (firstObj >= 0 && lastObj > firstObj) candidates.push(cleaned.slice(firstObj, lastObj + 1));
        if (firstArr >= 0 && lastArr > firstArr) candidates.push(cleaned.slice(firstArr, lastArr + 1));
        for (const c of candidates) {
          try { return JSON.parse(c); } catch (e) {}
        }
        return null;
      }

      testGeminiBtn.addEventListener('click', async () => {
        const key = document.getElementById('cfgGeminiKey').value.trim();
        const model = normalizeModel(document.getElementById('cfgGeminiModel').value);
        if (!key) {
          showGeminiStatus('Pega primero tu clave de API de Gemini.', 'err');
          return;
        }
        testGeminiBtn.disabled = true;
        showGeminiStatus('Probando conexión con Gemini...');
        try {
          await requestGemini({
            contents: [{ role: 'user', parts: [{ text: 'Responde solo OK' }] }],
            model,
            apiKey: key
          });
          showGeminiStatus(`✅ Conexión correcta con ${model}.`, 'ok');
        } catch (err) {
          showGeminiStatus(`❌ ${err.message}`, 'err');
        } finally {
          testGeminiBtn.disabled = false;
        }
      });

      // Motor de conversación (Local normalizado o Gemini multi-turno)
      function addMsg(text, who) {
        const div = document.createElement('div');
        div.className = `msg ${who}`;
        div.textContent = text;
        chatMessages.appendChild(div);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }

      function stemEs(word) {
        if (word.length <= 4) return word;
        return word
          .replace(/(aciones|iciones|amiento|imiento|idades|adores|adoras)$/, '')
          .replace(/(acion|icion|mente|iendo|ando|aban|aron|ieron|ista|ismo|oso|osa|ito|ita|itos|itas)$/, '')
          .replace(/(es|s)$/, '') || word;
      }

      function boundedEditDist(a, b, maxDist) {
        if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
        if (a === b) return 0;
        const m = a.length, n = b.length;
        let prev = new Array(n + 1);
        let curr = new Array(n + 1);
        for (let j = 0; j <= n; j++) prev[j] = j;
        for (let i = 1; i <= m; i++) {
          curr[0] = i;
          let rowMin = curr[0];
          for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
            if (curr[j] < rowMin) rowMin = curr[j];
          }
          if (rowMin > maxDist) return maxDist + 1;
          [prev, curr] = [curr, prev];
        }
        return prev[n];
      }

      function tokenizeForSearch(str) {
        return normalizeText(str)
          .split(/[^a-z0-9]+/)
          .filter(t => t.length >= 3 && !STOP_WORDS.has(t))
          .map(stemEs);
      }

      function buildLocalReply(question) {
        const normQ = normalizeText(question);
        if (/\b(hola|buenas|buenos dias|buenas tardes|buenas noches|que tal)\b/.test(normQ)) {
          return state.answers.length
            ? `¡Hola! Qué alegría verte. Pregúntame por mis recuerdos de familia, cocina, infancia o cualquier historia que hayamos guardado.`
            : `¡Hola! Todavía no hay recuerdos guardados en "Entrevista". Añade alguno y charlamos.`;
        }
        if (!state.answers.length) {
          return 'Todavía no hay recuerdos guardados en "Entrevista". ¡Cuéntame algo allí y empezamos!';
        }

        const qTokens = tokenizeForSearch(question);
        const docs = state.answers.map(a => {
          const docTokens = tokenizeForSearch(`${a.category} ${a.question} ${a.answer}`);
          return { answerObj: a, tokens: docTokens, unique: new Set(docTokens) };
        });

        // IDF local sobre el baúl de recuerdos
        const N = docs.length;
        const df = new Map();
        docs.forEach(d => d.unique.forEach(tok => df.set(tok, (df.get(tok) || 0) + 1)));

        let best = null;
        let bestScore = 0;

        docs.forEach(doc => {
          let score = 0;
          const a = doc.answerObj;
          qTokens.forEach(qt => {
            const idf = Math.log(1 + (N + 1) / ((df.get(qt) || 0) + 1));
            if (doc.unique.has(qt)) {
              score += 2.6 * idf;
            } else {
              const maxDist = qt.length >= 7 ? 2 : (qt.length >= 4 ? 1 : 0);
              if (maxDist > 0) {
                for (const dt of doc.unique) {
                  if (boundedEditDist(qt, dt, maxDist) <= maxDist) {
                    score += 1.6 * idf;
                    break;
                  }
                }
              }
            }
          });

          const catHints = CATEGORY_KEYWORDS[a.category] || [];
          catHints.forEach(kw => {
            if (normQ.includes(kw)) score += 2.4;
          });

          if (score > bestScore) {
            bestScore = score;
            best = a;
          }
        });

        return (best && bestScore >= 1.2)
          ? best.answer
          : 'Eso aún no lo hemos guardado en la entrevista. Añádelo y te lo contaré con alegría.';
      }

      async function callGemini(question) {
        const memory = state.answers
          .map(a => `[${a.category}] P: ${a.question}\nR: ${a.answer}`)
          .join('\n\n') || 'Sin datos aún.';
        const systemPrompt = `Eres la voz conversacional de ${state.name}. Habla en español, con cariño, calidez y naturalidad en primera persona. REGLA ESTRICTA: responde únicamente usando la información de la entrevista guardada abajo. No inventes hechos, fechas ni anécdotas. Si no está en la memoria, dilo con cariño e invita a añadirlo en la entrevista.\n\nMEMORIA:\n${memory}`;

        const recent = chatHistory.slice(-12);
        while (recent.length && recent[0].role !== 'user') {
          recent.shift();
        }
        const contents = [
          ...recent.map(turn => ({ role: turn.role, parts: [{ text: turn.text }] })),
          { role: 'user', parts: [{ text: question }] }
        ];

        return requestGemini({
          contents,
          systemInstructionText: systemPrompt,
          model: state.config.geminiModel,
          apiKey: state.config.geminiKey
        });
      }

      function setSpeakingUI(isSpeaking, label) {
        speaking = isSpeaking;
        portraitFrame.classList.toggle('speaking', isSpeaking);
        speakingStatus.textContent = label || (isSpeaking ? 'Hablando con alegría... ✨' : 'Escuchando con cariño...');
        if (isVideoStageVisible()) {
          if (isSpeaking) {
            stageVideo.play().catch(() => {});
          } else {
            pauseStageVideo();
          }
        }
      }

      let activeAudioEl = null;
      let activeAudioUrl = null;
      let activeDidUrl = null;
      let speechToken = 0;
      let speechAbortCtrl = null;
      let lipAudioCtx = null;
      let lipSourceNode = null;
      let lipAnalyser = null;
      let lipTimeData = null;
      let lipBoundaryPulse = 0;

      function getLiveLipEnergy() {
        if (lipAnalyser && lipTimeData && activeAudioEl && !activeAudioEl.paused) {
          lipAnalyser.getByteTimeDomainData(lipTimeData);
          let sum = 0;
          for (let i = 0; i < lipTimeData.length; i++) {
            const v = (lipTimeData[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / lipTimeData.length);
          return Math.min(1, rms * 4.2);
        }
        if (lipBoundaryPulse > 0.01) {
          lipBoundaryPulse *= 0.86;
          return Math.min(1, 0.25 + lipBoundaryPulse * 0.75);
        }
        return speaking ? (reducedMotionQuery.matches ? 0.45 : 0.22 + Math.abs(Math.sin(avatarFrame * 2.4)) * 0.48) : 0;
      }

      function attachAudioLipSync(audioEl) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          if (!lipAudioCtx) lipAudioCtx = new AudioCtx();
          if (lipAudioCtx.state === 'suspended') lipAudioCtx.resume().catch(() => {});
          lipSourceNode = lipAudioCtx.createMediaElementSource(audioEl);
          lipAnalyser = lipAudioCtx.createAnalyser();
          lipAnalyser.fftSize = 256;
          lipAnalyser.smoothingTimeConstant = 0.6;
          lipTimeData = new Uint8Array(lipAnalyser.fftSize);
          lipSourceNode.connect(lipAnalyser);
          lipAnalyser.connect(lipAudioCtx.destination);
        } catch (e) {
          lipSourceNode = null;
          lipAnalyser = null;
          lipTimeData = null;
        }
      }

      function releaseActiveAudio() {
        if (lipSourceNode) {
          try { lipSourceNode.disconnect(); } catch (e) {}
          lipSourceNode = null;
        }
        if (lipAnalyser) {
          try { lipAnalyser.disconnect(); } catch (e) {}
          lipAnalyser = null;
        }
        lipTimeData = null;
        lipBoundaryPulse = 0;
        if (activeAudioEl) {
          try {
            activeAudioEl.onended = null;
            activeAudioEl.onerror = null;
            activeAudioEl.pause();
            activeAudioEl.src = '';
          } catch (e) {}
          activeAudioEl = null;
        }
        if (activeAudioUrl) {
          try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
          activeAudioUrl = null;
        }
      }

      async function synthesizeElevenLabs(text, signal) {
        const proxyUrl = state.config.proxyUrl;
        const apiKey = state.config.elevenKey;
        const voiceId = state.config.voiceRef;
        if (!voiceId || (!apiKey && !proxyUrl)) return null;

        const endpoint = proxyUrl
          ? `${proxyUrl}/elevenlabs/tts`
          : `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;

        const res = await fetchWithTimeout(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(proxyUrl ? {} : { 'xi-api-key': apiKey, Accept: 'audio/mpeg' })
          },
          referrerPolicy: 'no-referrer',
          body: JSON.stringify(proxyUrl ? { voiceId, text } : {
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: { stability: 0.5, similarity_boost: 0.75 }
          })
        }, 25000, signal);
        if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status}`);
        return res.blob();
      }

      async function generateDidTalk(text, signal) {
        const proxyUrl = state.config.proxyUrl;
        const apiKey = state.config.didKey;
        const sourceUrl = state.config.videoRef;
        if (!sourceUrl || (!apiKey && !proxyUrl)) return null;

        const authHeader = proxyUrl ? {} : { Authorization: `Basic ${toBase64Utf8(`${apiKey}:`)}` };
        const headers = { 'Content-Type': 'application/json', ...authHeader };
        const base = proxyUrl ? `${proxyUrl}/did/talks` : 'https://api.d-id.com/talks';
        const createRes = await fetchWithTimeout(base, {
          method: 'POST',
          headers,
          referrerPolicy: 'no-referrer',
          body: JSON.stringify({
            source_url: sourceUrl,
            script: { type: 'text', input: text }
          })
        }, 20000, signal);
        if (!createRes.ok) throw new Error(`D-ID HTTP ${createRes.status}`);
        const created = await createRes.json();
        const talkId = created?.id;
        if (!talkId) throw new Error('D-ID no devolvió ID de vídeo.');

        for (let i = 0; i < 20; i++) {
          if (signal?.aborted) throw Object.assign(new Error('Cancelado'), { name: 'AbortError' });
          await new Promise(r => setTimeout(r, 1500));
          if (signal?.aborted) throw Object.assign(new Error('Cancelado'), { name: 'AbortError' });
          const pollRes = await fetchWithTimeout(`${base}/${encodeURIComponent(talkId)}`, {
            method: 'GET',
            headers: authHeader,
            referrerPolicy: 'no-referrer'
          }, 12000, signal);
          if (!pollRes.ok) continue;
          const status = await pollRes.json();
          if (status?.status === 'done' && status?.result_url) {
            return status.result_url;
          }
          if (status?.status === 'error') {
            throw new Error('D-ID error generando el vídeo.');
          }
        }
        throw new Error('D-ID tardó demasiado en responder.');
      }

      function clearDidStagePlayback() {
        if (!activeDidUrl) return;
        activeDidUrl = null;
        stageVideo.onended = null;
        stageVideo.onerror = null;
        try { stageVideo.pause(); } catch (e) {}
        stageVideo.loop = true;
        stageVideo.muted = true;
        renderStageMedia();
      }

      function cancelActiveSpeech() {
        speechToken++;
        if (speechAbortCtrl) {
          try { speechAbortCtrl.abort(); } catch (e) {}
          speechAbortCtrl = null;
        }
        clearTimeout(speakFallbackTimer);
        releaseActiveAudio();
        clearDidStagePlayback();
        if ('speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
        setSpeakingUI(false, 'Escuchando con cariño...');
      }

      async function speakText(text) {
        cancelActiveSpeech();
        const myToken = speechToken;
        speechAbortCtrl = new AbortController();
        const signal = speechAbortCtrl.signal;

        captionBar.textContent = `"${text}"`;
        setSpeakingUI(true, 'Hablando con alegría... ✨');

        const stopFn = () => {
          if (myToken !== speechToken) return;
          clearTimeout(speakFallbackTimer);
          releaseActiveAudio();
          setSpeakingUI(false, 'Escuchando con cariño...');
        };

        if (!voiceToggle.checked) {
          speakFallbackTimer = setTimeout(stopFn, Math.min(6000, Math.max(1800, text.length * 45)));
          return;
        }

        // 1. D-ID talking avatar (if configured)
        if (state.config.videoProvider === 'did' && state.config.videoRef && (state.config.didKey || state.config.proxyUrl)) {
          speakingStatus.textContent = 'Generando vídeo con D-ID... 🎬';
          try {
            const resultUrl = await generateDidTalk(text, signal);
            if (myToken !== speechToken) return;
            if (resultUrl) {
              activeDidUrl = resultUrl;
              avatarCanvas.hidden = true;
              stage3dCanvas.hidden = true;
              stageVideo.hidden = false;
              stageVideo.loop = false;
              stageVideo.muted = false;
              stageVideo.setAttribute('src', resultUrl);
              stageVideo.load();
              const finishDid = () => {
                if (myToken !== speechToken) return;
                clearDidStagePlayback();
                stopFn();
              };
              stageVideo.onended = finishDid;
              stageVideo.onerror = finishDid;
              await stageVideo.play().catch(() => {});
              speakingStatus.textContent = 'Hablando con D-ID... ✨';
              return;
            }
          } catch (err) {
            if (myToken !== speechToken || err?.name === 'AbortError') return;
            toast(`D-ID no disponible (${err.message}). Usando modo local.`);
          }
        }

        // 2. ElevenLabs cloned voice (if configured)
        if (state.config.voiceProvider === 'elevenlabs' && state.config.voiceRef && (state.config.elevenKey || state.config.proxyUrl)) {
          speakingStatus.textContent = 'Generando voz con ElevenLabs... 🎙️';
          try {
            const audioBlob = await synthesizeElevenLabs(text, signal);
            if (myToken !== speechToken) return;
            if (audioBlob) {
              activeAudioUrl = URL.createObjectURL(audioBlob);
              activeAudioEl = new Audio(activeAudioUrl);
              activeAudioEl.crossOrigin = 'anonymous';
              attachAudioLipSync(activeAudioEl);
              activeAudioEl.onended = stopFn;
              activeAudioEl.onerror = stopFn;
              await activeAudioEl.play();
              speakingStatus.textContent = 'Hablando con voz clonada... ✨';
              return;
            }
          } catch (err) {
            if (myToken !== speechToken || err?.name === 'AbortError') return;
            toast(`ElevenLabs no disponible (${err.message}). Usando voz del navegador.`);
          }
        }

        if (myToken !== speechToken) return;

        // 3. Fallback: browser speechSynthesis with word-boundary lip pulse
        if ('speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            applyBestSpanishVoice(u, { rate: 0.96, pitch: 1.0 });
            u.onboundary = () => { lipBoundaryPulse = 1; };
            u.onend = stopFn;
            u.onerror = stopFn;
            window.speechSynthesis.speak(u);
            speakFallbackTimer = setTimeout(stopFn, Math.max(4500, text.length * 130 + 3500));
            return;
          } catch (e) {}
        }
        speakFallbackTimer = setTimeout(stopFn, Math.min(6000, Math.max(1800, text.length * 45)));
      }

      voiceToggle.addEventListener('change', () => {
        if (!voiceToggle.checked) {
          cancelActiveSpeech();
        }
      });

      stageModeBtn.addEventListener('click', () => {
        if (activeDidUrl) {
          cancelActiveSpeech();
        }
        const hasVideo = Boolean(getFirstPlayableVideo());
        if (stageMode === 'model3d') {
          stageMode = hasVideo ? 'video' : 'avatar';
        } else if (isVideoStageVisible()) {
          stageMode = 'avatar';
        } else if (model3dController?.hasLoadedModel()) {
          stageMode = 'model3d';
        } else if (hasVideo) {
          stageMode = 'video';
        } else {
          stageMode = 'model3d';
        }
        renderStageMedia();
      });

      function setChatBusy(busy) {
        chatBusy = busy;
        sendChatBtn.disabled = busy;
        chatInput.disabled = busy;
        voiceAskBtn.disabled = busy;
        document.querySelectorAll('.pill[data-quick-ask]').forEach(p => { p.disabled = busy; });
      }

      async function sendQuestion(text) {
        if (chatBusy) return;
        const q = (text ?? chatInput.value).trim();
        if (!q) return;
        chatInput.value = '';
        addMsg(q, 'user');
        setChatBusy(true);

        let reply;
        let recordHistory = true;
        if (state.config.llmProvider === 'gemini' && state.config.geminiKey) {
          speakingStatus.textContent = 'Pensando con Gemini... 🧠';
          try {
            reply = await callGemini(q);
          } catch (err) {
            recordHistory = false;
            reply = `No pude conectar con Gemini: ${err.message}`;
          }
        } else {
          reply = buildLocalReply(q);
        }

        if (recordHistory) {
          chatHistory.push({ role: 'user', text: q }, { role: 'model', text: reply });
          if (chatHistory.length > 24) chatHistory = chatHistory.slice(-24);
        }

        setChatBusy(false);
        addMsg(reply, 'bot');
        speakText(reply);
      }

      sendChatBtn.addEventListener('click', () => sendQuestion());
      chatInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendQuestion();
        }
      });

      clearChatBtn.addEventListener('click', () => {
        cancelActiveSpeech();
        chatHistory = [];
        chatMessages.replaceChildren();
        addMsg(WELCOME_CHAT, 'bot');
        captionBar.textContent = `"${WELCOME_CHAT}"`;
        toast('Conversación reiniciada');
      });

      function stopVoiceAsk() {
        if (askRec) {
          const old = askRec;
          askRec = null;
          old.onresult = null;
          old.onerror = null;
          old.onend = null;
          try { old.stop(); } catch (e) {}
        }
        setButtonWithIcon(voiceAskBtn, 'ic-mic', 'dt-pink', '');
      }

      voiceAskBtn.addEventListener('click', () => {
        if (askRec) {
          stopVoiceAsk();
          return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          toast('Tu navegador no admite entrada por voz');
          return;
        }
        const rec = new SR();
        rec.lang = 'es-ES';
        rec.interimResults = false;
        askRec = rec;
        setButtonWithIcon(voiceAskBtn, 'ic-stop', 'dt-rose', '');
        rec.onresult = e => {
          if (rec !== askRec) return;
          const transcript = e.results?.[0]?.[0]?.transcript?.trim();
          stopVoiceAsk();
          if (transcript) sendQuestion(transcript);
        };
        rec.onerror = err => {
          if (rec !== askRec) return;
          const code = err?.error || '';
          stopVoiceAsk();
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            toast('Permite el acceso al micrófono para hablar con el clon');
          } else if (code === 'audio-capture') {
            toast('No se detecta micrófono o está ocupado por otra aplicación');
          } else if (code === 'network') {
            toast('Sin conexión con el servicio de voz del navegador');
          } else if (code && code !== 'no-speech' && code !== 'aborted') {
            toast(`No se pudo escuchar (${code})`);
          }
        };
        rec.onend = () => {
          if (rec === askRec) stopVoiceAsk();
        };
        try {
          rec.start();
          toast('Habla ahora...');
        } catch (e) {
          stopVoiceAsk();
          toast('No se pudo iniciar el micrófono');
        }
      });

      // Avatar Canvas con bucle animado estrictamente controlado y sincronización labial por audio
      function drawAvatarFrame() {
        avatarCtx.clearRect(0, 0, 228, 228);
        const bg = avatarCtx.createLinearGradient(0, 0, 228, 228);
        bg.addColorStop(0, '#ff5ca1');
        bg.addColorStop(0.5, '#ffcb3d');
        bg.addColorStop(1, '#38bdf8');
        avatarCtx.fillStyle = bg;
        avatarCtx.fillRect(0, 0, 228, 228);

        const energy = speaking ? getLiveLipEnergy() : 0;

        if (speaking && !reducedMotionQuery.matches) {
          avatarCtx.strokeStyle = 'rgba(255,255,255,0.78)';
          avatarCtx.lineWidth = 4 + energy * 5;
          avatarCtx.beginPath();
          avatarCtx.arc(114, 114, 84 + energy * 14, 0, Math.PI * 2);
          avatarCtx.stroke();
        }

        avatarCtx.fillStyle = '#4c1d95';
        avatarCtx.beginPath();
        avatarCtx.ellipse(114, 222, 82, 58, 0, 0, Math.PI * 2);
        avatarCtx.fill();

        const bob = reducedMotionQuery.matches ? 0 : (speaking ? energy * 3.5 + Math.sin(avatarFrame * 1.4) * 1.2 : Math.sin(avatarFrame * 0.4) * 1.2);
        avatarCtx.fillStyle = '#f5d0b5';
        avatarCtx.beginPath();
        avatarCtx.ellipse(114, 110 + bob, 44, 54, 0, 0, Math.PI * 2);
        avatarCtx.fill();

        avatarCtx.fillStyle = '#6d3b8e';
        avatarCtx.beginPath();
        avatarCtx.arc(114, 88 + bob, 46, Math.PI, Math.PI * 2);
        avatarCtx.fill();

        const blink = !reducedMotionQuery.matches && Math.sin(avatarFrame * 0.35) > 0.985;
        avatarCtx.fillStyle = '#4a2682';
        if (blink) {
          avatarCtx.fillRect(91, 106 + bob, 10, 2);
          avatarCtx.fillRect(127, 106 + bob, 10, 2);
        } else {
          avatarCtx.beginPath();
          avatarCtx.arc(96, 106 + bob, 3.2, 0, Math.PI * 2);
          avatarCtx.fill();
          avatarCtx.beginPath();
          avatarCtx.arc(132, 106 + bob, 3.2, 0, Math.PI * 2);
          avatarCtx.fill();
        }

        mouthOpen += (energy - mouthOpen) * 0.42;
        avatarCtx.fillStyle = '#db1d6f';
        avatarCtx.beginPath();
        avatarCtx.ellipse(114, 138 + bob, 12 + mouthOpen * 3, 2 + mouthOpen * 9.5, 0, 0, Math.PI * 2);
        avatarCtx.fill();
      }

      function avatarLoop() {
        avatarFrame += 0.08;
        drawAvatarFrame();
        rafId = requestAnimationFrame(avatarLoop);
      }

      function stopAvatarLoop() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      function syncAvatarLoop() {
        const shouldShowCanvas = activeTab === 'sala' && !isVideoStageVisible() && !isModel3dStageVisible();
        const shouldAnimate = shouldShowCanvas && document.visibilityState === 'visible' && !reducedMotionQuery.matches;
        if (shouldAnimate) {
          if (rafId === null) rafId = requestAnimationFrame(avatarLoop);
        } else {
          stopAvatarLoop();
          if (shouldShowCanvas) drawAvatarFrame();
        }
      }

      // Iconos duotono flotantes de recuerdos en el fondo (movimiento, opacidad y zoom aleatorios)
      const MEMORY_ICONS = [
        'ic-camera', 'ic-film', 'ic-mail', 'ic-clock', 'ic-book', 'ic-home',
        'ic-flower', 'ic-cup', 'ic-music', 'ic-heart', 'ic-star', 'ic-sparkle',
        'ic-sun', 'ic-rainbow', 'ic-headphones', 'ic-utensils'
      ];
      const MEMORY_COLORS = ['dt-pink', 'dt-violet', 'dt-sky', 'dt-amber', 'dt-mint', 'dt-orange'];
      const memoryBgEl = document.getElementById('memoryBg');
      const memoryBgController = (() => {
        const memoryAnims = new Set();
        const nodes = [];
        let active = false;

        function rand(min, max) {
          return min + Math.random() * (max - min);
        }

        function randSigned(minAbs, maxAbs) {
          return (Math.random() < 0.5 ? -1 : 1) * rand(minAbs, maxAbs);
        }

        function pickRandom(list) {
          return list[Math.floor(Math.random() * list.length)];
        }

        function animateMemoryNode(el, staggerInitial) {
          if (!active || !el.animate || !el.isConnected) return;
          const vw = Math.max(window.innerWidth || 1024, 320);
          const vh = Math.max(window.innerHeight || 768, 480);
          const size = rand(40, 68);
          const colorClass = pickRandom(MEMORY_COLORS);

          el.style.width = `${size.toFixed(1)}px`;
          el.style.height = `${size.toFixed(1)}px`;
          el.replaceChildren(makeDuotoneIcon(pickRandom(MEMORY_ICONS), colorClass));

          const x0 = vw * rand(0.04, 0.94);
          const y0 = vh * rand(0.04, 0.92);
          const x1 = x0 + randSigned(55, 140);
          const y1 = y0 + randSigned(55, 140);
          const x2 = x1 + randSigned(70, 180);
          const y2 = y1 + randSigned(70, 180);

          const zoomIn = Math.random() < 0.5;
          const s0 = zoomIn ? rand(0.55, 0.75) : rand(1.2, 1.35);
          const s1 = zoomIn ? rand(1.15, 1.45) : rand(0.8, 1.0);
          const s2 = zoomIn ? rand(0.7, 0.95) : rand(0.55, 0.75);

          const r0 = rand(-14, 14);
          const r1 = rand(-14, 14);
          const r2 = rand(-14, 14);
          const peakOpacity = rand(0.24, 0.42);
          const duration = Math.round(rand(13000, 24000));

          const keyframes = [
            {
              opacity: 0,
              transform: `translate3d(${x0.toFixed(1)}px, ${y0.toFixed(1)}px, 0) scale(${s0.toFixed(2)}) rotate(${r0.toFixed(1)}deg)`
            },
            {
              offset: 0.25,
              opacity: Number(peakOpacity.toFixed(2)),
              transform: `translate3d(${(x0 + (x1 - x0) * 0.5).toFixed(1)}px, ${(y0 + (y1 - y0) * 0.5).toFixed(1)}px, 0) scale(${((s0 + s1) * 0.5).toFixed(2)}) rotate(${((r0 + r1) * 0.5).toFixed(1)}deg)`
            },
            {
              offset: 0.5,
              opacity: Number((peakOpacity * 0.95).toFixed(2)),
              transform: `translate3d(${x1.toFixed(1)}px, ${y1.toFixed(1)}px, 0) scale(${s1.toFixed(2)}) rotate(${r1.toFixed(1)}deg)`
            },
            {
              offset: 0.72,
              opacity: Number(peakOpacity.toFixed(2)),
              transform: `translate3d(${(x1 + (x2 - x1) * 0.5).toFixed(1)}px, ${(y1 + (y2 - y1) * 0.5).toFixed(1)}px, 0) scale(${((s1 + s2) * 0.5).toFixed(2)}) rotate(${((r1 + r2) * 0.5).toFixed(1)}deg)`
            },
            {
              opacity: 0,
              transform: `translate3d(${x2.toFixed(1)}px, ${y2.toFixed(1)}px, 0) scale(${s2.toFixed(2)}) rotate(${r2.toFixed(1)}deg)`
            }
          ];

          const anim = el.animate(keyframes, {
            duration,
            easing: 'ease-in-out',
            fill: 'both'
          });
          memoryAnims.add(anim);
          if (staggerInitial) {
            anim.currentTime = Math.random() * duration * 0.75;
          }
          anim.onfinish = () => {
            memoryAnims.delete(anim);
            if (active && !reducedMotionQuery.matches) {
              animateMemoryNode(el, false);
            }
          };
          anim.oncancel = () => {
            memoryAnims.delete(anim);
          };
        }

        function start() {
          if (!memoryBgEl || active || reducedMotionQuery.matches) return;
          active = true;
          const count = (window.innerWidth || 1024) < 640 ? 11 : 18;
          for (let i = 0; i < count; i++) {
            const span = document.createElement('span');
            span.className = 'memory-float';
            span.setAttribute('aria-hidden', 'true');
            memoryBgEl.appendChild(span);
            nodes.push(span);
            animateMemoryNode(span, true);
          }
        }

        function stop() {
          active = false;
          memoryAnims.forEach(anim => {
            try { anim.cancel(); } catch (e) {}
          });
          memoryAnims.clear();
          nodes.length = 0;
          if (memoryBgEl) memoryBgEl.replaceChildren();
        }

        function sync() {
          if (!memoryBgEl) return;
          if (reducedMotionQuery.matches) {
            stop();
            return;
          }
          if (document.visibilityState === 'visible') {
            if (!active) {
              start();
            } else {
              memoryAnims.forEach(anim => {
                try { anim.play(); } catch (e) {}
              });
            }
          } else {
            memoryAnims.forEach(anim => {
              try { anim.pause(); } catch (e) {}
            });
          }
        }

        return { sync, stop };
      })();

      // Escaneo facial guiado por voz (5 ángulos) con persistencia en IndexedDB
      scanController = (() => {
        const POSES = [
          { id: 'frente', label: 'Frente', instruction: 'Mira al frente con calma, dentro del óvalo.' },
          { id: 'izquierda', label: 'Izquierda', instruction: 'Gira la cabeza despacito hacia la izquierda.' },
          { id: 'derecha', label: 'Derecha', instruction: 'Ahora gira despacito hacia la derecha.' },
          { id: 'sonrisa', label: 'Sonrisa', instruction: 'Vuelve al frente y regálanos una sonrisa.' },
          { id: 'hablando', label: 'Hablando', instruction: 'Abre un poquito la boca como diciendo la letra A.' }
        ];

        const scanStartBtn = document.getElementById('scanStartBtn');
        const scanStopBtn = document.getElementById('scanStopBtn');
        const scanStatusText = document.getElementById('scanStatusText');
        const scanVideo = document.getElementById('scanVideo');
        const scanOval = document.getElementById('scanOval');
        const scanCountdown = document.getElementById('scanCountdown');
        const scanPlaceholder = document.getElementById('scanPlaceholder');
        const scanGallery = document.getElementById('scanGallery');
        const scanDownloadAllBtn = document.getElementById('scanDownloadAllBtn');
        const scanClearBtn = document.getElementById('scanClearBtn');

        const shots = new Map(); // id -> { url, blob, label }
        const scanCancelers = new Set();
        let stream = null;
        let running = false;
        let runToken = 0;

        function speakScan(text, token) {
          return new Promise(resolve => {
            if (!running || token !== runToken) return resolve();
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              clearTimeout(timer);
              scanCancelers.delete(finish);
              resolve();
            };
            scanCancelers.add(finish);
            if (!('speechSynthesis' in window)) {
              var timer = setTimeout(finish, Math.max(1500, text.length * 45));
              return;
            }
            var timer = setTimeout(finish, Math.max(4000, text.length * 120 + 2500));
            try {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(text);
              u.lang = 'es-ES';
              u.rate = 0.92;
              u.onend = finish;
              u.onerror = finish;
              window.speechSynthesis.speak(u);
            } catch (e) {
              finish();
            }
          });
        }

        function delay(ms, token) {
          return new Promise(resolve => {
            if (!running || token !== runToken) return resolve();
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              clearTimeout(timer);
              scanCancelers.delete(finish);
              resolve();
            };
            const timer = setTimeout(finish, ms);
            scanCancelers.add(finish);
          });
        }

        function renderGallery() {
          scanGallery.replaceChildren();
          POSES.forEach(pose => {
            const card = document.createElement('div');
            card.className = 'scan-shot';
            const shot = shots.get(pose.id);
            if (shot && shot.url) {
              const img = document.createElement('img');
              img.src = shot.url;
              img.alt = `Captura ${pose.label}`;
              card.appendChild(img);
            } else {
              const empty = document.createElement('div');
              empty.className = 'scan-shot-empty';
              empty.appendChild(makeDuotoneIcon('ic-camera', 'dt-violet', 'ico-lg'));
              card.appendChild(empty);
            }
            const lbl = document.createElement('span');
            lbl.className = 'shot-label';
            lbl.textContent = pose.label;
            card.appendChild(lbl);
            scanGallery.appendChild(card);
          });
          scanDownloadAllBtn.disabled = shots.size === 0;
        }

        async function captureFrame(pose) {
          if (!scanVideo.videoWidth || !scanVideo.videoHeight) return false;
          const off = document.createElement('canvas');
          off.width = scanVideo.videoWidth;
          off.height = scanVideo.videoHeight;
          const ctx = off.getContext('2d');
          ctx.drawImage(scanVideo, 0, 0, off.width, off.height);
          const blob = await new Promise(resolve => off.toBlob(resolve, 'image/jpeg', 0.9));
          if (!blob) return false;
          const prev = shots.get(pose.id);
          if (prev?.url) revokeBlobUrl(prev.url);
          const url = trackBlobUrl(blob);
          shots.set(pose.id, { url, blob, label: pose.label });
          await videoDB.put(`scan_${pose.id}`, blob);
          renderGallery();
          return true;
        }

        async function startCameraForScan() {
          if (stream) return true;
          if (!navigator.mediaDevices?.getUserMedia) {
            toast('Tu navegador no permite usar la cámara aquí');
            return false;
          }
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
            scanVideo.srcObject = stream;
            scanVideo.style.display = 'block';
            scanPlaceholder.style.display = 'none';
            scanOval.classList.add('active');
            return true;
          } catch (e) {
            toast('Sin permiso de cámara para el escaneo');
            return false;
          }
        }

        function stopCameraForScan() {
          if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
          }
          scanVideo.srcObject = null;
          scanVideo.style.display = 'none';
          scanPlaceholder.style.display = 'flex';
          scanOval.classList.remove('active');
          scanCountdown.style.display = 'none';
        }

        async function start() {
          if (running) return;
          running = true;
          const token = ++runToken;
          scanStartBtn.hidden = true;
          scanStopBtn.hidden = false;

          const ok = await startCameraForScan();
          if (!ok || !running || token !== runToken) {
            stop();
            return;
          }

          scanStatusText.textContent = 'Explicando cómo funciona el escaneo...';
          await speakScan('Vamos a hacer cinco fotos muy fáciles para tu modelo tres de. Solo sigue mis indicaciones y no toques nada.', token);
          if (!running || token !== runToken) return;

          await delay(350, token);
          const quality = evaluateVideoFrameQuality(scanVideo);
          if (quality && !quality.ok && running && token === runToken) {
            scanStatusText.textContent = `Coach de cámara: ${quality.tip}`;
            await speakScan(quality.tip, token);
            await delay(1400, token);
          } else if (quality?.ok) {
            scanStatusText.textContent = 'Coach de cámara: luz y nitidez óptimas. ✨';
          }
          if (!running || token !== runToken) return;

          for (const pose of POSES) {
            scanStatusText.textContent = `${pose.label}: ${pose.instruction}`;
            await speakScan(pose.instruction, token);
            if (!running || token !== runToken) break;

            scanCountdown.style.display = 'grid';
            for (const n of ['3', '2', '1']) {
              if (!running || token !== runToken) break;
              scanCountdown.textContent = n;
              await speakScan(n, token);
              await delay(250, token);
            }
            scanCountdown.style.display = 'none';
            if (!running || token !== runToken) break;

            await captureFrame(pose);
            scanStatusText.textContent = `Captura "${pose.label}" guardada.`;
            await speakScan('¡Perfecto!', token);
            await delay(400, token);
          }

          if (token === runToken) {
            scanStatusText.textContent = 'Escaneo completado. Descarga las fotos para generar tu modelo 3D externo.';
            await speakScan('¡Escaneo completado! Ya tienes las cinco fotos listas.', token);
            stop(true);
          }
        }

        function stop(completed = false) {
          runToken++;
          running = false;
          scanCancelers.forEach(fn => { try { fn(); } catch (e) {} });
          scanCancelers.clear();
          stopCameraForScan();
          scanStartBtn.hidden = false;
          scanStopBtn.hidden = true;
          if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
          }
          if (!completed) {
            scanStatusText.textContent = 'Escaneo en pausa. Pulsa "Iniciar escaneo" cuando quieras.';
          }
        }

        async function hydrate() {
          for (const pose of POSES) {
            const blob = await videoDB.get(`scan_${pose.id}`);
            if (blob) {
              const url = trackBlobUrl(blob);
              shots.set(pose.id, { url, blob, label: pose.label });
            }
          }
          renderGallery();
        }

        async function clearAll() {
          stop(false);
          for (const [id, shot] of shots.entries()) {
            if (shot?.url) revokeBlobUrl(shot.url);
            await videoDB.del(`scan_${id}`);
          }
          shots.clear();
          renderGallery();
          scanStatusText.textContent = 'Capturas limpiadas. Listo para empezar de nuevo.';
          toast('Capturas del escáner eliminadas');
        }

        function downloadAll() {
          if (!shots.size) return;
          let i = 0;
          shots.forEach((shot, id) => {
            setTimeout(() => {
              const a = document.createElement('a');
              a.href = shot.url;
              a.download = `escaneo_${id}.jpg`;
              document.body.appendChild(a);
              a.click();
              a.remove();
            }, i * 350);
            i++;
          });
          toast('Descargando las fotos del escaneo');
        }

        scanStartBtn.addEventListener('click', start);
        scanStopBtn.addEventListener('click', () => stop(false));
        scanClearBtn.addEventListener('click', clearAll);
        scanDownloadAllBtn.addEventListener('click', downloadAll);
        renderGallery();

        return { stop, hydrate };
      })();

      // Parseador binario GLB y visor 3D autocontenido (cero dependencias externas)
      model3dController = (() => {
        const modelFileInput = document.getElementById('modelFileInput');
        const modelDropzone = document.getElementById('modelDropzone');
        const viewerCanvas = document.getElementById('viewer3dCanvas');
        const viewerBox = document.getElementById('viewer3dBox');
        const modelStats = document.getElementById('modelStats');
        const useModelInRoomBtn = document.getElementById('useModelInRoomBtn');
        const viewerZoomInBtn = document.getElementById('viewerZoomInBtn');
        const viewerResetBtn = document.getElementById('viewerResetBtn');
        const removeModelBtn = document.getElementById('removeModelBtn');
        const hintEl = viewerBox.querySelector('.viewer3d-hint');

        let loadedMesh = null; // { vertices: Float32Array, tris: Uint32Array, meta }
        let viewerRaf = null;
        let stageRaf = null;
        let yaw = 0.35;
        let pitch = 0.12;
        let zoom = 1.0;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let idleT = 0;

        // Genera un busto 3D estilizado de guía para probar el visor antes de cargar un .glb real
        function createPlaceholderBust() {
          const verts = [];
          const tris = [];
          const addEllipsoid = (cx, cy, cz, rx, ry, rz, segU, segV) => {
            const base = verts.length / 3;
            for (let v = 0; v <= segV; v++) {
              const phi = (v / segV) * Math.PI;
              const sinP = Math.sin(phi);
              const cosP = Math.cos(phi);
              for (let u = 0; u <= segU; u++) {
                const theta = (u / segU) * Math.PI * 2;
                verts.push(
                  cx + rx * sinP * Math.cos(theta),
                  cy + ry * cosP,
                  cz + rz * sinP * Math.sin(theta)
                );
              }
            }
            const stride = segU + 1;
            for (let v = 0; v < segV; v++) {
              for (let u = 0; u < segU; u++) {
                const a = base + v * stride + u;
                const b = a + 1;
                const c = base + (v + 1) * stride + u;
                const d = c + 1;
                tris.push(a, c, b, b, c, d);
              }
            }
          };
          addEllipsoid(0, 0.25, 0, 0.42, 0.54, 0.44, 18, 14); // cabeza
          addEllipsoid(0, -0.38, 0, 0.17, 0.22, 0.17, 12, 8); // cuello
          addEllipsoid(0, -0.78, 0, 0.68, 0.34, 0.34, 16, 10); // hombros
          return {
            vertices: new Float32Array(verts),
            tris: new Uint32Array(tris),
            meta: { placeholder: true, name: 'Busto guía 3D', vertices: verts.length / 3, triangles: tris.length / 3, morphs: 0, animations: 0 }
          };
        }

        const placeholderMesh = createPlaceholderBust();

        function parseGlbBinary(buffer) {
          const dv = new DataView(buffer);
          if (dv.byteLength < 20) throw new Error('Archivo demasiado pequeño');
          const magic = dv.getUint32(0, true);
          if (magic !== 0x46546C67) throw new Error('No es un archivo GLB válido');
          let offset = 12;
          let jsonObj = null;
          let binStart = 0;
          while (offset + 8 <= dv.byteLength) {
            const len = dv.getUint32(offset, true);
            const type = dv.getUint32(offset + 4, true);
            offset += 8;
            if (type === 0x4E4F534A) {
              const bytes = new Uint8Array(buffer, offset, len);
              jsonObj = JSON.parse(new TextDecoder().decode(bytes));
            } else if (type === 0x004E4942) {
              binStart = offset;
            }
            offset += len;
          }
          if (!jsonObj || !Array.isArray(jsonObj.meshes) || !jsonObj.meshes.length) {
            throw new Error('El modelo GLB no contiene mallas');
          }

          const accessors = jsonObj.accessors || [];
          const views = jsonObj.bufferViews || [];
          const readAccessor = idx => {
            const acc = accessors[idx];
            if (!acc || acc.bufferView == null) return null;
            const view = views[acc.bufferView];
            const byteOffset = binStart + (view.byteOffset || 0) + (acc.byteOffset || 0);
            const count = acc.count;
            const comps = acc.type === 'VEC3' ? 3 : (acc.type === 'VEC2' ? 2 : 1);
            const elemSize = (acc.componentType === 5126 || acc.componentType === 5125) ? 4 : (acc.componentType === 5123 ? 2 : 1);
            const stride = view.byteStride && view.byteStride > comps * elemSize ? view.byteStride : 0;
            if (!stride) {
              if (acc.componentType === 5126) return new Float32Array(buffer.slice(byteOffset, byteOffset + count * comps * 4));
              if (acc.componentType === 5125) return new Uint32Array(buffer.slice(byteOffset, byteOffset + count * comps * 4));
              if (acc.componentType === 5123) return new Uint16Array(buffer.slice(byteOffset, byteOffset + count * comps * 2));
              if (acc.componentType === 5121) return new Uint8Array(buffer.slice(byteOffset, byteOffset + count * comps));
              return null;
            }
            const out = acc.componentType === 5126 ? new Float32Array(count * comps)
              : acc.componentType === 5125 ? new Uint32Array(count * comps)
              : acc.componentType === 5123 ? new Uint16Array(count * comps)
              : acc.componentType === 5121 ? new Uint8Array(count * comps) : null;
            if (!out) return null;
            for (let i = 0; i < count; i++) {
              const rowOff = byteOffset + i * stride;
              for (let c = 0; c < comps; c++) {
                const pos = rowOff + c * elemSize;
                if (acc.componentType === 5126) out[i * comps + c] = dv.getFloat32(pos, true);
                else if (acc.componentType === 5125) out[i * comps + c] = dv.getUint32(pos, true);
                else if (acc.componentType === 5123) out[i * comps + c] = dv.getUint16(pos, true);
                else out[i * comps + c] = dv.getUint8(pos);
              }
            }
            return out;
          };

          const allVerts = [];
          const allTris = [];
          let morphCount = 0;

          for (const mesh of jsonObj.meshes) {
            for (const prim of (mesh.primitives || [])) {
              if (prim.mode != null && prim.mode !== 4) continue;
              if (prim.attributes?.POSITION == null) continue;
              const pos = readAccessor(prim.attributes.POSITION);
              if (!pos) continue;
              if (Array.isArray(prim.targets)) morphCount += prim.targets.length;
              const baseIdx = allVerts.length / 3;
              for (let i = 0; i < pos.length; i++) allVerts.push(pos[i]);
              if (prim.indices != null) {
                const ind = readAccessor(prim.indices);
                if (ind) {
                  for (let i = 0; i < ind.length; i += 3) {
                    allTris.push(baseIdx + ind[i], baseIdx + ind[i + 1], baseIdx + ind[i + 2]);
                  }
                }
              } else {
                const vCount = pos.length / 3;
                for (let i = 0; i + 2 < vCount; i += 3) {
                  allTris.push(baseIdx + i, baseIdx + i + 1, baseIdx + i + 2);
                }
              }
              if (allTris.length > 24000) break;
            }
            if (allTris.length > 24000) break;
          }

          if (!allVerts.length || !allTris.length) {
            throw new Error('No se encontró geometría compatible en el archivo GLB');
          }

          // Centrar y escalar el modelo para que encaje perfectamente en el visor
          let minX = Infinity, minY = Infinity, minZ = Infinity;
          let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
          for (let i = 0; i < allVerts.length; i += 3) {
            const x = allVerts[i], y = allVerts[i + 1], z = allVerts[i + 2];
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
          }
          const cx = (minX + maxX) / 2;
          const cy = (minY + maxY) / 2;
          const cz = (minZ + maxZ) / 2;
          const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);
          const scale = 1.65 / span;
          const normalized = new Float32Array(allVerts.length);
          for (let i = 0; i < allVerts.length; i += 3) {
            normalized[i] = (allVerts[i] - cx) * scale;
            normalized[i + 1] = (allVerts[i + 1] - cy) * scale;
            normalized[i + 2] = (allVerts[i + 2] - cz) * scale;
          }

          return {
            vertices: normalized,
            tris: new Uint32Array(allTris),
            meta: {
              placeholder: false,
              vertices: allVerts.length / 3,
              triangles: Math.floor(allTris.length / 3),
              morphs: morphCount,
              animations: Array.isArray(jsonObj.animations) ? jsonObj.animations.length : 0
            }
          };
        }

        let scratchCap = 0;
        let px = null, py = null, pz = null, rx = null, ry = null, rz = null;
        function ensureScratch(vCount) {
          if (vCount <= scratchCap) return;
          scratchCap = vCount;
          px = new Float32Array(vCount);
          py = new Float32Array(vCount);
          pz = new Float32Array(vCount);
          rx = new Float32Array(vCount);
          ry = new Float32Array(vCount);
          rz = new Float32Array(vCount);
        }

        function renderMeshToCanvas(canvas, mesh, isStage) {
          const ctx = canvas.getContext('2d');
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const g = ctx.createRadialGradient(w * 0.35, h * 0.25, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
          g.addColorStop(0, 'rgba(255, 92, 161, 0.48)');
          g.addColorStop(0.55, 'rgba(109, 40, 217, 0.42)');
          g.addColorStop(1, 'rgba(29, 78, 216, 0.28)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);

          const verts = mesh.vertices;
          const tris = mesh.tris;
          const energy = (isStage && speaking) ? getLiveLipEnergy() : 0;
          const aY = isStage ? (Math.sin(idleT * 0.8) * 0.22 + energy * 0.08 * Math.sin(idleT * 2.5)) : yaw;
          const aX = isStage ? (0.08 + energy * 0.1 + Math.sin(idleT * 0.5) * 0.02) : pitch;
          const cosY = Math.cos(aY), sinY = Math.sin(aY);
          const cosX = Math.cos(aX), sinX = Math.sin(aX);

          ensureScratch(verts.length / 3);

          const camDist = 3.2 / (isStage ? 1.05 : zoom);
          const fov = Math.min(w, h) * 0.88;
          const bob = (isStage && speaking && !reducedMotionQuery.matches) ? energy * 0.045 : 0;

          for (let i = 0, v = 0; i < verts.length; i += 3, v++) {
            const x = verts[i], y = verts[i + 1] + bob, z = verts[i + 2];
            const x1 = x * cosY + z * sinY;
            const z1 = -x * sinY + z * cosY;
            const y2 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;
            rx[v] = x1; ry[v] = y2; rz[v] = z2;
            const inv = fov / Math.max(0.4, camDist - z2);
            px[v] = w * 0.5 + x1 * inv;
            py[v] = h * 0.5 - y2 * inv;
            pz[v] = z2;
          }

          const drawList = [];
          for (let i = 0; i < tris.length; i += 3) {
            const a = tris[i], b = tris[i + 1], c = tris[i + 2];
            const ux = rx[b] - rx[a], uy = ry[b] - ry[a], uz = rz[b] - rz[a];
            const vx = rx[c] - rx[a], vy = ry[c] - ry[a], vz = rz[c] - rz[a];
            const nx = uy * vz - uz * vy;
            const ny = uz * vx - ux * vz;
            const nz = ux * vy - uy * vx;
            if (nz <= 0) continue;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            const diff = Math.max(0, (nx * 0.35 + ny * 0.55 + nz * 0.75) / nLen);
            const rim = Math.max(0, 1 - nz / nLen);
            drawList.push({ a, b, c, z: (pz[a] + pz[b] + pz[c]) / 3, diff, rim });
          }

          drawList.sort((m, n) => m.z - n.z);

          for (let i = 0; i < drawList.length; i++) {
            const t = drawList[i];
            const r = Math.min(255, Math.round(165 + t.diff * 78 + t.rim * 50));
            const gg = Math.min(255, Math.round(135 + t.diff * 88 + t.rim * 18));
            const b = Math.min(255, Math.round(215 + t.diff * 40 + t.rim * 40));
            ctx.fillStyle = `rgb(${r},${gg},${b})`;
            ctx.beginPath();
            ctx.moveTo(px[t.a], py[t.a]);
            ctx.lineTo(px[t.b], py[t.b]);
            ctx.lineTo(px[t.c], py[t.c]);
            ctx.closePath();
            ctx.fill();
          }

          if (isStage && speaking) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
            ctx.lineWidth = 4 + energy * 4;
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, w * 0.43 + energy * 10, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        function updateStats(mesh, labelName) {
          modelStats.replaceChildren();
          const addBadge = (text, cls) => {
            const sp = document.createElement('span');
            sp.className = `badge ${cls}`;
            sp.textContent = text;
            modelStats.appendChild(sp);
          };
          if (mesh.meta.placeholder) {
            addBadge('Vista previa: Busto guía 3D', 'badge-violet');
            hintEl.textContent = 'Arrastra para girar · Busto guía activo';
            removeModelBtn.hidden = true;
          } else {
            addBadge(labelName || 'Modelo GLB', 'badge-pink');
            addBadge(`${mesh.meta.vertices.toLocaleString('es-ES')} vértices`, 'badge-sky');
            addBadge(`${mesh.meta.triangles.toLocaleString('es-ES')} triángulos`, 'badge-mint');
            if (mesh.meta.morphs > 0) addBadge(`${mesh.meta.morphs} expresiones`, 'badge-amber');
            hintEl.textContent = 'Arrastra para girar tu modelo 3D';
            removeModelBtn.hidden = false;
          }
        }

        function viewerLoop() {
          idleT += 0.03;
          if (!dragging && !reducedMotionQuery.matches) yaw += 0.004;
          renderMeshToCanvas(viewerCanvas, loadedMesh || placeholderMesh, false);
          viewerRaf = requestAnimationFrame(viewerLoop);
        }

        function stageLoop() {
          idleT += 0.03;
          renderMeshToCanvas(stage3dCanvas, loadedMesh || placeholderMesh, true);
          stageRaf = requestAnimationFrame(stageLoop);
        }

        function stopLoops() {
          if (viewerRaf !== null) { cancelAnimationFrame(viewerRaf); viewerRaf = null; }
          if (stageRaf !== null) { cancelAnimationFrame(stageRaf); stageRaf = null; }
        }

        function syncLoops() {
          const wantViewer = activeTab === 'escaner' && document.visibilityState === 'visible';
          const wantStage = activeTab === 'sala' && stageMode === 'model3d' && document.visibilityState === 'visible';
          if (wantViewer) {
            if (!reducedMotionQuery.matches) {
              if (viewerRaf === null) viewerRaf = requestAnimationFrame(viewerLoop);
            } else {
              if (viewerRaf !== null) { cancelAnimationFrame(viewerRaf); viewerRaf = null; }
              renderMeshToCanvas(viewerCanvas, loadedMesh || placeholderMesh, false);
            }
          } else if (viewerRaf !== null) {
            cancelAnimationFrame(viewerRaf);
            viewerRaf = null;
          }

          if (wantStage) {
            if (!reducedMotionQuery.matches) {
              if (stageRaf === null) stageRaf = requestAnimationFrame(stageLoop);
            } else {
              if (stageRaf !== null) { cancelAnimationFrame(stageRaf); stageRaf = null; }
              renderMeshToCanvas(stage3dCanvas, loadedMesh || placeholderMesh, true);
            }
          } else if (stageRaf !== null) {
            cancelAnimationFrame(stageRaf);
            stageRaf = null;
          }
        }

        async function loadGlbFile(file, persist = true) {
          if (!file) return;
          try {
            const buf = await file.arrayBuffer();
            const parsed = parseGlbBinary(buf);
            loadedMesh = parsed;
            if (persist) {
              await videoDB.put('model3d_main', file);
              try { localStorage.setItem('legado_vivo_model3d_name', file.name); } catch (e) {}
            }
            updateStats(parsed, file.name);
            renderStageMedia();
            syncLoops();
            toast('¡Modelo 3D cargado con éxito!');
          } catch (err) {
            toast(`No se pudo abrir el modelo: ${err.message}`);
          }
        }

        async function hydrate() {
          const blob = await videoDB.get('model3d_main');
          if (blob) {
            try {
              const savedName = localStorage.getItem('legado_vivo_model3d_name') || 'Modelo 3D';
              const buf = await blob.arrayBuffer();
              loadedMesh = parseGlbBinary(buf);
              updateStats(loadedMesh, savedName);
              renderStageMedia();
            } catch (e) {}
          } else {
            updateStats(placeholderMesh, 'Busto guía 3D');
          }
          syncLoops();
        }

        async function removeModel() {
          loadedMesh = null;
          await videoDB.del('model3d_main');
          try { localStorage.removeItem('legado_vivo_model3d_name'); } catch (e) {}
          updateStats(placeholderMesh, 'Busto guía 3D');
          if (stageMode === 'model3d') stageMode = 'auto';
          renderStageMedia();
          toast('Modelo 3D quitado');
        }

        // Controles de giro y zoom
        viewerBox.addEventListener('pointerdown', e => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          viewerBox.setPointerCapture?.(e.pointerId);
        });
        viewerBox.addEventListener('pointermove', e => {
          if (!dragging) return;
          yaw += (e.clientX - lastX) * 0.012;
          pitch = Math.max(-0.9, Math.min(0.9, pitch + (e.clientY - lastY) * 0.01));
          lastX = e.clientX;
          lastY = e.clientY;
          if (reducedMotionQuery.matches) renderMeshToCanvas(viewerCanvas, loadedMesh || placeholderMesh, false);
        });
        ['pointerup', 'pointercancel'].forEach(ev => {
          viewerBox.addEventListener(ev, () => { dragging = false; });
        });

        viewerZoomInBtn.addEventListener('click', () => {
          zoom = zoom >= 1.9 ? 1.0 : zoom + 0.25;
          renderMeshToCanvas(viewerCanvas, loadedMesh || placeholderMesh, false);
        });
        viewerResetBtn.addEventListener('click', () => {
          yaw = 0.35; pitch = 0.12; zoom = 1.0;
          renderMeshToCanvas(viewerCanvas, loadedMesh || placeholderMesh, false);
        });
        useModelInRoomBtn.addEventListener('click', () => {
          stageMode = 'model3d';
          renderStageMedia();
          switchTab('sala');
          toast('Modelo 3D activo en la Sala');
        });
        removeModelBtn.addEventListener('click', removeModel);

        modelFileInput.addEventListener('change', e => {
          const f = e.target.files?.[0];
          modelFileInput.value = '';
          if (f) loadGlbFile(f, true);
        });
        ['dragenter', 'dragover'].forEach(ev => {
          modelDropzone.addEventListener(ev, e => { e.preventDefault(); modelDropzone.classList.add('dragover'); });
        });
        ['dragleave', 'drop'].forEach(ev => {
          modelDropzone.addEventListener(ev, e => { e.preventDefault(); modelDropzone.classList.remove('dragover'); });
        });
        modelDropzone.addEventListener('drop', e => {
          const f = e.dataTransfer?.files?.[0];
          if (f) loadGlbFile(f, true);
        });

        return { syncLoops, stopLoops, hydrate, hasLoadedModel: () => Boolean(loadedMesh) };
      })();

      // Motor modular de entrevista adaptativa por sesiones (Gemini + respaldo local inteligente)
      adaptiveInterviewEngine = (() => {
        function isGeminiReady() {
          return state.config.llmProvider === 'gemini' && Boolean(state.config.geminiKey);
        }

        function jaccardSets(a, b) {
          if (!a.size || !b.size) return 0;
          let inter = 0;
          a.forEach(t => { if (b.has(t)) inter++; });
          const union = a.size + b.size - inter;
          return union > 0 ? inter / union : 0;
        }

        function isQuestionDuplicate(candidateText, askedSet = new Set()) {
          const normCand = normalizeText(candidateText);
          if (!normCand || normCand.length < 10) return true;
          const candTokens = new Set(tokenizeForSearch(candidateText));

          const pool = [
            ...state.questions.map(q => q.text),
            ...state.answers.map(a => a.question),
            ...Array.from(askedSet)
          ];
          for (const existing of pool) {
            const normEx = normalizeText(existing);
            if (normEx === normCand) return true;
            if (candTokens.size >= 3) {
              const exTokens = new Set(tokenizeForSearch(existing));
              if (jaccardSets(candTokens, exTokens) >= 0.62) return true;
            }
          }
          return false;
        }

        function analyzeKnowledgeBase(askedSet = new Set()) {
          const allCats = Array.from(new Set([
            ...DEFAULT_QUESTIONS.map(q => q.category),
            ...ADAPTIVE_QUESTION_BANK.map(q => q.category)
          ]));
          const coveredCounts = new Map();
          const entities = new Set();

          state.answers.forEach(a => {
            coveredCounts.set(a.category, (coveredCounts.get(a.category) || 0) + 1);
            const names = String(a.answer || '').slice(1).match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}\b/g) || [];
            names.forEach(n => {
              if (!STOP_WORDS.has(normalizeText(n)) && normalizeText(n) !== normalizeText(state.name)) {
                entities.add(n);
              }
            });
          });

          const coveredCats = allCats.filter(c => (coveredCounts.get(c) || 0) > 0);
          const missingCats = allCats.filter(c => !coveredCounts.get(c));

          const digestParts = [];
          let totalLen = 0;
          for (const a of state.answers) {
            const entry = `[${a.category}] P: ${a.question}\nR: ${String(a.answer || '').slice(0, 420)}`;
            if (totalLen + entry.length > 5500) break;
            digestParts.push(entry);
            totalLen += entry.length + 2;
          }

          return {
            coveredCats,
            missingCats,
            coveredCounts,
            answerCount: state.answers.length,
            entities: Array.from(entities).slice(0, 12),
            askedSet,
            compactDigest: digestParts.join('\n\n') || 'Todavía no hay recuerdos guardados.'
          };
        }

        function getActiveStage(kb) {
          for (const stage of STAGE_SEQUENCE) {
            if (!kb.coveredCounts.get(stage)) return stage;
          }
          return 'Legado';
        }

        function extractFollowUpHook(lastAnswer, askedSet, activeStage) {
          const raw = String(lastAnswer || '').trim();
          if (raw.length < 25) return null;
          const norm = normalizeText(raw);
          const hasYear = /\b(19[1-9]\d|20[0-3]\d)\b/.test(raw);
          const hasPlace = /\b(pueblo|ciudad|calle|barrio|casa|colegio|escuela|plaza|pais|espana|madrid|barcelona|sevilla|valencia|bilbao|malaga|zaragoza|granada|cordoba|almeria|vigo|murcia|toledo|burgos|oviedo|santander|palma|tenerife|salamanca|cadiz|alicante)\b/.test(norm);

          if (!hasYear && /\b(naci|boda|case|casamos|trabajo|oficio|colegio|escuela|viaje|mudanza|hijos|hija|hijo|jubil|primer|primera)\b/.test(norm)) {
            const qText = '¿En qué año aproximadamente o cuántos años tenías cuando ocurrió eso?';
            if (!isQuestionDuplicate(qText, askedSet)) {
              return { category: activeStage, text: qText, adaptive: true, reason: 'Completando fecha o edad exacta' };
            }
          }

          if (!hasPlace && /\b(naci|boda|case|casamos|trabajo|oficio|colegio|escuela|viaje|mudanza|viviamos|creci)\b/.test(norm)) {
            const qText = '¿En qué ciudad, pueblo o lugar concreto pasó eso y quién te acompañaba?';
            if (!isQuestionDuplicate(qText, askedSet)) {
              return { category: activeStage, text: qText, adaptive: true, reason: 'Completando lugar y personas' };
            }
          }

          const properMatches = raw.slice(1).match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,}\b/g) || [];
          const cleanName = properMatches.find(n => {
            const nn = normalizeText(n);
            return nn !== normalizeText(state.name) && !STOP_WORDS.has(nn) && !['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre','lunes','martes','miercoles','jueves','viernes','sabado','domingo','navidad'].includes(nn);
          });
          if (cleanName && hasYear) {
            const qText = `Mencionaste a ${cleanName}. ¿Qué relación tenías con ${cleanName} y qué dato recuerdas de esa etapa?`;
            if (!isQuestionDuplicate(qText, askedSet)) {
              return { category: activeStage, text: qText, adaptive: true, reason: `Datos sobre ${cleanName}` };
            }
          }

          return null;
        }

        function planLocalNextQuestion({ lastAnswer = '', askedSet = new Set(), focusTopic = 'auto' } = {}) {
          const kb = analyzeKnowledgeBase(askedSet);
          const hasExplicitFocus = Boolean(focusTopic && focusTopic !== 'auto' && STAGE_SEQUENCE.includes(focusTopic));
          const targetStage = hasExplicitFocus ? focusTopic : getActiveStage(kb);
          const candidatePool = [...DEFAULT_QUESTIONS, ...ADAPTIVE_QUESTION_BANK];

          if (hasExplicitFocus) {
            const focusedMatch = candidatePool.find(q => q.category === targetStage && !isQuestionDuplicate(q.text, askedSet));
            if (focusedMatch) {
              return {
                category: focusedMatch.category,
                text: focusedMatch.text,
                adaptive: true,
                reason: `Período elegido: ${targetStage}`
              };
            }
          } else {
            const hook = extractFollowUpHook(lastAnswer, askedSet, targetStage);
            if (hook) return hook;
          }

          // Orden cronológico estricto por etapa vital
          for (const stage of STAGE_SEQUENCE) {
            const stageMatch = candidatePool.find(q => q.category === stage && !isQuestionDuplicate(q.text, askedSet));
            if (stageMatch) {
              return {
                category: stageMatch.category,
                text: stageMatch.text,
                adaptive: true,
                reason: hasExplicitFocus && stage === targetStage ? `Período elegido: ${stage}` : `Etapa cronológica: ${stage}`
              };
            }
          }

          const anyUnused = candidatePool.find(q => !isQuestionDuplicate(q.text, askedSet));
          if (anyUnused) {
            return {
              category: anyUnused.category,
              text: anyUnused.text,
              adaptive: true,
              reason: `Ampliando datos de ${anyUnused.category}`
            };
          }

          const fallbackVariants = [
            '¿Qué otra fecha o año importante de tu vida quieres que dejemos apuntado y dónde fue?',
            '¿Qué persona clave de tu familia aún no hemos nombrado y qué edad o relación teníais?',
            '¿Hay algún otro cambio de casa o de trabajo con su año aproximado que falte por contar?',
            '¿Qué dato sencillo de tu historia te haría especial ilusión que recordaran siempre tus nietos?'
          ];
          const picked = fallbackVariants.find(t => !isQuestionDuplicate(t, askedSet)) || fallbackVariants[Math.floor(Math.random() * fallbackVariants.length)];
          return {
            category: hasExplicitFocus ? targetStage : 'Legado',
            text: picked,
            adaptive: true,
            reason: hasExplicitFocus ? `Ampliando ${targetStage}` : 'Cierre con datos clave'
          };
        }

        async function generateNextQuestion({ sessionNumber = 1, stepInSession = 1, sessionSize = 5, lastQuestion = '', lastAnswer = '', askedSet = new Set(), focusTopic = 'auto', signal = null } = {}) {
          if (!isGeminiReady()) {
            return planLocalNextQuestion({ lastAnswer, lastQuestion, focusTopic, askedSet });
          }

          const kb = analyzeKnowledgeBase(askedSet);
          const hasExplicitFocus = Boolean(focusTopic && focusTopic !== 'auto' && STAGE_SEQUENCE.includes(focusTopic));
          const targetStage = hasExplicitFocus ? focusTopic : getActiveStage(kb);
          const askedRecent = Array.from(new Set([
            ...Array.from(askedSet),
            ...state.answers.map(a => a.question),
            ...state.questions.slice(-15).map(q => q.text)
          ])).slice(-25);

          const stageDirective = hasExplicitFocus
            ? `PREFERENCIA DEL USUARIO: en este turno el usuario ha pedido explícitamente documentar la etapa "${targetStage}". Haz una pregunta concreta sobre esa etapa para completar datos pendientes.`
            : `ORDEN CRONOLÓGICO ESTRICTO: sigue las etapas en orden: ${STAGE_SEQUENCE.join(' -> ')}. La etapa actual que toca cubrir es: "${targetStage}".`;

          const systemPrompt = [
            `Eres una biógrafa cariñosa y ordenada que entrevista a ${state.name} (persona mayor) en español.`,
            stageDirective,
            `ENFOQUE EN DATOS REALES: pregunta de forma cálida y sencilla por datos concretos (años, fechas aproximadas, edades, nombres completos, lugares, oficios o cambios de casa). No hagas preguntas aleatorias ni saltes de época sin cerrar la actual.`,
            hasExplicitFocus
              ? `Céntrate ahora en "${targetStage}" aunque la respuesta anterior tratara de otra época.`
              : `Si en la última respuesta contó un hecho sin indicar año o lugar, pregunta brevemente por ese dato antes de avanzar.`,
            `Responde EXCLUSIVAMENTE en JSON válido con esta forma exacta: {"category":"...","question":"...","reason":"..."}`,
            `Reglas: "category" debe ser una de: ${STAGE_SEQUENCE.join(', ')}. "question" entre 18 y 165 caracteres. "reason" frase corta de máximo 8 palabras.`
          ].join('\n');

          const userPrompt = [
            `Sesión ${sessionNumber}, pregunta ${stepInSession} de ${sessionSize}.`,
            hasExplicitFocus
              ? `Período elegido manualmente por el usuario: ${targetStage}.`
              : `Etapa cronológica automática actual: ${targetStage}.`,
            `Etapas ya con algún dato: ${kb.coveredCats.join(', ') || 'Ninguna aún'}.`,
            `Personas/nombres ya mencionados: ${kb.entities.join(', ') || 'Ninguno aún'}.`,
            lastAnswer ? `ÚLTIMA PREGUNTA: ${lastQuestion}\nÚLTIMA RESPUESTA: ${lastAnswer.slice(0, 600)}` : `Aún no hay respuesta en este turno; haz una pregunta de datos sobre la etapa "${targetStage}".`,
            `PREGUNTAS YA HECHAS (NO REPETIR):\n${askedRecent.map(q => `- ${q}`).join('\n') || '- Ninguna'}`,
            `BASE DE CONOCIMIENTO ACUMULADA:\n${kb.compactDigest}`
          ].join('\n\n');

          try {
            const raw = await requestGemini({
              contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
              systemInstructionText: systemPrompt,
              model: state.config.geminiModel,
              apiKey: state.config.geminiKey,
              timeoutMs: 9000,
              signal,
              responseMimeType: 'application/json'
            });
            const parsed = parseStrictJsonFromText(raw);
            const qText = typeof parsed?.question === 'string' ? parsed.question.trim() : '';
            if (qText.length >= 12 && qText.length <= 220 && !isQuestionDuplicate(qText, askedSet)) {
              const cat = hasExplicitFocus
                ? targetStage
                : (STAGE_SEQUENCE.includes(parsed.category) ? parsed.category : targetStage);
              return {
                category: cat,
                text: qText,
                adaptive: true,
                reason: typeof parsed.reason === 'string' && parsed.reason.trim()
                  ? parsed.reason.trim().slice(0, 80)
                  : (hasExplicitFocus ? `Período elegido: ${cat}` : `Etapa ${cat} (Gemini)`)
              };
            }
          } catch (err) {
            // Respaldo instantáneo al motor local sin interrumpir la entrevista
          }
          return planLocalNextQuestion({ lastAnswer, lastQuestion, focusTopic, askedSet });
        }

        return { isGeminiReady, isQuestionDuplicate, analyzeKnowledgeBase, planLocalNextQuestion, generateNextQuestion };
      })();

      // Controlador modular del Dashboard Temporal: Línea de Vida
      timelineController = (() => {
        const tlStatCount = document.getElementById('tlStatCount');
        const tlStatSpan = document.getElementById('tlStatSpan');
        const tlStatEras = document.getElementById('tlStatEras');
        const tlEraFilters = document.getElementById('timelineEraFilters');
        const tlList = document.getElementById('timelineList');
        const syncTimelineBtn = document.getElementById('syncTimelineBtn');
        const toggleAddEventBtn = document.getElementById('toggleAddEventBtn');
        const timelineFormCard = document.getElementById('timelineFormCard');
        const tlFormTitle = document.getElementById('tlFormTitle');
        const tlEditId = document.getElementById('tlEditId');
        const tlTitleInput = document.getElementById('tlTitleInput');
        const tlYearInput = document.getElementById('tlYearInput');
        const tlEraSelect = document.getElementById('tlEraSelect');
        const tlIconPicker = document.getElementById('tlIconPicker');
        const tlSummaryInput = document.getElementById('tlSummaryInput');
        const saveTlEventBtn = document.getElementById('saveTlEventBtn');
        const cancelTlEventBtn = document.getElementById('cancelTlEventBtn');

        let activeEraFilter = 'Todas';
        let selectedIcon = 'familia';
        let syncingAll = false;

        const DECADE_MAP = [
          { re: /\b(?:anos|los)\s+(?:20|veinte)\b/, year: 1925, label: 'Años 20' },
          { re: /\b(?:anos|los)\s+(?:30|treinta)\b/, year: 1935, label: 'Años 30' },
          { re: /\b(?:anos|los)\s+(?:40|cuarenta)\b/, year: 1945, label: 'Años 40' },
          { re: /\b(?:anos|los)\s+(?:50|cincuenta)\b/, year: 1955, label: 'Años 50' },
          { re: /\b(?:anos|los)\s+(?:60|sesenta)\b/, year: 1965, label: 'Años 60' },
          { re: /\b(?:anos|los)\s+(?:70|setenta)\b/, year: 1975, label: 'Años 70' },
          { re: /\b(?:anos|los)\s+(?:80|ochenta)\b/, year: 1985, label: 'Años 80' },
          { re: /\b(?:anos|los)\s+(?:90|noventa)\b/, year: 1995, label: 'Años 90' }
        ];

        function inferIconFromText(normText, category) {
          if (/\b(boda|novio|novia|casamos|casarse|enamor|pareja|matrimonio|amor)\b/.test(normText)) return 'amor';
          if (/\b(naci|nacimiento|pueblo|origen|tierra|cuna|bautiz)\b/.test(normText)) return 'nacimiento';
          if (/\b(colegio|escuela|instituto|universidad|maestra|maestro|estudi|gradu)\b/.test(normText)) return 'estudios';
          if (/\b(hijos|hija|hijo|nieto|nieta|familia|abuela|abuelo|madre|padre|herman|navidad)\b/.test(normText)) return 'familia';
          if (/\b(casa|piso|mudanza|mude|hogar|barrio|llaves|salon)\b/.test(normText)) return 'hogar';
          if (/\b(trabaj|oficio|empresa|jefe|taller|fabrica|tienda|empleo|jubila)\b/.test(normText)) return 'trabajo';
          if (/\b(viaj|playa|verano|tren|avion|vacacion|maleta|excursion|extranjero)\b/.test(normText)) return 'viaje';
          if (/\b(receta|cocin|plato|guiso|croqueta|postre|comer|paella|horno)\b/.test(normText)) return 'cocina';
          if (/\b(musica|cancion|baile|fiesta|pelicula|cantar|radio|guitarra)\b/.test(normText)) return 'musica';
          if (/\b(logr|orgull|super|premio|dificil|fuerte|aprendi|esfuerzo)\b/.test(normText)) return 'logro';
          if (/\b(consejo|legado|recordar|frase|refran|futuro|herencia|mensaje)\b/.test(normText)) return 'legado';
          if (/\b(infancia|nina|nino|pequena|pequeno|jugar|jugabamos|muneca|patio)\b/.test(normText)) return 'infancia';

          const catNorm = normalizeText(category || '');
          if (catNorm.includes('identidad')) return 'nacimiento';
          if (catNorm.includes('infancia')) return 'infancia';
          if (catNorm.includes('familia')) return 'familia';
          if (catNorm.includes('cocina')) return 'cocina';
          if (catNorm.includes('trabajo')) return 'trabajo';
          if (catNorm.includes('amor')) return 'amor';
          if (catNorm.includes('viaje')) return 'viaje';
          if (catNorm.includes('hogar')) return 'hogar';
          if (catNorm.includes('gustos')) return 'musica';
          if (catNorm.includes('superacion')) return 'logro';
          return 'legado';
        }

        function inferEraFromText(normText, category, year) {
          const catNorm = normalizeText(category || '');
          if (catNorm.includes('identidad') || catNorm.includes('infancia') || /\b(naci|nina|nino|pequena|pequeno|colegio|escuela|infancia)\b/.test(normText)) {
            return 'Infancia';
          }
          if (/\b(boda|novio|novia|juventud|joven|primer trabajo|universidad|casamos)\b/.test(normText) || catNorm.includes('juventud') || catNorm.includes('amor')) {
            return 'Juventud';
          }
          if (/\b(hijos|mudanza|empresa|hipoteca|crianza)\b/.test(normText) || catNorm.includes('trabajo') || catNorm.includes('hogar') || catNorm.includes('viaje')) {
            return 'Adultez';
          }
          if (/\b(nieto|nieta|jubila|hoy en dia|ahora|actualmente)\b/.test(normText)) {
            return 'Madurez';
          }
          if (catNorm.includes('frases') || catNorm.includes('consejos') || catNorm.includes('legado') || catNorm.includes('cocina') || catNorm.includes('humor')) {
            return year ? 'Adultez' : 'Atemporal';
          }
          return year ? 'Adultez' : 'Atemporal';
        }

        function extractLocalMilestone(answerObj) {
          const raw = String(answerObj.answer || '').trim();
          const norm = normalizeText(`${answerObj.category} ${answerObj.question} ${raw}`);
          const icon = inferIconFromText(norm, answerObj.category);

          let year = null;
          let dateLabel = '';
          const yearMatch = raw.match(/\b(19[1-9]\d|20[0-3]\d)\b/);
          if (yearMatch) {
            year = Number(yearMatch[1]);
            dateLabel = String(year);
          } else {
            const dec = DECADE_MAP.find(d => d.re.test(norm));
            if (dec) {
              year = dec.year;
              dateLabel = dec.label;
            }
          }

          const era = inferEraFromText(norm, answerObj.category, year);
          if (!dateLabel) dateLabel = era;

          const firstClause = raw.split(/(?<=[.!?])\s+|\n/)[0].trim().replace(/[.!?]+$/, '');
          const title = firstClause.length >= 10
            ? (firstClause.length > 68 ? `${firstClause.slice(0, 65).trim()}...` : firstClause)
            : `${EVENT_ICON_TYPES[icon].label}: ${answerObj.category}`;

          const summary = raw.length > 220 ? `${raw.slice(0, 217).trim()}...` : raw;

          return {
            id: `ev_${answerObj.id}_0`,
            title,
            year,
            era,
            dateLabel,
            icon,
            summary,
            sourceAnswerId: answerObj.id,
            source: 'local',
            createdAt: new Date().toISOString()
          };
        }

        async function extractAiMilestones(answerObj) {
          if (!adaptiveInterviewEngine?.isGeminiReady()) {
            return [extractLocalMilestone(answerObj)];
          }
          const iconKeys = Object.keys(EVENT_ICON_TYPES).join(', ');
          const systemPrompt = [
            'Extrae entre 1 y 2 hitos vitales importantes explícitamente mencionados en el siguiente recuerdo familiar en español.',
            'REGLA ESTRICTA: NUNCA inventes años ni hechos. Si el año no aparece escrito en el texto, pon "year": null.',
            `Devuelve EXCLUSIVAMENTE un array JSON válido con objetos: [{"title":"...","year":1972,"era":"Juventud","dateLabel":"1972","icon":"amor","summary":"..."}]`,
            `Valores permitidos para "era": ${TIMELINE_ERAS.join(', ')}.`,
            `Valores permitidos para "icon": ${iconKeys}.`,
            '"title" máximo 68 caracteres. "summary" máximo 200 caracteres en tercera o primera persona fiel al texto.'
          ].join('\n');

          const userPrompt = `Categoría: ${answerObj.category}\nPregunta: ${answerObj.question}\nRespuesta: ${String(answerObj.answer || '').slice(0, 1200)}`;
          try {
            const raw = await requestGemini({
              contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
              systemInstructionText: systemPrompt,
              model: state.config.geminiModel,
              apiKey: state.config.geminiKey,
              timeoutMs: 10000,
              responseMimeType: 'application/json'
            });
            const parsed = parseStrictJsonFromText(raw);
            if (Array.isArray(parsed) && parsed.length) {
              const valid = parsed
                .filter(it => it && typeof it.title === 'string' && it.title.trim())
                .slice(0, 2)
                .map((it, idx) => {
                  const rawYear = Number.isInteger(it.year) ? it.year : (typeof it.year === 'string' && /^\d{4}$/.test(it.year.trim()) ? Number(it.year.trim()) : null);
                  const year = rawYear !== null && rawYear >= 1900 && rawYear <= 2035 ? rawYear : null;
                  const era = TIMELINE_ERAS.includes(it.era) ? it.era : 'Atemporal';
                  const icon = Object.prototype.hasOwnProperty.call(EVENT_ICON_TYPES, it.icon) ? it.icon : inferIconFromText(normalizeText(it.title), answerObj.category);
                  return {
                    id: `ev_${answerObj.id}_${idx}`,
                    title: it.title.trim().slice(0, 68),
                    year,
                    era,
                    dateLabel: typeof it.dateLabel === 'string' && it.dateLabel.trim() ? it.dateLabel.trim().slice(0, 28) : (year ? String(year) : era),
                    icon,
                    summary: typeof it.summary === 'string' && it.summary.trim() ? it.summary.trim().slice(0, 220) : String(answerObj.answer || '').slice(0, 220),
                    sourceAnswerId: answerObj.id,
                    source: 'ai',
                    createdAt: new Date().toISOString()
                  };
                });
              if (valid.length) return valid;
            }
          } catch (err) {
            // Caída limpia al extractor local
          }
          return [extractLocalMilestone(answerObj)];
        }

        function upsertAutoMilestones(answerId, newEvents) {
          if (!Array.isArray(state.timelineEvents)) state.timelineEvents = [];
          const kept = state.timelineEvents.filter(ev => ev.source === 'manual' || ev.sourceAnswerId !== answerId);
          state.timelineEvents = [...kept, ...newEvents];
          saveState();
          render();
        }

        function syncAnswer(answerObj) {
          if (!answerObj || !answerObj.id) return;
          const localEv = extractLocalMilestone(answerObj);
          upsertAutoMilestones(answerObj.id, [localEv]);
          if (adaptiveInterviewEngine?.isGeminiReady()) {
            extractAiMilestones(answerObj).then(aiEvents => {
              // Solo actualizar si el recuerdo sigue existiendo
              if (state.answers.some(a => a.id === answerObj.id)) {
                upsertAutoMilestones(answerObj.id, aiEvents);
              }
            }).catch(() => {});
          }
        }

        async function syncAllAnswers() {
          if (syncingAll) return;
          if (!state.answers.length) {
            toast('Aún no hay recuerdos que sincronizar');
            return;
          }
          syncingAll = true;
          syncTimelineBtn.disabled = true;
          setButtonWithIcon(syncTimelineBtn, 'ic-refresh', 'dt-sky', 'Sincronizando...');
          let count = 0;
          try {
            for (const ans of state.answers) {
              const hasManual = (state.timelineEvents || []).some(ev => ev.source === 'manual' && ev.sourceAnswerId === ans.id);
              if (hasManual) continue;
              const events = await extractAiMilestones(ans);
              if (state.answers.some(a => a.id === ans.id)) {
                upsertAutoMilestones(ans.id, events);
                count += events.length;
              }
            }
            toast(`Línea de Vida actualizada (${count} hitos sincronizados)`);
          } catch (err) {
            toast('No se pudieron sincronizar todos los recuerdos');
          } finally {
            syncingAll = false;
            syncTimelineBtn.disabled = false;
            setButtonWithIcon(syncTimelineBtn, 'ic-refresh', 'dt-sky', 'Sincronizar con recuerdos');
          }
        }

        function ensureBackfill() {
          if (!Array.isArray(state.timelineEvents)) state.timelineEvents = [];
          const existingSources = new Set(state.timelineEvents.map(ev => ev.sourceAnswerId).filter(Boolean));
          let added = 0;
          state.answers.forEach(a => {
            if (!existingSources.has(a.id)) {
              state.timelineEvents.push(extractLocalMilestone(a));
              added++;
            }
          });
          if (added > 0) saveState();
        }

        function computeTimelineSortKey(ev, minYear) {
          if (ev.era === 'Atemporal' && !Number.isInteger(ev.year)) return 999999;
          if (Number.isInteger(ev.year)) return ev.year * 100;
          const base = minYear || 1955;
          if (ev.era === 'Infancia') return base * 100 + 10;
          if (ev.era === 'Juventud') return (base + 18) * 100 + 10;
          if (ev.era === 'Adultez') return (base + 32) * 100 + 10;
          if (ev.era === 'Madurez') return (base + 55) * 100 + 10;
          return 999999;
        }

        function stopSpeech() {
          if ('speechSynthesis' in window) {
            try { window.speechSynthesis.cancel(); } catch (e) {}
          }
        }

        function speakMilestone(ev) {
          if (!('speechSynthesis' in window)) {
            toast('Tu navegador no admite lectura por voz');
            return;
          }
          stopSpeech();
          const u = new SpeechSynthesisUtterance(`${ev.dateLabel || ev.era}. ${ev.title}. ${ev.summary}`);
          u.lang = 'es-ES';
          u.rate = 0.94;
          try { window.speechSynthesis.speak(u); } catch (e) {}
        }

        function renderIconPicker() {
          if (!tlIconPicker) return;
          tlIconPicker.replaceChildren();
          Object.entries(EVENT_ICON_TYPES).forEach(([key, meta]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'icon-pick-btn';
            btn.setAttribute('aria-pressed', String(selectedIcon === key));
            btn.appendChild(makeDuotoneIcon(meta.icon, meta.dtClass));
            const lbl = document.createElement('span');
            lbl.textContent = meta.label;
            btn.appendChild(lbl);
            btn.addEventListener('click', () => {
              selectedIcon = key;
              renderIconPicker();
            });
            tlIconPicker.appendChild(btn);
          });
        }

        function openFormForCreate() {
          tlEditId.value = '';
          tlFormTitle.replaceChildren(makeDuotoneIcon('ic-sparkle', 'dt-violet'), document.createTextNode(' Nuevo hito vital'));
          tlTitleInput.value = '';
          tlYearInput.value = '';
          tlEraSelect.value = 'Juventud';
          selectedIcon = 'familia';
          tlSummaryInput.value = '';
          renderIconPicker();
          timelineFormCard.hidden = false;
          tlTitleInput.focus();
        }

        function openFormForEdit(ev) {
          tlEditId.value = ev.id;
          tlFormTitle.replaceChildren(makeDuotoneIcon('ic-edit', 'dt-violet'), document.createTextNode(' Editar hito vital'));
          tlTitleInput.value = ev.title;
          tlYearInput.value = Number.isInteger(ev.year) ? String(ev.year) : '';
          tlEraSelect.value = TIMELINE_ERAS.includes(ev.era) ? ev.era : 'Atemporal';
          selectedIcon = Object.prototype.hasOwnProperty.call(EVENT_ICON_TYPES, ev.icon) ? ev.icon : 'legado';
          tlSummaryInput.value = ev.summary || '';
          renderIconPicker();
          timelineFormCard.hidden = false;
          tlTitleInput.focus();
        }

        function closeForm() {
          timelineFormCard.hidden = true;
          tlEditId.value = '';
        }

        function saveFormEvent() {
          const title = tlTitleInput.value.trim();
          if (!title) {
            toast('Escribe un título para el hito');
            tlTitleInput.focus();
            return;
          }
          const rawYearStr = tlYearInput.value.trim();
          let year = null;
          if (rawYearStr) {
            const parsed = Number(rawYearStr);
            if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2035) {
              toast('El año debe estar entre 1900 y 2035');
              tlYearInput.focus();
              return;
            }
            year = parsed;
          }
          const era = TIMELINE_ERAS.includes(tlEraSelect.value) ? tlEraSelect.value : 'Atemporal';
          const summary = tlSummaryInput.value.trim().slice(0, 320);
          const editId = tlEditId.value;
          if (!Array.isArray(state.timelineEvents)) state.timelineEvents = [];

          if (editId) {
            const idx = state.timelineEvents.findIndex(ev => ev.id === editId);
            if (idx >= 0) {
              state.timelineEvents[idx] = {
                ...state.timelineEvents[idx],
                title: title.slice(0, 90),
                year,
                era,
                dateLabel: year ? String(year) : era,
                icon: selectedIcon,
                summary,
                source: 'manual'
              };
            }
          } else {
            state.timelineEvents.push({
              id: `evm_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
              title: title.slice(0, 90),
              year,
              era,
              dateLabel: year ? String(year) : era,
              icon: selectedIcon,
              summary,
              sourceAnswerId: null,
              source: 'manual',
              createdAt: new Date().toISOString()
            });
          }

          saveState();
          closeForm();
          render();
          toast(editId ? 'Hito actualizado ✨' : '¡Nuevo hito añadido a la Línea de Vida!');
        }

        function deleteEvent(id) {
          state.timelineEvents = (state.timelineEvents || []).filter(ev => ev.id !== id);
          saveState();
          render();
          toast('Hito eliminado');
        }

        function renderFilters() {
          if (!tlEraFilters) return;
          tlEraFilters.replaceChildren();
          const allOptions = ['Todas', ...TIMELINE_ERAS];
          allOptions.forEach(era => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pill';
            btn.setAttribute('aria-pressed', String(activeEraFilter === era));
            btn.textContent = era;
            btn.addEventListener('click', () => {
              activeEraFilter = era;
              render();
            });
            tlEraFilters.appendChild(btn);
          });
        }

        function render() {
          if (!tlList) return;
          const allEvents = Array.isArray(state.timelineEvents) ? state.timelineEvents : [];
          const years = allEvents.map(ev => ev.year).filter(y => Number.isInteger(y));
          const minYear = years.length ? Math.min(...years) : null;
          const maxYear = years.length ? Math.max(...years) : null;
          const coveredEras = new Set(allEvents.map(ev => ev.era));

          tlStatCount.textContent = String(allEvents.length);
          tlStatSpan.textContent = years.length ? (minYear === maxYear ? String(minYear) : `${minYear}–${maxYear}`) : 'Por etapas';
          tlStatEras.textContent = `${coveredEras.size}/${TIMELINE_ERAS.length}`;

          renderFilters();

          const filtered = allEvents
            .filter(ev => activeEraFilter === 'Todas' || ev.era === activeEraFilter)
            .slice()
            .sort((a, b) => {
              const diff = computeTimelineSortKey(a, minYear) - computeTimelineSortKey(b, minYear);
              if (diff !== 0) return diff;
              return (ERA_ORDER[a.era] ?? 4) - (ERA_ORDER[b.era] ?? 4);
            });

          tlList.replaceChildren();
          if (!filtered.length) {
            tlList.classList.add('is-empty');
            const empty = document.createElement('p');
            empty.className = 'empty';
            empty.textContent = allEvents.length
              ? `Aún no hay hitos en la etapa "${activeEraFilter}".`
              : 'Todavía no hay hitos en la Línea de Vida. Empieza la entrevista o pulsa "Añadir hito".';
            tlList.appendChild(empty);
            return;
          }

          tlList.classList.remove('is-empty');
          filtered.forEach(ev => {
            const meta = EVENT_ICON_TYPES[ev.icon] || EVENT_ICON_TYPES.legado;
            const item = document.createElement('article');
            item.className = 'timeline-item';

            const node = document.createElement('div');
            node.className = `timeline-node ${meta.dtClass}`;
            node.setAttribute('aria-hidden', 'true');
            node.appendChild(makeDuotoneIcon(meta.icon, meta.dtClass, 'ico-lg'));

            const card = document.createElement('div');
            card.className = 'timeline-card';

            const head = document.createElement('div');
            head.className = 'timeline-card-head';

            const badges = document.createElement('div');
            badges.className = 'timeline-badges';

            const dateBadge = document.createElement('span');
            dateBadge.className = 'badge badge-violet';
            dateBadge.textContent = ev.dateLabel || (ev.year ? String(ev.year) : ev.era);
            badges.appendChild(dateBadge);

            const typeBadge = document.createElement('span');
            typeBadge.className = `badge ${meta.badgeClass}`;
            typeBadge.textContent = meta.label;
            badges.appendChild(typeBadge);

            const srcBadge = document.createElement('span');
            srcBadge.className = 'badge badge-sky';
            srcBadge.textContent = ev.source === 'ai' ? 'Gemini' : (ev.source === 'manual' ? 'Manual' : 'Local');
            badges.appendChild(srcBadge);

            const actions = document.createElement('div');
            actions.className = 'timeline-actions';

            const speakBtn = document.createElement('button');
            speakBtn.type = 'button';
            speakBtn.className = 'icon-btn';
            speakBtn.setAttribute('aria-label', `Escuchar hito ${ev.title}`);
            speakBtn.appendChild(makeDuotoneIcon('ic-sound', 'dt-sky'));
            speakBtn.addEventListener('click', () => speakMilestone(ev));

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'icon-btn';
            editBtn.setAttribute('aria-label', `Editar hito ${ev.title}`);
            editBtn.appendChild(makeDuotoneIcon('ic-edit', 'dt-violet'));
            editBtn.addEventListener('click', () => openFormForEdit(ev));

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'icon-btn del-btn';
            delBtn.setAttribute('aria-label', `Eliminar hito ${ev.title}`);
            delBtn.appendChild(makeDuotoneIcon('ic-trash', 'dt-rose'));
            delBtn.addEventListener('click', () => deleteEvent(ev.id));

            actions.appendChild(speakBtn);
            actions.appendChild(editBtn);
            actions.appendChild(delBtn);

            head.appendChild(badges);
            head.appendChild(actions);

            const titleEl = document.createElement('h3');
            titleEl.className = 'timeline-card-title';
            titleEl.textContent = ev.title;

            card.appendChild(head);
            card.appendChild(titleEl);

            if (ev.summary) {
              const sumEl = document.createElement('p');
              sumEl.className = 'timeline-card-summary';
              sumEl.textContent = ev.summary;
              card.appendChild(sumEl);
            }

            item.appendChild(node);
            item.appendChild(card);
            tlList.appendChild(item);
          });
        }

        if (syncTimelineBtn) syncTimelineBtn.addEventListener('click', syncAllAnswers);
        if (toggleAddEventBtn) toggleAddEventBtn.addEventListener('click', () => {
          if (timelineFormCard.hidden) openFormForCreate();
          else closeForm();
        });
        if (saveTlEventBtn) saveTlEventBtn.addEventListener('click', saveFormEvent);
        if (cancelTlEventBtn) cancelTlEventBtn.addEventListener('click', closeForm);

        return { render, syncAnswer, syncAllAnswers, ensureBackfill, stopSpeech };
      })();

      function handleVisibilityAndMotion() {
        syncAvatarLoop();
        model3dController?.syncLoops();
        memoryBgController.sync();
      }

      document.addEventListener('visibilitychange', handleVisibilityAndMotion);
      reducedMotionQuery.addEventListener?.('change', handleVisibilityAndMotion);

      // Limpieza de ciclo de vida al salir de la página
      window.addEventListener('pagehide', () => {
        stopAutoInterview(false);
        scanController?.stop();
        timelineController?.stopSpeech();
        stopVoiceAsk();
        stopCamera();
        cancelActiveSpeech();
        stopAvatarLoop();
        model3dController?.stopLoops();
        memoryBgController.stop();
        revokeAllBlobUrls();
      });

      // Arranque inicial
      timelineController?.ensureBackfill();
      renderProfile();
      renderConfig();
      renderInterview();
      renderAnswers();
      timelineController?.render();
      renderVideos();
      renderStageMedia();
      addMsg(WELCOME_CHAT, 'bot');
      memoryBgController.sync();
      hydrateVideos();
      scanController?.hydrate();
      model3dController?.hydrate();
      refreshMediaPermissionsUI();
      startCamera({ preload: true });
    })();
