import { useMemo, useCallback, useEffect } from "react";
import type { CartItem, Totals } from "../redux/cart.api";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import {
  deselectItem,
  pruneSelectedItems,
  setSelectedItems,
  toggleSelectedItem,
} from "../redux/cart.slice";

// `cartItems` is undefined while the cart is still loading; we only prune the
// stored selection once real data has arrived, otherwise a loading render
// would wipe every saved selection.
export const useCart = (cartItems?: CartItem[]) => {
  const dispatch = useAppDispatch();
  const storedIds = useAppSelector((state) => state.cartUI.selectedItemIds);
  const items = useMemo(() => cartItems ?? [], [cartItems]);

  useEffect(() => {
    if (cartItems) {
      dispatch(pruneSelectedItems(cartItems.map((item) => item.id)));
    }
  }, [cartItems, dispatch]);

  // Only ids that are actually in the current cart count as selected, so a
  // stale id can never be sent to checkout or inflate the count.
  const selectedItems = useMemo(() => {
    const stored = new Set(storedIds);
    return new Set(items.filter((item) => stored.has(item.id)).map((item) => item.id));
  }, [storedIds, items]);

  // Memoized values
  const selectedItemsData = useMemo(
    () => items.filter((item) => selectedItems.has(item.id)),
    [items, selectedItems],
  );

  const selectAll = items.length > 0 && selectedItemsData.length === items.length;

  const estimatedTotals: Totals = useMemo(() => {
    const subtotal = selectedItemsData.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const gst = subtotal * 0.18;
    return { subtotal, gst, total: subtotal + gst };
  }, [selectedItemsData]);

  // Handlers
  const handleSelectItem = useCallback(
    (cartItemId: number) => dispatch(toggleSelectedItem(cartItemId)),
    [dispatch],
  );

  const handleSelectAll = useCallback(() => {
    dispatch(setSelectedItems(selectAll ? [] : items.map((item) => item.id)));
  }, [dispatch, selectAll, items]);

  const clearSelectedItem = useCallback(
    (cartItemId: number) => dispatch(deselectItem(cartItemId)),
    [dispatch],
  );

  return {
    selectedItems,
    selectedItemsData,
    selectAll,
    totals: estimatedTotals,
    handleSelectItem,
    handleSelectAll,
    clearSelectedItem,
    selectedCount: selectedItems.size,
  };
};
