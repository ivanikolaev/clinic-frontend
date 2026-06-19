import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { settings as dateSettings } from '@gravity-ui/date-utils';

import App from '@/app/App';

import '@gravity-ui/uikit/styles/fonts.css';
import '@gravity-ui/uikit/styles/styles.css';
import '@/styles.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Root element #root not found in index.html');
}

const enableMockingInDev = async (): Promise<void> => {
    if (!import.meta.env.DEV) {
        return;
    }
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
};

const bootstrap = async (): Promise<void> => {
    await dateSettings.loadLocale('ru');
    dateSettings.setLocale('ru');
    await enableMockingInDev();
};

void bootstrap().then(() => {
    createRoot(rootElement).render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
});
