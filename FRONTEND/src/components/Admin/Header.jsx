import { Avatar, Navbar } from "flowbite-react";
import useAuthStore from "../../store/authStore";

const Header = () => {
  const { auth, registerAuth } = useAuthStore();
  const admin = auth || registerAuth;

  return (
    <Navbar fluid rounded className="border-b w-full border-b-[#ABB1BC] sticky">
      <Navbar.Brand href="/" aria-label="Home">
        <div className="h-8 w-24" aria-hidden="true" />
      </Navbar.Brand>
      <div className="flex flex-row gap-3">
        <Avatar img="" alt="Logo Profile" rounded />
        <div className="hidden md:block">
          <h3 className="text-lg font-semibold">{admin.username}</h3>
          <p className="text-sm text-gray-400">{admin.role}</p>
        </div>
      </div>
    </Navbar>
  );
};

export default Header;
