import { useLayoutEffect, useRef, type HTMLAttributes, type KeyboardEvent } from 'react';

const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];

function radiosIn(group: HTMLElement): HTMLButtonElement[] {
  return [...group.querySelectorAll<HTMLButtonElement>('[role="radio"]')].filter(
    (radio) => !radio.disabled,
  );
}

/**
 * A role="radiogroup" with the WAI-ARIA keyboard pattern: one Tab stop (the
 * checked radio, or the first one), and arrow keys, Home and End move to and
 * select another radio. Children are buttons with role="radio" and aria-checked,
 * such as <Chip mode="radio">; selecting one is done by clicking it.
 */
export function RadioGroup({ children, onKeyDown, ...props }: HTMLAttributes<HTMLDivElement>) {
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
    if (target.getAttribute('aria-checked') !== 'true') target.click();
  }

  return (
    <div ref={ref} role="radiogroup" onKeyDown={handleKeyDown} {...props}>
      {children}
    </div>
  );
}
