import { formatCents, type DishOptionGroup, type DishSize } from '@food/shared';
import { Chip } from '../../ui/Chip';
import { RadioGroup } from '../../ui/RadioGroup';
import { toggleOption, type DishSelection } from './dishSelection';
import styles from './DishScreen.module.css';

export function SizePicker({
  sizes,
  value,
  onChange,
}: {
  sizes: DishSize[];
  value: number | null;
  onChange: (sizeId: number) => void;
}) {
  return (
    <div className={styles.row}>
      <h2 id="size-label" className={styles.label}>
        Size:
      </h2>
      <RadioGroup
        aria-labelledby="size-label"
        className={styles.sizes}
        onValueChange={(value) => onChange(Number(value))}
      >
        {sizes.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === value}
            data-value={s.id}
            aria-label={`${s.label}, ${formatCents(s.priceCents)}`}
            className={styles.size}
            onClick={() => onChange(s.id)}
          >
            {s.label}
          </button>
        ))}
      </RadioGroup>
    </div>
  );
}

export function OptionGroupPicker({
  group,
  selection,
  onChange,
}: {
  group: DishOptionGroup;
  selection: DishSelection;
  onChange: (next: DishSelection) => void;
}) {
  const selected = selection.options[group.id] ?? [];
  const atLimit = group.selection === 'multi' && selected.length >= group.maxSelected;
  const labelId = `group-${group.id}`;
  const hint = group.isRequired
    ? 'Required'
    : group.selection === 'multi'
      ? `Optional · up to ${group.maxSelected}`
      : 'Optional';

  const chips = group.options.map((o) => {
    const isSelected = selected.includes(o.id);
    return (
      <Chip
        key={o.id}
        mode={group.selection === 'single' ? 'radio' : 'pressed'}
        data-value={o.id}
        selected={isSelected}
        disabled={!o.isAvailable || (atLimit && !isSelected)}
        onClick={() => onChange(toggleOption(selection, group, o.id))}
      >
        {o.name}
        {o.priceCents > 0 ? (
          <span className={styles.optionPrice}>+{formatCents(o.priceCents)}</span>
        ) : null}
        {!o.isAvailable ? <span className={styles.optionPrice}>Unavailable</span> : null}
      </Chip>
    );
  });

  return (
    <section className={styles.group}>
      <div className={styles.groupHeader}>
        <h2 id={labelId} className={styles.label}>
          {group.name}
        </h2>
        <span className={group.isRequired && selected.length === 0 ? styles.required : styles.hint}>
          {hint}
        </span>
      </div>
      {group.selection === 'single' ? (
        <RadioGroup
          aria-labelledby={labelId}
          className={styles.options}
          onValueChange={(value) => onChange(toggleOption(selection, group, Number(value)))}
        >
          {chips}
        </RadioGroup>
      ) : (
        <div role="group" aria-labelledby={labelId} className={styles.options}>
          {chips}
        </div>
      )}
    </section>
  );
}
