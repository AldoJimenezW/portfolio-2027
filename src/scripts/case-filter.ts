/**
 * Case grid filter: a tablist (Todos / Casos reales / Demos) that shows or hides cards.
 * Keyboard: ←/→ move between tabs (wrapping), Home/End jump to the first/last tab;
 * moving also selects (automatic activation). Hidden cards use `hidden`, so they leave
 * the tab order and the accessibility tree.
 *
 * Markup: [data-case-filter] root with [role="tab"][data-filter] buttons,
 * [role="tabpanel"] grid with [data-kind] cards and an optional [data-empty] message.
 */

export type CaseFilter = 'all' | 'real' | 'demo';

export function matchesFilter(kind: string | undefined, filter: CaseFilter): boolean {
  return filter === 'all' || kind === filter;
}

/** Index of the tab to move to for a key press, or null if the key isn't handled. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

const isCaseFilter = (value: unknown): value is CaseFilter =>
  value === 'all' || value === 'real' || value === 'demo';

export function initCaseFilter(root: HTMLElement): void {
  const tablist = root.querySelector<HTMLElement>('[role="tablist"]');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panel = root.querySelector<HTMLElement>('[role="tabpanel"]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-kind]'));
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  if (!tablist || !panel || tabs.length === 0) return;

  const select = (tab: HTMLButtonElement, focus: boolean) => {
    const filter = isCaseFilter(tab.dataset.filter) ? tab.dataset.filter : 'all';
    for (const t of tabs) {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    let visible = 0;
    for (const card of cards) {
      const show = matchesFilter(card.dataset.kind, filter);
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (empty) empty.hidden = visible > 0;
    if (focus) tab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', (event) => {
      const next = nextTabIndex(event.key, index, tabs.length);
      if (next === null) return;
      event.preventDefault();
      const target = tabs[next];
      if (target) select(target, true);
    });
  });

  // The tabs only make sense with JS; without it every card stays visible.
  tablist.hidden = false;
}
