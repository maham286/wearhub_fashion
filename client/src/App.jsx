import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";
import { RequireAuth, RequireAdmin } from "./components/guards/Guards";

import HomePage from "./pages/customer/HomePage";
import ShopPage from "./pages/customer/ShopPage";
import ProductDetailsPage from "./pages/customer/ProductDetailsPage";
import AuthPage from "./pages/customer/AuthPage";
import ForgotPasswordPage from "./pages/customer/ForgotPasswordPage";
import CartPage from "./pages/customer/CartPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import OrderSuccessPage from "./pages/customer/OrderSuccessPage";
import AccountPage from "./pages/customer/AccountPage";
import StudioPage from "./pages/customer/StudioPage";
import ColourMatchPage from "./pages/customer/ColourMatchPage";
import SizeAdvisorPage from "./pages/customer/SizeAdvisorPage";
import SnapMatchPage from "./pages/customer/SnapMatchPage";
import WishlistPage from "./pages/customer/WishlistPage";

import AdminLoginPage from "./pages/admin/AdminLoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import ManageProductsPage from "./pages/admin/ManageProductsPage";
import ManageOrdersPage from "./pages/admin/ManageOrdersPage";
import ManageCustomersPage from "./pages/admin/ManageCustomersPage";
import InsightsPage from "./pages/admin/InsightsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* CUSTOMER SIDE */}
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/studio/colour" element={<ColourMatchPage />} />
          <Route path="/studio/size" element={<SizeAdvisorPage />} />
          <Route path="/studio/snap" element={<SnapMatchPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-success/:id" element={<OrderSuccessPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Route>

          <Route path="/orders" element={<Navigate to="/account" replace />} />
          <Route path="*" element={<HomePage />} />
        </Route>

        {/* ADMIN SIDE */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/admin/products" element={<ManageProductsPage />} />
            <Route path="/admin/orders" element={<ManageOrdersPage />} />
            <Route path="/admin/customers" element={<ManageCustomersPage />} />
            <Route path="/admin/insights" element={<InsightsPage />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
