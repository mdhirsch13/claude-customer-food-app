import type { DishDetail } from '@food/shared';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { useDish } from '../../api/catalog';
import { useCloseIfUnderneath } from '../../app/overlay';
import { useDocumentTitle } from '../../lib/hooks';
import { FoodImage } from '../../ui/FoodImage';
import { RestaurantMeta } from '../../ui/RestaurantMeta';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState } from '../../ui/StatusPanel';
import { HeroActions } from '../catalog/HeroActions';
import { DishOrderPanel } from './DishOrderPanel';
import { OptionGroupPicker, SizePicker } from './DishPickers';
import { DISH_IMAGE_TRANSITION, dishPreviewFrom } from './dishPreview';
import { defaultSelection, type DishSelection } from './dishSelection';
import styles from './DishScreen.module.css';

/** Food Details (Step 5). */
export function DishScreen() {
  const { dishId = '' } = useParams();
  const { data: dish, isPending, isError, error, refetch } = useDish(dishId);
  useDocumentTitle(dish?.name ?? null);

  if (isPending) return <DishSkeleton />;
  if (isError) {
    return (
      <div className={styles.errorScreen}>
        <HeroActions />
        <h1 className="visually-hidden">Dish</h1>
        <ErrorState
          error={error}
          what="this dish"
          onRetry={() => refetch()}
          extraAction={
            <Link to="/" className={styles.homeLink}>
              Go home
            </Link>
          }
        />
      </div>
    );
  }
  // Keyed so choosing another dish resets the selection.
  return <DishDetails key={dish.id} dish={dish} />;
}

function DishDetails({ dish }: { dish: DishDetail }) {
  const [selection, setSelection] = useState<DishSelection>(() => defaultSelection(dish));
  const r = dish.restaurant;
  // In the desktop modal over this restaurant's menu, the link just closes the modal.
  const closeIfUnderneath = useCloseIfUnderneath(`/restaurants/${r.id}`);

  return (
    <article className={styles.screen}>
      <div className={styles.hero}>
        <HeroActions shareTitle={dish.name} />
        <FoodImage
          src={dish.image.url}
          alt={dish.image.alt}
          hint={dish.name}
          className={styles.image}
          priority
          transitionName={DISH_IMAGE_TRANSITION}
        />
      </div>

      <div className={styles.content}>
        <div className={styles.details}>
          <h1 className={styles.name}>{dish.name}</h1>
          <p className={styles.description}>{dish.description}</p>
          <p className={styles.from}>
            From{' '}
            <Link to={`/restaurants/${r.id}`} onClick={closeIfUnderneath}>
              {r.name}
            </Link>
          </p>
          <RestaurantMeta
            rating={dish.rating}
            deliveryFeeCents={r.deliveryFeeCents}
            deliveryMinutes={r.deliveryMinutes}
          />

          {dish.sizes.length > 0 ? (
            <SizePicker
              sizes={dish.sizes}
              value={selection.sizeId}
              onChange={(sizeId) => setSelection((s) => ({ ...s, sizeId }))}
            />
          ) : null}

          {dish.optionGroups.map((group) => (
            <OptionGroupPicker
              key={group.id}
              group={group}
              selection={selection}
              onChange={setSelection}
            />
          ))}

          {dish.ingredients.length > 0 ? (
            <section aria-labelledby="ingredients-heading">
              <h2 id="ingredients-heading" className={styles.label}>
                Ingredients
              </h2>
              <ul className={styles.ingredients}>
                {dish.ingredients.map((i) => (
                  <li key={i.id}>
                    <span className={styles.ingredientIcon} aria-hidden="true">
                      {i.icon}
                    </span>
                    <span className={styles.ingredientName}>{i.name}</span>
                    {i.isAllergen ? (
                      <span className={styles.allergen}>
                        <span className="visually-hidden">, </span>Allergen
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <DishOrderPanel dish={dish} selection={selection} onChange={setSelection} />
      </div>
    </article>
  );
}

/**
 * While the dish loads. Opened from a card, the card's picture is shown at
 * once, outside the loading region's 150ms delay, so it can take the hero's
 * place as the page opens.
 */
function DishSkeleton() {
  const preview = dishPreviewFrom(useLocation().state);
  return (
    <>
      {preview ? (
        <div className={styles.hero}>
          <HeroActions />
          <FoodImage
            src={preview.imageUrl}
            alt=""
            hint={preview.hint}
            className={styles.image}
            priority
            transitionName={DISH_IMAGE_TRANSITION}
          />
        </div>
      ) : null}
      <LoadingRegion label="Loading dish">
        {preview ? null : (
          <Skeleton
            style={{ height: 'clamp(260px, 40vh, 380px)', borderRadius: '0 0 32px 32px' }}
          />
        )}
        <div className={styles.details} style={{ padding: 24 }}>
          <Skeleton style={{ width: '55%', height: 28 }} />
          <Skeleton style={{ height: 48 }} />
          <Skeleton style={{ width: '70%', height: 22 }} />
          <Skeleton style={{ width: '40%', height: 44, borderRadius: 999 }} />
        </div>
      </LoadingRegion>
    </>
  );
}
