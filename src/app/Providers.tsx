import type { PropsWithChildren } from 'react';
import { Provider as StoreProvider } from 'react-redux';
import {
    ThemeProvider,
    Toaster,
    ToasterComponent,
    ToasterProvider,
} from '@gravity-ui/uikit';

import { store } from '@/store/store';

const toaster = new Toaster();

export const Providers = ({ children }: PropsWithChildren) => {
    return (
        <StoreProvider store={store}>
            <ThemeProvider theme="light">
                <ToasterProvider toaster={toaster}>
                    {children}
                    <ToasterComponent />
                </ToasterProvider>
            </ThemeProvider>
        </StoreProvider>
    );
};
