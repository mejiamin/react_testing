import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';

describe('Урок 2: Counter — userEvent', () => {
  test('увеличивает счётчик по клику', async () => {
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
