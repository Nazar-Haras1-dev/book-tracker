import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LibraryEntryForm } from './components/LibraryEntryForm';
import { EMPTY_CHANGES } from './model/entry';

function setup() {
  const onSubmit = vi.fn();
  render(
    <LibraryEntryForm
      initial={EMPTY_CHANGES}
      isNew
      pending={false}
      onSubmit={onSubmit}
      onRemove={vi.fn()}
    />,
  );
  return { onSubmit, user: userEvent.setup() };
}

describe('LibraryEntryForm', () => {
  it('показує помилку валідації та не відправляє дані', async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByLabelText('Поточна сторінка'), '5');
    await user.click(screen.getByRole('button', { name: 'Додати в бібліотеку' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('прогрес має бути 0');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('передає перетворені значення', async () => {
    const { onSubmit, user } = setup();

    await user.selectOptions(screen.getByLabelText('Статус читання'), 'reading');
    await user.type(screen.getByLabelText('Усього сторінок'), '100');
    await user.click(screen.getByRole('button', { name: 'Додати в бібліотеку' }));

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ status: 'reading', totalPages: 100 });
  });
});
