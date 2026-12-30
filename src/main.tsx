import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/latin-500.css'; import '@fontsource/baloo-2/latin-700.css'; import '@fontsource/baloo-2/latin-800.css';
import './styles/app.css';
import './styles/shell.css';
import { App } from './app/App';
import { loadSave } from './storage/state';
void loadSave().finally(() => createRoot(document.getElementById('root')!).render(<App />));
if ('serviceWorker' in navigator && import.meta.env.PROD && isSecureContext) navigator.serviceWorker.register('./sw.js').catch(() => { /* z. B. in einer Vorschau ohne Offline-Modus */ });
