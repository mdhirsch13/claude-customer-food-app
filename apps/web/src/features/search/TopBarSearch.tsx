import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { useDebouncedValue } from '../../lib/hooks';
import { ClearIcon, SearchIcon } from '../../ui/icons';
import { LiveSuggestions } from './LiveSuggestions';
import { useInlineCompletion } from './useInlineCompletion';
import { useSubmitSearch } from './useSubmitSearch';
import styles from './TopBarSearch.module.css';

const MIN_QUERY = 2;

/**
 * The desktop top bar's search (SPEC §10): an inline field, where typing opens
 * a popover of the same suggestions as the Search screen. Enter or "See all"
 * opens Results. Escape, a click elsewhere, or leaving the field closes it.
 */
export function TopBarSearch() {
  const { submit } = useSubmitSearch();
  const { pathname, search } = useLocation();
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Escape hands focus back to the field; that focus must not reopen the popover.
  const closingRef = useRef(false);
  const popoverId = useId();
  const completion = useInlineCompletion({ text, setText, inputRef });

  const query = useDebouncedValue(text.trim(), 250);
  const showing = open && query.length >= MIN_QUERY;

  // Opening a suggestion (or any other page) starts the field afresh.
  const [lastLocation, setLastLocation] = useState(pathname + search);
  if (lastLocation !== pathname + search) {
    setLastLocation(pathname + search);
    setOpen(false);
    setText('');
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function run(keyword: string) {
    if (submit(keyword)) {
      setText('');
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    run(completion.textToSearch);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && showing) {
      event.preventDefault();
      setOpen(false);
      closingRef.current = true;
      inputRef.current?.focus();
      closingRef.current = false;
    }
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      // A dish opened from a suggestion returns focus here on close; the suggestion is gone by then.
      data-overlay-return-to="top-search-input"
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <form role="search" onSubmit={onSubmit} className={styles.form}>
        <label htmlFor="top-search-input" className="visually-hidden">
          Search dishes and restaurants
        </label>
        <SearchIcon className={styles.icon} />
        <input
          id="top-search-input"
          ref={inputRef}
          className={styles.input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search dishes, restaurants"
          aria-controls={popoverId}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          {...completion.inputProps}
          onFocus={() => {
            completion.inputProps.onFocus();
            if (!closingRef.current) setOpen(true);
          }}
        />
        {completion.ghost}
        {text ? (
          <button
            type="button"
            className={styles.clear}
            aria-label="Clear search"
            onClick={() => {
              setText('');
              inputRef.current?.focus();
            }}
          >
            <ClearIcon size={18} />
          </button>
        ) : null}
      </form>
      <div
        id={popoverId}
        className={styles.popover}
        hidden={!showing}
        // Safari and Firefox on macOS don't focus a link or button on click, so the
        // field would lose focus to nothing and close the popover before the click
        // lands. Keeping focus in the field lets the click through.
        onMouseDown={(event) => event.preventDefault()}
      >
        {showing ? (
          <LiveSuggestions query={query} typed={text.trim()} onSeeAll={() => run(text)} />
        ) : null}
      </div>
    </div>
  );
}
