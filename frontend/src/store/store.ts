import { configureStore } from "@reduxjs/toolkit";
import { cartReducer, saveSelection } from "../pages/cart/redux/cart.slice";
import { cartApi } from "../pages/cart/redux/cart.api";
import { productReducer } from "../pages/products/redux/product.slice";
import { productApi } from "../pages/products/redux/product.api";
import { wishlistReducer } from "../pages/wishlist/redux/wishlist.slice";
import { wishlistApi } from "../pages/wishlist/redux/wishlist.api";
import { userReducer } from "../pages/user/redux/user.slice";
import { userApi } from "../pages/user/redux/user.api";
import { orderReducer } from "../pages/orders/redux/orders.slice";
import { orderApi } from "../pages/orders/redux/orders.api";
import { useDispatch, useSelector, type TypedUseSelectorHook } from "react-redux";
import { productsApi } from "../admin/redux/productsApi";
import { ordersApi } from "../admin/redux/ordersApi";
import { usersApi } from "../admin/redux/usersApi";
import { categoriesApi } from "../admin/redux/categoriesApi";
import { reviewsApi } from "../admin/redux/reviewsApi";

export const store = configureStore({
  reducer: {
    product: productReducer,
    [productApi.reducerPath]: productApi.reducer,
    cartUI: cartReducer,
    [cartApi.reducerPath]: cartApi.reducer,
    wishlist: wishlistReducer,
    [wishlistApi.reducerPath]: wishlistApi.reducer,
    user: userReducer,
    [userApi.reducerPath]: userApi.reducer,
    orders: orderReducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,
    [ordersApi.reducerPath]: ordersApi.reducer,
    [usersApi.reducerPath]: usersApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [reviewsApi.reducerPath]: reviewsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      productApi.middleware,
      wishlistApi.middleware,
      cartApi.middleware,
      userApi.middleware,
      orderApi.middleware,
      productsApi.middleware,
      ordersApi.middleware,
      usersApi.middleware,
      categoriesApi.middleware,
      reviewsApi.middleware,
  )
});

// Mirror the cart selection to localStorage so it survives a page refresh.
let lastSelection = store.getState().cartUI.selectedItemIds;
store.subscribe(() => {
  const current = store.getState().cartUI.selectedItemIds;
  if (current !== lastSelection) {
    lastSelection = current;
    saveSelection(current);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

