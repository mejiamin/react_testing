import styles from './Greeting.module.css';

interface GreetingProps {
  /** Имя пользователя. Если не передано — компонент покажет состояние "гостя" */
  name?: string;
}

export const Greeting = ({ name }: GreetingProps) => {
  const isGuest = !name;

  return (
    <section className={styles.card} data-testid="greeting-card">
      <h1 className={styles.title}>
        {isGuest ? 'Здравствуйте, гость!' : `Привет, ${name}!`}
      </h1>
      <p className={styles.subtitle}>
        {isGuest
          ? 'Войдите, чтобы увидеть персональные рекомендации.'
          : 'Рады видеть вас снова.'}
      </p>
      <button className={styles.button} type="button">
        {isGuest ? 'Войти' : 'Перейти в профиль'}
      </button>
    </section>
  );
}
