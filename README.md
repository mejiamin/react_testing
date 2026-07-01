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

## Урок 1: Базовый рендеринг и запросы

**Файлы:** `Greeting.tsx`, `Greeting.module.css`, `Greeting.test.tsx`

Компонент показывает разный текст в зависимости от пропа `name` —
удобная отправная точка, чтобы разобрать сам механизм теста.

Каждый тест RTL обычно состоит из трёх шагов:

```tsx
// 1. рендерим
render(<Greeting name="Анна" />);
// 2. находим
const heading = screen.getByRole('heading', { name: 'Привет, Анна!' });
// 3. проверяем
expect(heading).toBeInTheDocument();
```

Ключевая идея — **семейство запросов** `screen.getBy*`:

| Префикс | Когда использовать |
|---|---|
| `getBy...` | Элемент должен существовать сейчас. Бросает ошибку, если не найден. |
| `queryBy...` | Проверка **отсутствия** элемента — возвращает `null` вместо ошибки. |
| `findBy...` | Элемент появится асинхронно — возвращает Promise (см. урок 3). |

И сами селекторы, от предпочтительных к крайним:
`getByRole` → `getByLabelText` → `getByText` → `getByTestId`.
`getByRole` ближе всего к тому, что видит реальный пользователь и
screen-reader, поэтому он в приоритете.

---

### 1 Шаг: Greeting.tsx

**`src/components/greeting/Greeting.tsx`**

```tsx
import styles from './Greeting.module.css';

interface GreetingProps {
  /** Имя пользователя. Если не передано — 
   * компонент покажет состояние "гостя" */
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
```

---

### 2 Шаг: Greeting.test.tsx

**`src/components/greeting/Greeting.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import { Greeting } from './Greeting';

describe('Урок 1: Greeting — базовый рендеринг и запросы', () => {
  test('показывает приветствие гостя, если имя не передано', () => {
    render(<Greeting />);

    // getByRole — предпочтительный способ находить элементы:
    // он проверяет то, что реально видит пользователь и screen-reader.
    expect(
      screen.getByRole('heading', { name: /здравствуйте, гость/i })
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /войти/i })
      ).toBeInTheDocument();
  });

  test('показывает персональное приветствие, если имя передано', () => {
    render(<Greeting name="Анна" />);

    expect(
      screen.getByRole('heading', { name: 'Привет, Анна!' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /перейти в профиль/i })
    ).toBeInTheDocument();
  });

  test('queryBy — правильный способ проверить ОТСУТСТВИЕ элемента', () => {
    render(<Greeting name="Анна" />);

    // getBy* выбросит ошибку, если элемент не найден — для проверки
    // отсутствия используем queryBy*, который вернёт null.
    expect(screen.queryByText(/войдите, чтобы увидеть/i)
      ).not.toBeInTheDocument();
  });

  test(
    'data-testid — запасной вариант, когда нет доступной роли/текста', 
  () => {
    render(<Greeting />);
    expect(screen.getByTestId('greeting-card')).toBeInTheDocument();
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
