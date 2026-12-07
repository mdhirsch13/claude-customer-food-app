import { useLayoutEffect, useRef, type HTMLAttributes, type KeyboardEvent } from 'react';

const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];

function radiosIn(group: HTMLElement): HTMLButtonElement[] {
  return [...group.querySelectorAll<HTMLButtonElement>('[role="radio"]')].filter(
    (radio) => !radio.disabled,
  );
}

interface RadioGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Called with the radio's data-value when the arrow keys, Home or End select it. */
  onValueChange: (value: string) => void;
}

/**
 * A role="radiogroup" with the WAI-ARIA keyboard pattern: one Tab stop (the
 * checked radio, or the first one), and arrow keys, Home and End move to and
 * select another radio. Children are buttons with role="radio", aria-checked
 * and data-value. Keyboard selection calls onValueChange instead of clicking,
 * so a click handler can do more (such as close a sheet) without the arrow
 * keys doing it too.
 */
export function RadioGroup({ children, onKeyDown, onValueChange, ...props }: RadioGroupProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Roving tabindex, refreshed after every render so it follows the selection.
  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    const radios = radiosIn(group);
    const current = radios.find((r) => r.getAttribute('aria-checked') === 'true') ?? radios[0];
    for (const radio of group.querySelectorAll<HTMLElement>('[role="radio"]')) {
      radio.tabIndex = radio === current ? 0 : -1;
    }
  });

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const group = ref.current;
    if (!group || event.defaultPrevented) return;
    const radios = radiosIn(group);
    const index = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1 || radios.length === 0) return;

    let next: number;
    if (NEXT_KEYS.includes(event.key)) next = (index + 1) % radios.length;
    else if (PREV_KEYS.includes(event.key)) next = (index - 1 + radios.length) % radios.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = radios.length - 1;
    else return;

    event.preventDefault();
    const target = radios[next]!;
    target.focus();
    const value = target.dataset.value;
    if (value !== undefined && target.getAttribute('aria-checked') !== 'true') onValueChange(value);
  }

  return (
    <div ref={ref} role="radiogroup" onKeyDown={handleKeyDown} {...props}>
      {children}
    </div>
  );
}
