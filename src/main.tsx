import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App from './App.tsx';
import './index.css';
import { applyInitialTheme } from './hooks/useTheme';
import { initI18n } from './i18n/i18n';

applyInitialTheme();

async function bootstrap() {
  await initI18n();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
      <Analytics />
      <SpeedInsights />
    </StrictMode>
  );
}

void bootstrap();
