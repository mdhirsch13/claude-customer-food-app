import { useLayoutEffect, useState, type KeyboardEvent, type RefObject } from 'react';
import { useTypeahead } from '../../api/catalog';
import { useDebouncedValue } from '../../lib/hooks';
import styles from './InlineCompletion.module.css';

/**
 * The search field's inline completion (Step 2 mock, D17): typing "b" shows
 * "Burger", with the letters not yet typed in a lighter colour after the
 * caret. Like a browser's address bar:
 *
 * - Enter searches the completed name (see `textToSearch`). Text that is
 *   already a whole name gets no completion.
 * - Tab, → or End at the end of the text, or a tap on the grey part, fills it in.
 * - Escape, or deleting a letter, hides it until the next letter is typed,
 *   so what was typed can still be searched as it is.
 *
 * Only shown while the field has focus, the caret is at the end, and the text
 * fits the field (a scrolled field would misalign the overlay). Keys are left
 * to an IME while it composes.
 */
export function useInlineCompletion({
  text,
  setText,
  inputRef,
}: {
  text: string;
  setText: (text: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const query = useDebouncedValue(text, 100);
  const { data: suggestions } = useTypeahead(query);
  const [focused, setFocused] = useState(false);
  const [caretAtEnd, setCaretAtEnd] = useState(true);
  const [fits, setFits] = useState(true);
  // The text the completion was turned off for, by Escape or a deletion.
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);

  const [previousText, setPreviousText] = useState(text);
  if (previousText !== text) {
    setPreviousText(text);
    setCaretAtEnd(true);
    // Deleting means the person is editing what they typed: don't complete it back.
    const deleted = text.length < previousText.length && previousText.startsWith(text);
    setDismissedFor(deleted ? text : null);
  }

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const measure = () => setFits(input.scrollWidth <= input.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(input);
    return () => observer.disconnect();
  }, [text, inputRef]);

  const lower = text.toLowerCase();
  // Text that already is a whole name ("pizza") is searched as typed, not
  // stretched to a longer one ("Pizza Palace").
  const isWholeName = suggestions?.some((s) => s.text.toLowerCase() === lower) ?? false;
  const completion =
    focused && caretAtEnd && fits && !isWholeName && text.trim() !== '' && dismissedFor !== text
      ? (suggestions?.find(
          (s) => s.text.length > text.length && s.text.toLowerCase().startsWith(lower),
        )?.text ?? null)
      : null;

  function accept() {
    if (completion) setText(completion);
  }

  function syncCaret() {
    const input = inputRef.current;
    if (!input) return;
    const end = input.value.length;
    setCaretAtEnd(input.selectionStart === end && input.selectionEnd === end);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!completion || event.altKey || event.ctrlKey || event.metaKey) return;
    // An IME is building text: its keys (Enter, arrows) belong to it. The grey
    // letters still show meanwhile, because Android keyboards compose every
    // word as it's typed; text a CJK IME is building rarely starts a name.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    // With Shift these keys move focus back or extend a selection: leave them be.
    if (!event.shiftKey && ['Tab', 'ArrowRight', 'End'].includes(event.key)) {
      event.preventDefault();
      accept();
    } else if (event.key === 'Escape') {
      // Hide the completion first; a second Escape does what it did before.
      event.preventDefault();
      event.stopPropagation();
      setDismissedFor(text);
    }
  }

  const ghost = (
    <>
      {completion ? (
        <span className={styles.ghost} aria-hidden="true">
          <span className={styles.line}>
            <span className={styles.typed}>{text}</span>
            <span
              className={styles.rest}
              // Keep focus (and the keyboard) in the field.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                accept();
                inputRef.current?.focus();
              }}
            >
              {completion.slice(text.length)}
            </span>
          </span>
        </span>
      ) : null}
      <span className="visually-hidden" role="status">
        {completion ? `Suggestion: ${completion}` : ''}
      </span>
    </>
  );

  return {
    completion,
    /** What Enter should search: the completed name when one is showing. */
    textToSearch: completion ?? text,
    ghost,
    inputProps: {
      'aria-autocomplete': 'inline' as const,
      onKeyDown,
      onSelect: syncCaret,
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
    },
  };
}
