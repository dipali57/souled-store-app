import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Cart item selection lives here (not in component state) so it survives
// navigating away from /cart, and is mirrored to localStorage so it also
// survives a page refresh. Stored as an array because Redux state must be
// serializable (no Set).
export const CART_SELECTION_STORAGE_KEY = "cart:selectedItemIds";

const loadSelection = (): number[] => {
  try {
    const raw = localStorage.getItem(CART_SELECTION_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "number") : [];
  } catch {
    return [];
  }
};

export const saveSelection = (ids: number[]) => {
  try {
    if (ids.length) {
      localStorage.setItem(CART_SELECTION_STORAGE_KEY, JSON.stringify(ids));
    } else {
      localStorage.removeItem(CART_SELECTION_STORAGE_KEY);
    }
  } catch {
    // storage unavailable (private mode etc.) – selection still works in memory
  }
};

interface CartUIState {
  isDrawerOpen: boolean;
  selectedItemIds: number[];
}

const initialState: CartUIState = {
  isDrawerOpen: false,
  selectedItemIds: loadSelection(),
};

const cartSlice = createSlice({
  name: 'cartUI',
  initialState,
  reducers: {
    openCartDrawer: (state) => {
      state.isDrawerOpen = true;
    },
    closeCartDrawer: (state) => {
      state.isDrawerOpen = false;
    },
    toggleCartDrawer: (state) => {
      state.isDrawerOpen = !state.isDrawerOpen;
    },
    toggleSelectedItem: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      state.selectedItemIds = state.selectedItemIds.includes(id)
        ? state.selectedItemIds.filter((x) => x !== id)
        : [...state.selectedItemIds, id];
    },
    setSelectedItems: (state, action: PayloadAction<number[]>) => {
      state.selectedItemIds = action.payload;
    },
    deselectItem: (state, action: PayloadAction<number>) => {
      state.selectedItemIds = state.selectedItemIds.filter((x) => x !== action.payload);
    },
    // Drop ids that are no longer in the cart (removed, moved to wishlist, ordered).
    pruneSelectedItems: (state, action: PayloadAction<number[]>) => {
      const valid = new Set(action.payload);
      const kept = state.selectedItemIds.filter((id) => valid.has(id));
      if (kept.length !== state.selectedItemIds.length) {
        state.selectedItemIds = kept;
      }
    },
    clearSelectedItems: (state) => {
      state.selectedItemIds = [];
    },
  },
});

export const {
  openCartDrawer,
  closeCartDrawer,
  toggleCartDrawer,
  toggleSelectedItem,
  setSelectedItems,
  deselectItem,
  pruneSelectedItems,
  clearSelectedItems,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
