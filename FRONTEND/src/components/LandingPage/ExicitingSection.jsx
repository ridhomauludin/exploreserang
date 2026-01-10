import { Card } from "flowbite-react";

const ExcitingSection = () => (
  <div className=" mx-auto  py-8" id="features">
    {/* Header */}
    <div className="flex flex-col items-center text-center space-y-4 mb-8 sm:flex-row sm:text-left sm:justify-between sm:items-start">
      <h2 className="text-2xl sm:text-3xl font-bold max-w-80">
        Exciting Experiences Await You!
      </h2>
      <p className="text-gray-700 text-base max-w-md">
        At Explore Serang, we offer tailored travel experiences to match your
        adventure goals, providing the inspiration and tools for unforgettable
        journeys.
      </p>
    </div>

    {/* Cards Section */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="transition-transform transform hover:scale-105 duration-300 ease-in-out">
        <Card>
          <h3 className="text-xl sm:text-2xl text-sky-600 font-bold leading-6">
            Destination
          </h3>
          <p className="text-gray-500 text-sm line-clamp-4">
            Temukan berbagai tempat wisata terbaik di Kota Serang. Dilengkapi informasi jam buka, harga tiket, foto, dan rute lokasi.
          </p>
        </Card>
      </div>
      <div className="transition-transform transform hover:scale-105 duration-300 ease-in-out">
        <Card>
          <h3 className="text-xl sm:text-2xl text-sky-600 font-bold leading-6">
            Video Content
          </h3>
          <p className="text-gray-500 text-sm line-clamp-4">
            Nikmati konten video wisata Serang. Rasakan pengalaman visual dari destinasi yang ingin Anda kunjungi.
          </p>
        </Card>
      </div>
      <div className="transition-transform transform hover:scale-105 duration-300 ease-in-out">
        <Card>
          <h3 className="text-xl sm:text-2xl text-sky-600 font-bold leading-6">
            Review Destination
          </h3>
          <p className="text-gray-500 text-sm line-clamp-4">
            Lihat ulasan dari wisatawan lain sebelum Anda datang. Bagikan pengalaman Anda untuk membantu pengunjung lainnya.
          </p>
        </Card>
      </div>
      <div className="transition-transform transform hover:scale-105 duration-300 ease-in-out">
        <Card>
          <h3 className="text-xl sm:text-2xl text-sky-600 font-bold leading-6">
            Chat AI
          </h3>
          <p className="text-gray-500 text-sm line-clamp-4">
            Dapatkan rekomendasi cepat dengan asisten wisata berbasis kecerdasan buatan. Tanya jam buka, arah lokasi, paket wisata, dan masih banyak lagi.
          </p>
        </Card>
      </div>
    </div>
  </div>
);

export default ExcitingSection;
