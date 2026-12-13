
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CustomerLayout from "./layouts/CustomerLayout";

import HomePage from "./pages/customer/HomePage";
import ShopPage from "./pages/customer/ShopPage";
import ProductDetailsPage from "./pages/customer/ProductDetailsPage";

function App() {

  return (
    <BrowserRouter>

      <Routes>

        <Route element={<CustomerLayout />}>

          <Route path="/" element={<HomePage />} />

          <Route path="/shop" element={<ShopPage />} />

          <Route
            path="/product/:id"
            element={<ProductDetailsPage />}
          />

          {/* Temporary routes */}
          <Route
            path="*"
            element={<HomePage />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;
