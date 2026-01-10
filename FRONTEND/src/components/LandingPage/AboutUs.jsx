import { Button } from "flowbite-react";
import { Link } from "react-router-dom";

const AboutUs = () => (
  <div className="py-6 md:py-16 " id="about">
    <div className="mx-auto grid lg:grid-cols-2 items-start gap-20">
      {/* Bagian Teks */}
      <div className="flex flex-col justify-start">
        <h2 className="text-sky-600 font-bold text-3xl mt-1 mb-10">Explore Serang</h2>

        {/* Gambar hanya muncul di bawah judul untuk mobile */}
        <div className="block lg:hidden mb-6">
          <img
            src="/LandingPage/AboutUs.jpg"
            alt="About Explore Serang"
            className="rounded-lg shadow-md max-w-full h-auto object-cover"
          />
        </div>

        <p className="text-gray-600 text-base leading-6 text-justify max-w-[630px] w-full">
          Explore Serang adalah platform digital sistem informasi pariwisata Kota Serang yang dirancang untuk memudahkan wisatawan dan masyarakat dalam menjelajahi berbagai destinasi wisata serta tempat-tempat menarik yang ada di Kota Serang. Melalui satu platform terintegrasi, pengguna dapat menemukan informasi lengkap seputar wisata alam, wisata budaya, wisata religi, kuliner khas, hingga ruang publik dan lokasi bersejarah yang menjadi identitas Kota Serang.
        </p>
        <Link to="/login" className="w-fit">
          <Button color="customBlue" className="mt-8 w-44" size="lg">
            Let&apos;s Go Explore!
          </Button>
        </Link>
      </div>

      {/* Bagian Gambar (tetap berdampingan dengan teks pada desktop) */}
      <div className="hidden lg:flex justify-center">
        <img
          src="/LandingPage/AboutUs.jpg"
          alt="About Explore Serang"
          className="rounded-lg shadow-md max-w-[700px] w-full h-[380px] object-center"
        />
      </div>
    </div>
  </div>
);

export default AboutUs;
