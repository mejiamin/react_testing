import { useState } from 'react';
import styles from './Counter.module.css';

interface CounterProps {
  initial?: number;
  step?: number;
}

export const Counter = ({ initial = 0, step = 1 }: CounterProps) => {
  const [count, setCount] = useState(initial);

  return (
    <div className={styles.wrapper} data-testid="counter">
      <button
        className={styles.iconButton}
        type="button"
        aria-label="Уменьшить"
        onClick={() => setCount((c) => c - step)}
      >
        −
      </button>

      <span className={styles.value} aria-live="polite">
        {count}
      </span>

      <button
        className={styles.iconButton}
        type="button"
        aria-label="Увеличить"
        onClick={() => setCount((c) => c + step)}
      >
        +
      </button>

      <button
        className={styles.reset}
        type="button"
        onClick={() => setCount(initial)}
        disabled={count === initial}
      >
        Сбросить
      </button>
    </div>
  );
}
