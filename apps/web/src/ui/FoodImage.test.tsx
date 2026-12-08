import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FoodImage } from './FoodImage';

describe('FoodImage', () => {
  it('loads a priority photo eagerly at high fetch priority', () => {
    render(
      <FoodImage
        src="/images/dishes/cheesecake.webp"
        alt="Cheesecake"
        hint="Cheesecake"
        priority
      />,
    );
    const img = screen.getByRole('img', { name: 'Cheesecake' });
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });

  it('loads other photos lazily with no fetch priority', () => {
    render(<FoodImage src="/images/dishes/cheesecake.webp" alt="Cheesecake" hint="Cheesecake" />);
    const img = screen.getByRole('img', { name: 'Cheesecake' });
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).not.toHaveAttribute('fetchpriority');
  });
});
