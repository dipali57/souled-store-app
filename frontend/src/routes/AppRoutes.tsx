import { Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "../layout/MainLayout";
import { Home } from "../pages/Home";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import { AuthPage } from "../pages/AuthPage";
import AdminRoute from "./AdminRoute";
import PrivateRoute from "./PrivateRoutes";
import { Products } from "../pages/products/Products";
import { Cart } from "../pages/cart/Cart";
import { ProductDetail } from "../pages/products/ProductDetail";
import { WishlistPage } from "../pages/wishlist/Wishlist";
import Orders from "../pages/orders/Orders";
import EditProfile from "../pages/user/components/EditProfile";
import UserDashboard from "../pages/user/UserDashboard";
import { AdminLayout } from "../admin/layout/AdminLayout";
import Dashboard from "../admin/pages/Dashboard";
import ProductsList from "../admin/pages/ProductList";
import OrdersList from "../admin/pages/OrdersList";
import CategoriesList from "../admin/pages/CategoriesList";
import ReviewsList from "../admin/pages/ReviewsList";
import UsersList from "../admin/pages/UsersList";

export const AppRoutes = () => {
  return (
    <Routes>
      {/* ========== PUBLIC ROUTES - Visible to EVERYONE ========== */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        {/* Product listing is public (it is already shown on the home page);
            MEN / WOMEN tabs link here with ?category=men|women */}
        <Route path="/products" element={<Products />} />

        <Route element={<AuthPage />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>
      {/* ========== PROTECTED USER ROUTES - LOGIN REQUIRED ========== */}
      <Route
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route path="/product" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        {/* User Dashboard - only after login */}
        <Route path="/editProfile" element={<EditProfile />} />
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/orders" element={<Orders />} />
      </Route>

      {/* ========== PROTECTED ADMIN ROUTES - ADMIN ONLY ========== */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<ProductsList />} />
        <Route path="orders" element={<OrdersList />} />
        <Route path="users" element={<UsersList />} />
        <Route path="categories" element={<CategoriesList />} />
        <Route path="reviews" element={<ReviewsList />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};
