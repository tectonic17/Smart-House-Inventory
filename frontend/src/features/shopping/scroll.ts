export type ShoppingView = 'list' | 'mode';
type Anchor = {id: string; top: number};
export type ShoppingPosition = {view: ShoppingView; scrollY: number; anchors: Anchor[]};
export type PurchaseScroll = ShoppingPosition & {settled: boolean};

const key = (view: ShoppingView) => `shi-shopping-position-${view}`;
const read = (name: string) => { try { return sessionStorage.getItem(name); } catch { return null; } };
const write = (name: string, value: string) => { try { sessionStorage.setItem(name, value); } catch { /* Position storage is optional. */ } };
const remove = (name: string) => { try { sessionStorage.removeItem(name); } catch { /* Position storage is optional. */ } };

/** Capture stable item positions before navigation or an inventory update. */
export function captureShoppingPosition(view: ShoppingView, excludedId?: number): ShoppingPosition | null {
  const root = document.querySelector<HTMLElement>(`[data-shopping-view="${view}"]`);
  if (!root) return null;
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-shopping-product-id]'));
  const removed = items.find(item => item.dataset.shoppingProductId === String(excludedId));
  const removedTop = removed?.getBoundingClientRect().top ?? 0;
  const anchors = items.filter(item => item.dataset.shoppingProductId !== String(excludedId)).map(item => {
    const rect = item.getBoundingClientRect();
    return {id: item.dataset.shoppingProductId!, top: rect.top, visible: rect.bottom > 0 && rect.top < window.innerHeight};
  }).sort((a, b) => Number(b.visible) - Number(a.visible) || Math.abs(a.top - removedTop) - Math.abs(b.top - removedTop))
    .slice(0, 20).map(({id, top}) => ({id, top}));
  return {view, scrollY: window.scrollY, anchors};
}

export function restoreShoppingPosition(position: ShoppingPosition): void {
  const root = document.querySelector<HTMLElement>(`[data-shopping-view="${position.view}"]`);
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-shopping-product-id]'));
  for (const anchor of position.anchors) {
    const item = items.find(node => node.dataset.shoppingProductId === anchor.id);
    if (item) {
      const target = Math.max(0, window.scrollY + item.getBoundingClientRect().top - anchor.top);
      if (Math.abs(window.scrollY - target) > 0.5) window.scrollTo(0, target);
      return;
    }
  }
  if (Math.abs(window.scrollY - position.scrollY) > 0.5) window.scrollTo(0, position.scrollY);
}

export function saveShoppingPosition(view: ShoppingView): void {
  const position = captureShoppingPosition(view);
  if (position) write(key(view), JSON.stringify(position));
}

export function loadShoppingPosition(view: ShoppingView): ShoppingPosition | null {
  const saved = read(key(view));
  if (saved) {
    try {
      const value: unknown = JSON.parse(saved);
      if (value && typeof value === 'object' && 'view' in value && value.view === view && 'scrollY' in value && typeof value.scrollY === 'number' && 'anchors' in value && Array.isArray(value.anchors) && value.anchors.every((a: unknown) => a && typeof a === 'object' && 'id' in a && typeof a.id === 'string' && 'top' in a && typeof a.top === 'number')) return value as ShoppingPosition;
    } catch { /* Ignore an invalid saved position. */ }
  }
  // Preserve the position saved by the previous version of Shopping.
  const legacy = view === 'list' ? read('shi-shopping-scroll') : null;
  if (legacy !== null && legacy.trim() !== '' && Number.isFinite(Number(legacy))) {
    remove('shi-shopping-scroll');
    return {view, scrollY: Number(legacy), anchors: []};
  }
  return null;
}

/** A purchase elsewhere should not anchor a return to the purchased item. */
export function excludePurchasedFromSavedPositions(id: number): void {
  for (const view of ['list', 'mode'] as const) {
    const position = loadShoppingPosition(view);
    if (position) write(key(view), JSON.stringify({...position, anchors: position.anchors.filter(anchor => anchor.id !== String(id))}));
  }
}
