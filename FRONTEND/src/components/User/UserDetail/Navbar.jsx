import { Navbar } from "flowbite-react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { HiArrowLeft, HiHome, HiLocationMarker } from "react-icons/hi";

const HeaderProfile = () => {
  const { section } = useParams();
  const navigate = useNavigate();

  // Format nama halaman berdasarkan parameter `section`
  const pageTitle = section ? section.replace(/-/g, " ") : "Profile";

  return (
    <Navbar
      fluid
      rounded
      className="border-b w-full border-b-[#ABB1BC] sticky top-0 bg-white z-10"
    >
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Go back"
        >
          <HiArrowLeft size={20} className="text-gray-600" />
        </button>
        <Navbar.Brand href="/home" aria-label="Home">
          <img
            src="/logo2.png"
            alt="Explore Serang logo"
            className="h-12 w-auto sm:h-16"
          />
        </Navbar.Brand>
      </div>
      <div className="flex flex-row gap-3 items-center">
        <div className="hidden md:block">
          <p className="text-xl text-[#0C4A6E] font-bold">{pageTitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          to="/home"
          className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
        >
          <HiHome size={18} />
          <span className="hidden sm:inline">Home</span>
        </Link>
        <Link
          to="/destinasi"
          className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
        >
          <HiLocationMarker size={18} />
          <span className="hidden sm:inline">Destinations</span>
        </Link>
      </div>
    </Navbar>
  );
};

export default HeaderProfile;
