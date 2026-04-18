import { Link } from 'react-router-dom';
import { Button, Text } from '@gravity-ui/uikit';

import styles from './NotFoundPage.module.css';

export const NotFoundPage = () => {
    return (
        <main className={styles.root}>
            <Text variant="display-2" as="h1">
                404
            </Text>
            <Text variant="body-2" color="secondary">
                Страница не найдена.
            </Text>
            <Button view="action" size="l">
                <Link to="/" className={styles.link}>
                    На главную
                </Link>
            </Button>
        </main>
    );
};
