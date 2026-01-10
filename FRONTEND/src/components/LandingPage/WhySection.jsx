import { List } from "flowbite-react";

const WhySection = () => (
  <div className="py-16 px-4 lg:px-0">
    <div className="md:grid grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-20">
      {/* Bagian Gambar */}
      {/* Gambar hanya muncul di bawah judul untuk mobile */}
      <div className="block lg:hidden mb-4 ">
        <img
          src="/LandingPage/TripWise.jpg"
          alt="About Explore Serang"
          className="rounded-lg shadow-md max-w-full h-auto object-cover"
        />
      </div>

      <div className="hidden md:flex justify-center">
        <img
          src="/LandingPage/TripWise.jpg" // Ganti dengan path gambar yang sesuai
          alt="Why Explore Serang"
          className="rounded-lg shadow-md w-full  lg:max-w-[700px] h-[380px] "
        />
      </div>

      {/* Bagian Konten */}
      <div>
        <h3 className="text-sky-600 font-semibold text-lg lg:text-xl mb-2">
          Why Explore Serang
        </h3>

        <p className="text-gray-600 mb-6 text-left ">
          Explore Serang hadir sebagai solusi digital untuk memudahkan wisatawan dan masyarakat dalam menemukan informasi pariwisata Kota Serang secara lengkap.
        </p>

        {/* List menggunakan Flowbite */}
        <div className="flex flex-col lg:flex-row space-y-3 md:space-y-0 md:space-x-7 ">
          <List className="space-y-3 ">
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Informasi Pariwisata Terlengkap
            </List.Item>
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Mendukung Pariwisata Lokal
            </List.Item>
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Asisten Wisata Berbasis AI
            </List.Item>
          </List>
          <List className="space-y-3">
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Informasi Terpercaya
            </List.Item>
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Informasi Terupdate
            </List.Item>
            <List.Item
              icon={() => (
                <img src="/LandingPage/Checkbox.svg" className="mr-2 w-5 h-5" />
              )}
            >
              Hadir Dalam Satu Platform Pariwisata
            </List.Item>
          </List>
        </div>
      </div>
    </div>
  </div>
);

export default WhySection;
