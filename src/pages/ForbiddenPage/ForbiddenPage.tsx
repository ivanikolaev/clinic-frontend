import { Link } from 'react-router-dom';
import { Button, Text } from '@gravity-ui/uikit';

import styles from './ForbiddenPage.module.css';

export const ForbiddenPage = () => {
    return (
        <main className={styles.root}>
            <Text variant="display-2" as="h1">
                403
            </Text>
            <Text variant="body-2" color="secondary">
                У вас нет доступа к этой странице.
            </Text>
            <Button view="action" size="l">
                <Link to="/" className={styles.link}>
                    На главную
                </Link>
            </Button>
        </main>
    );
};
