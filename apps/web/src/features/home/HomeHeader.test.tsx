import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { HomeHeader } from './HomeHeader';

function renderHeader() {
  render(
    <MemoryRouter>
      <HomeHeader />
    </MemoryRouter>,
  );
  return screen.getByRole('button', { name: /change delivery address/ });
}

describe('HomeHeader address sheet', () => {
  it('opens on the current address, and the arrow keys change it without closing', async () => {
    const trigger = renderHeader();
    await userEvent.click(trigger);
    expect(screen.getByRole('radio', { name: /Viome Lab office/ })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Home/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Home/ })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent('Home');
  });

  it('closes when an address is tapped', async () => {
    const trigger = renderHeader();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('radio', { name: /Gym/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent('Gym');
  });
});
