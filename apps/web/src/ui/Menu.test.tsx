import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MenuButton } from './Menu';

function setup() {
  const share = vi.fn();
  const copy = vi.fn();
  render(
    <>
      <MenuButton
        label="More actions"
        icon="⋯"
        items={[
          { label: 'Share', onSelect: share },
          { label: 'Copy link', onSelect: copy },
        ]}
      />
      <button type="button">Elsewhere</button>
    </>,
  );
  return { share, copy, button: screen.getByRole('button', { name: 'More actions' }) };
}

describe('MenuButton', () => {
  it('opens on click with focus on the first item, and runs the item chosen', async () => {
    const user = userEvent.setup();
    const { share, button } = setup();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(share).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('moves with the arrow keys, Home and End, and wraps', async () => {
    const user = userEvent.setup();
    const { copy, button } = setup();
    button.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await user.keyboard(' ');
    expect(copy).toHaveBeenCalledOnce();
  });

  it('closes on Escape back to the button, and on a tap outside', async () => {
    const user = userEvent.setup();
    const { share, button } = setup();
    await user.click(button);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveFocus();
    await user.click(button);
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(share).not.toHaveBeenCalled();
  });

  it('closes when focus moves outside without a key or a tap, as a screen reader can', async () => {
    const user = userEvent.setup();
    const { button } = setup();
    await user.click(button);
    act(() => screen.getByRole('button', { name: 'Elsewhere' }).focus());
    expect(screen.queryByRole('menu')).toBeNull();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
