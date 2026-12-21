
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/common/Navbar";
import Sidebar from "../components/common/Sidebar";
import Footer from "../components/common/Footer";
import WearBot from "../components/studio/WearBot";

function CustomerLayout() {

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <Navbar onMenuClick={() => setIsMenuOpen(true)} />

      <Sidebar
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />

      <main>
        <Outlet />
      </main>

      <Footer />
      <WearBot />
    </>
  );
}

export default CustomerLayout;
