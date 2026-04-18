import { Button, Text } from '@gravity-ui/uikit';

import styles from './HomePage.module.css';

export const HomePage = () => {
    return (
        <main className={styles.root}>
            <Text variant="display-2" as="h1">
                Поликлиника — онлайн-запись
            </Text>
            <Text variant="body-2" color="secondary">
                Запишитесь к нужному специалисту в пару кликов.
            </Text>
            <Button view="action" size="l">
                Записаться к врачу
            </Button>
        </main>
    );
};
