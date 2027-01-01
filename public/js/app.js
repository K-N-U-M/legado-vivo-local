import { storageService } from './services/storage.js';
import { toast } from './utils/dom.js';

const STATE_KEY_LOCAL = 'legado_vivo_local_state_v1';

async function bootstrap() {
  const health = await storageService.checkHealth();
  if (health?.ok) {
    const diskState = await storageService.loadState();
    if (diskState && typeof diskState === 'object') {
      try {
        // Sincronizar la fuente local en disco antes de arrancar la UI
        localStorage.setItem('legado_vivo_v3', JSON.stringify(diskState));
      } catch {}
    }

    // Espejo automático de cada guardado hacia ./data/state.json sin claves secretas
    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (key, value) => {
      origSetItem(key, value);
      if (key === 'legado_vivo_v3') {
        try {
          const parsed = JSON.parse(value);
          storageService.saveState(parsed);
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
