// src/layouts/LandingLayout.jsx

import { Outlet, useLocation } from "react-router-dom";

import NavigationBar from "../components/LandingPage/Navbar";

const LandingLayout = () => {
  const location = useLocation();
  const hideNavbar = location.pathname === "/category";

  return (
    <div className=" font-poppins max-w-[1440px] mx-auto">
      {!hideNavbar && <NavigationBar />}
      <div className="container">
        <Outlet />
      </div>
    </div>
  );
};

export default LandingLayout;
