import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useInlineCompletion } from './useInlineCompletion';

const NAMES = [
  { text: 'Burger', kind: 'category' },
  { text: 'Burger Bistro', kind: 'restaurant' },
  { text: 'Buffalo Wings', kind: 'dish' },
];

function Field({ onSearch }: { onSearch: (text: string) => void }) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const completion = useInlineCompletion({ text, setText, inputRef });
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(completion.textToSearch);
      }}
    >
      <input
        ref={inputRef}
        aria-label="Search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        {...completion.inputProps}
      />
      {completion.ghost}
      <button type="button">Elsewhere</button>
    </form>
  );
}

function renderField() {
  const onSearch = vi.fn();
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <Field onSearch={onSearch} />
    </QueryClientProvider>,
  );
  return { onSearch, input: screen.getByRole('textbox', { name: 'Search' }) };
}

/** The grey letters after the caret, or null when none show. */
const ghostText = () =>
  document.querySelector('[aria-hidden="true"] > span > span:last-child')?.textContent ?? null;

describe('useInlineCompletion', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const q = new URL(String(input), 'http://x').searchParams.get('q')!.toLowerCase();
      return Response.json({
        suggestions: NAMES.filter((n) => n.text.toLowerCase().startsWith(q)),
      });
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it('shows the rest of the best name after one letter, and announces it', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'b');
    expect(await screen.findByText('urger')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-autocomplete', 'inline');
    expect(screen.getByRole('status')).toHaveTextContent('Suggestion: Burger');
  });

  it('keeps completing from what it already has as more is typed', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'burger b');
    expect(await screen.findByText('istro')).toBeInTheDocument();
  });

  it('Enter searches the completed name', async () => {
    const user = userEvent.setup();
    const { input, onSearch } = renderField();
    await user.type(input, 'b');
    await screen.findByText('urger');
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledWith('Burger');
  });

  it('Tab or a tap on the grey part fills it in', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'b');
    await screen.findByText('urger');
    await user.keyboard('{Tab}');
    expect(input).toHaveValue('Burger');
    expect(input).toHaveFocus();

    await user.clear(input);
    await user.type(input, 'buf');
    await user.click(await screen.findByText('falo Wings'));
    expect(input).toHaveValue('Buffalo Wings');
    expect(input).toHaveFocus();
  });

  it('Escape or deleting a letter hides it, so the typed text can be searched', async () => {
    const user = userEvent.setup();
    const { input, onSearch } = renderField();
    await user.type(input, 'bu');
    await screen.findByText('rger');
    await user.keyboard('{Escape}');
    expect(ghostText()).toBeNull();
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenLastCalledWith('bu');

    await user.keyboard('{Backspace}');
    expect(ghostText()).toBeNull();
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenLastCalledWith('b');

    // Typing again brings it back.
    await user.type(input, 'u');
    expect(await screen.findByText('rger')).toBeInTheDocument();
  });

  it('does not stretch a whole name into a longer one', async () => {
    const user = userEvent.setup();
    const { input, onSearch } = renderField();
    await user.type(input, 'burger');
    await screen.findByRole('status');
    await new Promise((r) => setTimeout(r, 300));
    expect(ghostText()).toBeNull();
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledWith('burger');
  });

  it('hides it when the field loses focus or the caret moves back', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'b');
    await screen.findByText('urger');
    await user.keyboard('{ArrowLeft}');
    expect(ghostText()).toBeNull();
    await user.keyboard('{End}');
    expect(await screen.findByText('urger')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(ghostText()).toBeNull();
  });

  it('replacing the text with a shorter word still completes it', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'pizza');
    await user.tripleClick(input);
    await user.keyboard('b');
    expect(input).toHaveValue('b');
    expect(await screen.findByText('urger')).toBeInTheDocument();
  });

  it('leaves keys to an IME while it composes, but keeps showing (Android composes every word)', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'b');
    await screen.findByText('urger');
    fireEvent.compositionStart(input);
    expect(ghostText()).not.toBeNull();
    fireEvent.keyDown(input, { key: 'Tab', keyCode: 229 });
    fireEvent.keyDown(input, { key: 'ArrowRight', isComposing: true });
    expect(input).toHaveValue('b');
    fireEvent.compositionEnd(input);
    expect(await screen.findByText('urger')).toBeInTheDocument();
  });

  it("doesn't ask the server past its 80-character limit", async () => {
    const { input } = renderField();
    fireEvent.change(input, { target: { value: 'b'.repeat(81) } });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const asked = vi.mocked(fetch).mock.calls.map(([url]) => String(url));
    expect(asked.some((url) => url.includes('b'.repeat(81)))).toBe(false);
  });

  it('leaves Shift+→ and Shift+End to select, without filling in', async () => {
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'b');
    await screen.findByText('urger');
    await user.keyboard('{Shift>}{ArrowRight}{End}{/Shift}');
    expect(input).toHaveValue('b');
  });
});
