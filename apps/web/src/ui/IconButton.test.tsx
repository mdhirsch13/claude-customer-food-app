import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconButton } from './IconButton';

const badgeOf = (container: HTMLElement) => container.querySelector('span[aria-hidden="true"]');

describe('IconButton badge', () => {
  it('bumps when the count changes, but not when the screen opens with it', () => {
    const { container, rerender } = render(
      <IconButton label="Cart" badge={1}>
        x
      </IconButton>,
    );
    expect(badgeOf(container)).toHaveTextContent('1');
    expect(badgeOf(container)?.className).not.toMatch(/bump/);

    rerender(
      <IconButton label="Cart" badge={2}>
        x
      </IconButton>,
    );
    expect(badgeOf(container)).toHaveTextContent('2');
    expect(badgeOf(container)?.className).toMatch(/bump/);
  });

  it('bumps for the first item, when the badge first appears', () => {
    const { container, rerender } = render(<IconButton label="Cart">x</IconButton>);
    expect(badgeOf(container)).toBeNull();

    rerender(
      <IconButton label="Cart" badge={1}>
        x
      </IconButton>,
    );
    expect(badgeOf(container)?.className).toMatch(/bump/);
  });
});
