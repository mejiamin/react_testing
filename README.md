# Тестирование React-компонентов: Jest + React Testing Library

Курс из **6 уроков**. Стек: React + Create React App + TypeScript + CSS Modules.
Каждый урок — это рабочий компонент (`.tsx`), его стили (`.module.css`) и файл
тестов (`.test.tsx`), которые лежат рядом в `src/*`.

CRA уже включает Jest и `@testing-library/react` "из коробки" — ничего
дополнительно настраивать не нужно, кроме `@testing-library/user-event`
(см. раздел [Установка](#установка) ниже).

## Содержание

| № | Урок | Тема | Файлы |
|---|------|------|-------|
| 1 | **👉 Базовый рендеринг и запросы** | `render`, `screen`, `getBy/queryBy/findBy` | `components/greeting/Greeting.*` |
| 2 | **Пользовательские взаимодействия** | `userEvent`, клики, состояние | `components/counter/Counter.*` |
| 3 | **Асинхронность и моки** | `findBy`, `waitFor`, `jest.mock`, `fetch` | `components/userProfile/UserProfile.*` |
| 4 | **Формы и валидация** | контролируемые поля, `jest.fn()` | `components/loginForm/LoginForm.*` |
| 5 | **Context и кастомные хуки** | `Provider`, `wrapper`, `renderHook` | `components/theme/Theme*` |
| 6 | **Снэпшоты и best practices** | `toMatchSnapshot`, приоритет запросов | `components/card/Card.*` |

---

## 🚀 Быстрый старт

### Установка зависимостей
```bash
npm install
```

### Запуск в режиме разработки
```bash
npm start
```

---

## Установка (устаноавлена!)

В проекте, где уже есть CRA + TypeScript, дополнительно нужен только
`user-event` (рендер и матчеры `jest-dom` в CRA уже подключены через
`src/setupTests.ts`):

```bash
npm install --save-dev @testing-library/user-event
```

Запуск всех тестов:

```bash
npm test                 # интерактивный watch-режим (стандарт CRA)
npm test -- --watchAll=false   # один прогон, как в CI
npm test -- --coverage   # с отчётом о покрытии
```

---

## Урок 2: Пользовательские взаимодействия

**Файлы:** `Counter.tsx`, `Counter.module.css`, `Counter.test.tsx`

Здесь добавляется кликабельный счётчик и библиотека `@testing-library/user-event`,
которая имитирует поведение реального пользователя точнее, чем низкоуровневый
`fireEvent` (правильная последовательность событий `pointerdown` → `mouseup` →
`click`, фокус и т.д.).

```tsx
const user = userEvent.setup();          // создаём "сессию" пользователя
render(<Counter />);

await user.click(screen.getByRole('button', { name: 'Увеличить' })); // клик
expect(screen.getByText('1')).toBeInTheDocument();
```

Важно: методы `user-event` **асинхронные** — всегда ставьте `await`.

Также в уроке показано, как проверять `disabled`-состояние через матчеры
`jest-dom`: `toBeDisabled()` / `toBeEnabled()`.

---

### 1 Шаг: Counter.tsx

**`src/components/counter/Counter.tsx`**

```tsx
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
```

---

### 2 Шаг: Counter.test.tsx

**`src/components/counter/Counter.test.tsx`**

```tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';

describe('Урок 2: Counter — userEvent', () => {
  test('увеличивает счётчик по клику', async () => {
    // setup() из user-event v14 настраивает имитацию реального
    // пользователя точнее, чем fireEvent (события focus, pointer и т.д.)
    const user = userEvent.setup();
    render(<Counter />);

    const incButton = screen.getByRole('button', { name: 'Увеличить' });

    await user.click(incButton);
    await user.click(incButton);

    expect(screen.getByText('2')).toBeInTheDocument();
  });

  test('уменьшает счётчик с заданным шагом', async () => {
    const user = userEvent.setup();
    render(<Counter initial={10} step={5} />);

    await user.click(screen.getByRole('button', { name: 'Уменьшить' }));

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  test('кнопка "Сбросить" неактивна, пока значение не изменилось', async () => {
    const user = userEvent.setup();
    render(<Counter initial={3} />);

    const resetButton = screen.getByRole('button', { name: 'Сбросить' });
    expect(resetButton).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Увеличить' }));
    expect(resetButton).toBeEnabled();

    await user.click(resetButton);
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(resetButton).toBeDisabled();
  });
});

```

---

## Шпаргалка: частые матчеры `jest-dom`

```ts
toBeInTheDocument()
toBeVisible()
toBeDisabled() / toBeEnabled()
toHaveTextContent('текст')
toHaveAttribute('data-theme', 'dark')
toHaveBeenCalledWith(arg1, arg2)
toHaveBeenCalledTimes(n)
```
