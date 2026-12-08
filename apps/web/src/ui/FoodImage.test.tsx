import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FoodImage, photoCardCopy, photoSrcSet } from './FoodImage';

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

  it('adds the srcset only when told how wide the picture is drawn', () => {
    const { container, rerender } = render(
      <FoodImage src="/images/dishes/cobb-salad.webp" alt="" hint="Cobb Salad" sizes="50vw" />,
    );
    const img = () => container.querySelector('img')!;
    expect(img().getAttribute('srcset')).toContain('cobb-salad.600w.webp 600w');
    expect(img().getAttribute('sizes')).toBe('50vw');

    rerender(<FoodImage src="/images/dishes/cobb-salad.webp" alt="" hint="Cobb Salad" />);
    expect(img().hasAttribute('srcset')).toBe(false);
    expect(img().hasAttribute('sizes')).toBe(false);
  });
});

describe('photoSrcSet', () => {
  it('offers the card-size copy beside a bundled dish or restaurant photo', () => {
    expect(photoSrcSet('/images/dishes/smokin-burger.webp')).toBe(
      '/images/dishes/smokin-burger.600w.webp 600w, /images/dishes/smokin-burger.webp 1200w',
    );
    expect(photoSrcSet('/images/dishes/rose-garden/smokin-burger.webp')).toBe(
      '/images/dishes/rose-garden/smokin-burger.600w.webp 600w, /images/dishes/rose-garden/smokin-burger.webp 1200w',
    );
    expect(photoSrcSet('/images/restaurants/rose-garden.webp')).toBe(
      '/images/restaurants/rose-garden.800w.webp 800w, /images/restaurants/rose-garden.webp 1600w',
    );
  });

  it('leaves other pictures alone', () => {
    expect(photoSrcSet('/images/categories/burger.webp')).toBeNull();
    expect(photoSrcSet('https://example.com/burger.webp')).toBeNull();
    expect(photoSrcSet('/images/dishes/smokin-burger.600w.webp')).toBeNull();
  });
});

describe('photoCardCopy', () => {
  it('names the card-size copy of a dish or restaurant photo', () => {
    expect(photoCardCopy('/images/dishes/rose-garden/smokin-burger.webp')).toBe(
      '/images/dishes/rose-garden/smokin-burger.600w.webp',
    );
    expect(photoCardCopy('/images/restaurants/rose-garden.webp')).toBe(
      '/images/restaurants/rose-garden.800w.webp',
    );
    expect(photoCardCopy('/images/categories/burger.webp')).toBeNull();
  });

  it("keeps the photo's version on its copy", () => {
    expect(photoCardCopy('/images/dishes/green-fork/cobb-salad.webp?v=0123abcdef')).toBe(
      '/images/dishes/green-fork/cobb-salad.600w.webp?v=0123abcdef',
    );
    expect(photoSrcSet('/images/restaurants/rose-garden.webp?v=0123abcdef')).toBe(
      '/images/restaurants/rose-garden.800w.webp?v=0123abcdef 800w, /images/restaurants/rose-garden.webp?v=0123abcdef 1600w',
    );
  });
});
