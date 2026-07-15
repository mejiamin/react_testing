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
| 1 | **Базовый рендеринг и запросы** | `render`, `screen`, `getBy/queryBy/findBy` | `components/greeting/Greeting.*` |
| 2 | **Пользовательские взаимодействия** | `userEvent`, клики, состояние | `components/counter/Counter.*` |
| 3 | **👉 Асинхронность и моки** | `findBy`, `waitFor`, `jest.mock`, `fetch` | `components/userProfile/UserProfile.*` |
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

## Установка устаноавлена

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

## Урок 3: Асинхронность и моки

**Файлы:** `UserProfile.tsx`, `UserProfile.module.css`, `UserProfile.test.tsx`

Компонент загружает данные через `fetch` и проходит через состояния
`loading → success/error`. Тут разбираются два инструмента:

**1. `findBy*` — ждём появления элемента:**

```tsx
const name = await screen.findByText('Иван Петров');
```

**2. Мокирование `fetch`,** чтобы тест не делал реальных сетевых запросов:

```tsx
beforeEach(() => {
  global.fetch = jest.fn();
});

test('успешная загрузка', async () => {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({ 
      id: 1, name: 'Иван Петров', email: 'ivan@example.com' 
    }),
  });

  render(<UserProfile userId={1} />);
  expect(await screen.findByText('Иван Петров')).toBeInTheDocument();
});
```

Для более сложных случаев (моки целых модулей/API-слоя) используется
`jest.mock('./api')` — в файле `UserProfile.tsx` функция `fetchUser`
специально вынесена отдельно, чтобы её было удобно подменять таким способом
в реальном проекте.

`waitFor` — более низкоуровневая альтернатива `findBy*`: повторяет переданный
колбэк, пока он не перестанет бросать ошибку (или не истечёт таймаут).
Используйте `findBy*`, когда ждёте один элемент, и `waitFor`, когда нужно
проверить что-то более сложное (несколько ассертов, вызов мока и т.п.).

---

### 1 Шаг: UserProfile.tsx

**`src/components/userProfile/UserProfile.tsx`**

```tsx
import { useEffect, useState } from 'react';
import styles from './UserProfile.module.css';

export interface User {
  id: number;
  name: string;
  email: string;
}

// В реальном проекте это был бы отдельный api-модуль (api/users.ts).
// Вынесено отдельно специально, чтобы в тестах его было удобно мокать
// через jest.mock('./api').
export const fetchUser = async (id: number): Promise<User> => {
  const response = await fetch(`/api/users/${id}`);
  if (!response.ok) {
    throw new Error('Не удалось загрузить пользователя');
  }
  return response.json();
}

interface UserProfileProps {
  userId: number;
}

export const UserProfile = ({ userId }: UserProfileProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = 
    useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchUser(userId)
      .then((data) => {
        if (!cancelled) {
          setUser(data);
          setStatus('success');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (status === 'loading') {
    return <p className={styles.message}>Загрузка...</p>;
  }

  if (status === 'error') {
    return <p className={styles.error}>Ошибка загрузки профиля</p>;
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.name}>{user!.name}</h2>
      <p className={styles.email}>{user!.email}</p>
    </div>
  );
}
```

---

### 2 Шаг: UserProfile.test.tsx

**`src/components/userProfile/UserProfile.test.tsx`**

```tsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { UserProfile } from './UserProfile';

describe('Урок 3: UserProfile — асинхронность и моки', () => {
  // Подменяем глобальный fetch перед каждым тестом и
  // восстанавливаем после, чтобы тесты не влияли друг на друга.
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('показывает "Загрузка..." до получения ответа', () => {
    // никогда не резолвится
    (global.fetch as jest.Mock).mockReturnValue(new Promise(() => {}));

    render(<UserProfile userId={1} />);

    expect(screen.getByText('Загрузка...')).toBeInTheDocument();
  });

  test('показывает данные пользователя после успешной загрузки', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ 
        id: 1, name: 'Иван Петров', email: 'ivan@example.com'
      }),
    });

    render(<UserProfile userId={1} />);

    // findBy* = getBy* + ожидание (использует waitFor внутри).
    // Идеально подходит для элементов, которые появляются асинхронно.
    const name = await screen.findByText('Иван Петров');
    expect(name).toBeInTheDocument();
    expect(screen.getByText('ivan@example.com')).toBeInTheDocument();
  });

  test('показывает ошибку, если запрос не удался', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false });

    render(<UserProfile userId={1} />);

    // waitFor — низкоуровневая альтернатива findBy*: ждём,
    // пока переданная функция перестанет выбрасывать ошибку.
    await waitFor(() => {
      expect(screen.getByText('Ошибка загрузки профиля')).toBeInTheDocument();
    });
  });

  test('делает запрос с правильным userId', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 42, name: 'Тест', email: 'test@example.com' }),
    });

    render(<UserProfile userId={42} />);
    await screen.findByText('Тест');

    expect(global.fetch).toHaveBeenCalledWith('/api/users/42');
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
