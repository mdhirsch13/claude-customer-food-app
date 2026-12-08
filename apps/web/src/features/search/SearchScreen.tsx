import { useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useOpenRestaurants, usePopularDishes } from '../../api/catalog';
import { useDebouncedValue, useDocumentTitle } from '../../lib/hooks';
import { Button } from '../../ui/Button';
import { ClearIcon, CloseIcon, SearchIcon } from '../../ui/icons';
import { Section } from '../../ui/Section';
import { CartButton } from '../cart/CartButton';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { LiveSuggestions } from './LiveSuggestions';
import { PopularRail, SuggestionList, SuggestionSkeleton } from './SearchSuggestions';
import { useInlineCompletion } from './useInlineCompletion';
import { useSubmitSearch } from './useSubmitSearch';
import styles from './SearchScreen.module.css';

const MIN_QUERY = 2;

export function SearchScreen() {
  useDocumentTitle('Search');
  const [params] = useSearchParams();
  const editingQuery = params.has('q');
  const [text, setText] = useState(params.get('q') ?? '');
  const inputRef = useRef<HTMLInputElement>(null);
  const { submit: submitSearch, recents } = useSubmitSearch();
  const completion = useInlineCompletion({ text, setText, inputRef });

  const query = useDebouncedValue(text.trim(), 250);
  const typing = query.length >= MIN_QUERY;

  function submit(keyword: string) {
    // Editing a query from Results (/search?q=...) replaces this Search entry,
    // so Back goes to the previous results rather than back into Search.
    submitSearch(keyword, { replace: editingQuery });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit(completion.textToSearch);
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={<h1 className={styles.title}>Search</h1>}
        actions={<CartButton className="phone-only" />}
      />

      <div className={styles.body}>
        <form role="search" onSubmit={onSubmit} className={styles.form}>
          <label htmlFor="search-input" className="visually-hidden">
            Search dishes and restaurants
          </label>
          <SearchIcon className={styles.fieldIcon} />
          <input
            id="search-input"
            ref={inputRef}
            className={styles.input}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus
            placeholder="Search dishes, restaurants"
            value={text}
            onChange={(e) => setText(e.target.value)}
            {...completion.inputProps}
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
              <ClearIcon size={20} />
            </button>
          ) : null}
        </form>

        {typing ? (
          <LiveSuggestions query={query} typed={text.trim()} onSeeAll={() => submit(text)} />
        ) : (
          <IdleContent
            keywords={recents.keywords}
            onKeyword={submit}
            onRemoveKeyword={recents.remove}
            onClearKeywords={recents.clear}
          />
        )}
      </div>
    </div>
  );
}

function IdleContent({
  keywords,
  onKeyword,
  onRemoveKeyword,
  onClearKeywords,
}: {
  keywords: string[];
  onKeyword: (keyword: string) => void;
  onRemoveKeyword: (keyword: string) => void;
  onClearKeywords: () => void;
}) {
  const restaurants = useOpenRestaurants();
  const popular = usePopularDishes(6);
  const suggested = [...(restaurants.data ?? [])].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <div className={styles.idle}>
      {keywords.length > 0 ? (
        <section aria-labelledby="recent-heading" className={styles.recent}>
          <div className={styles.recentHeader}>
            <h2 id="recent-heading" className={styles.sectionTitle}>
              Recent Keywords
            </h2>
            <Button variant="text" onClick={onClearKeywords}>
              Clear
            </Button>
          </div>
          <ul className={styles.keywords}>
            {keywords.map((k) => (
              <li key={k} className={styles.keyword}>
                <button type="button" className={styles.keywordChip} onClick={() => onKeyword(k)}>
                  {k}
                </button>
                <button
                  type="button"
                  className={styles.removeKeyword}
                  aria-label={`Remove ${k} from recent searches`}
                  onClick={() => onRemoveKeyword(k)}
                >
                  <CloseIcon size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Section id="suggested" title="Suggested Restaurants">
        {restaurants.isPending ? (
          <SuggestionSkeleton rows={3} />
        ) : restaurants.isError ? (
          <p className={styles.inlineNote}>
            Couldn't load suggestions right now.{' '}
            <Button variant="text" onClick={() => restaurants.refetch()}>
              Try again
            </Button>
          </p>
        ) : (
          <SuggestionList restaurants={suggested} dishes={[]} />
        )}
      </Section>

      <Section id="popular" title="Popular Fast Food">
        {popular.isError ? (
          <p className={styles.inlineNote}>
            Couldn't load popular dishes right now.{' '}
            <Button variant="text" onClick={() => popular.refetch()}>
              Try again
            </Button>
          </p>
        ) : (
          <PopularRail dishes={popular.data} />
        )}
      </Section>

      <p className={styles.browse}>
        Not sure yet? <Link to="/categories">Browse all categories</Link>
      </p>
    </div>
  );
}
