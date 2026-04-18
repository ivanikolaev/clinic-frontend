import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Button, Text } from '@gravity-ui/uikit';

import styles from './ErrorPage.module.css';

export const ErrorPage = () => {
    const error = useRouteError();

    const errorMessage = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
          ? error.message
          : 'Неизвестная ошибка';

    const handleReload = () => {
        window.location.reload();
    };

    return (
        <main className={styles.root}>
            <Text variant="display-2" as="h1">
                Что-то пошло не так
            </Text>
            <Text variant="body-2" color="secondary">
                {errorMessage}
            </Text>
            <Button view="action" size="l" onClick={handleReload}>
                Перезагрузить страницу
            </Button>
        </main>
    );
};
