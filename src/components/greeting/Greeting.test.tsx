import { render, screen } from "@testing-library/react"
import { Greeting } from "./Greeting"

describe('Урок 1: Greeting — базовый рендеринг и запросы', () => {
  test('показывает приветствие гостя, если имя не передано', () => {
    render(<Greeting />)

    expect(screen.getByRole('heading', { name: /здравствуйте, гость/i })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: /войти/i })).toBeInTheDocument()
  })

  test('показывает персональное приветствие, если имя передано', () => {
    render(<Greeting name="Анна" />)

    expect(screen.getByRole('heading', { name: "Привет, Анна!" }))

    expect(screen.getByRole('button', { name: /перейти в профиль/i }))
  })

  test('queryBy — правильный способ проверить ОТСУТСТВИЕ элемента', () => {
    render(<Greeting name="Анна" />)

    expect(screen.queryByText(/войдите, чтобы увидеть/i)).not.toBeInTheDocument()
  })

  test('data-testid - запасной вариант, когда нет доступной роли/текста', () => {
    render(<Greeting />)

    expect(screen.getByTestId('greeting-card')).toBeInTheDocument()
  })
})
