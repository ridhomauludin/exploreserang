import { Link } from "react-router-dom";

const HeroSection = () => (
  <div
    className="bg-cover bg-center h-[515px] sm:h-[450px] md:h-[515px] flex items-center justify-center my-5 rounded-xl"
    style={{ backgroundImage: "url('/LandingPage/Hero-Section.jpg')" }}
  >
    <div className="text-center text-white font-poppins px-4">
      {/* Judul */}
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2">
        Discover Your Next Adventure!
      </h1>
      <p className="text-sm sm:text-base md:text-lg mb-4">
        From dream destinations to detailed plans, we've got you covered.
      </p>
      {/* Tombol */}
      <Link
        to="/login"
        className="inline-block px-4 sm:px-6 py-2 bg-sky-500 rounded-md hover:bg-sky-700 text-sm sm:text-base"
      >
        Explore Now
      </Link>
    </div>
  </div>
);

export default HeroSection;
