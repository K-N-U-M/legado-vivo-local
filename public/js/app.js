import { storageService } from './services/storage.js';
import { toast } from './utils/dom.js';

const STATE_KEY_LOCAL = 'legado_vivo_local_state_v1';

async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return false;
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

async function bootstrap() {
  registerServiceWorker();
  await requestPersistentStorage();

  const health = await storageService.checkHealth();
  if (health?.ok) {
    const diskState = await storageService.loadState();
    if (diskState && typeof diskState === 'object') {
      try {
        localStorage.setItem('legado_vivo_v3', JSON.stringify(diskState));
      } catch {}
    }

    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (key, value) => {
      origSetItem(key, value);
      if (key === 'legado_vivo_v3') {
        try {
          storageService.saveState(JSON.parse(value));
        } catch {}
      }
      if (key === STATE_KEY_LOCAL) {
        try {
          storageService.saveState(JSON.parse(value));
        } catch {}
      }
    };
  }

  await import('./legacy-app.js');

  if (health?.ok) {
    toast('Modo local seguro activo: permisos y datos en tu equipo');
  }
}

bootstrap();
