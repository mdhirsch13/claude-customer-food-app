import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { RadioGroup } from './RadioGroup';

function Sizes() {
  const [value, setValue] = useState('M');
  return (
    <RadioGroup aria-label="Size" onValueChange={setValue}>
      {['S', 'M', 'L'].map((size) => (
        <button
          key={size}
          type="button"
          role="radio"
          aria-checked={size === value}
          data-value={size}
          onClick={() => setValue(size)}
        >
          {size}
        </button>
      ))}
    </RadioGroup>
  );
}

describe('RadioGroup', () => {
  it('has one Tab stop, on the checked radio', async () => {
    render(<Sizes />);
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'M' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'S' })).toHaveAttribute('tabindex', '-1');
  });

  it('moves and selects with arrow keys, wrapping around', async () => {
    render(<Sizes />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'L' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'L' })).toBeChecked();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'S' })).toBeChecked();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('radio', { name: 'L' })).toBeChecked();
  });
});
