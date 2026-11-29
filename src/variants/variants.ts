import { useEffect, useState } from 'react';
import { Lang } from '../translations';

/** Every CV design the site can render. The order is the order of the switcher buttons. */
export const VARIANTS = [
  { id: 'classic', label: 'Classic', emoji: '📄', desc: { en: 'A clean, printable one-pager', ru: 'Строгая страница, готовая к печати' } },
  { id: 'tale', label: 'Tale', emoji: '📖', desc: { en: 'A storybook on a table: open it and read', ru: 'Книга сказок на столе: открой и читай' } },
] as const satisfies ReadonlyArray<{ id: string; label: string; emoji: string; desc: Record<Lang, string> }>;

export type VariantId = (typeof VARIANTS)[number]['id'];

const isVariant = (v: string): v is VariantId => VARIANTS.some((x) => x.id === v);

/** Phones (most visitors) skip the entry screen and land straight on the CV. */
const PHONE_FIRST: VariantId = 'classic';
const isPhone = () => window.matchMedia('(max-width: 760px), (max-height: 500px) and (pointer: coarse)').matches;

/**
 * The variant lives in the hash (`#/tale`) so it works on static hosting and can be shared.
 * A bare URL (no hash at all) opens the classic CV on a phone; `#/` is the entry screen
 * everywhere, so "All designs" still reaches it.
 */
const read = (): VariantId | null => {
  const hash = window.location.hash;
  if (!hash && isPhone()) {
    window.history.replaceState(null, '', `#/${PHONE_FIRST}`);
    return PHONE_FIRST;
  }
  const v = hash.replace(/^#\/?/, '');
  return isVariant(v) ? v : null;
};

/** `null` returns to the entry screen with the design buttons. */
export const setVariant = (id: VariantId | null): void => {
  window.location.hash = id ? `/${id}` : '/';
};

export const useVariant = () => {
  const [variant, set] = useState<VariantId | null>(read);

  useEffect(() => {
    const fn = () => set(read());
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, []);

  return { variant, setVariant };
};
