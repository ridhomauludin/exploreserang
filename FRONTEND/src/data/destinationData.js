// destinationData.js
// Entire dataset scoped to destinations in and around Serang City (Banten)
const Datadestinations = [
  {
    id: 1,
    name: "Masjid Agung Banten",
    address: "Kompleks Banten Lama, Kasemen, Serang",
    images: [
      {
        id: 1,
        destination_id: 1,
        url: "https://images.unsplash.com/photo-1529429617124-aee711a70412?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Masjid Agung Banten adalah ikon sejarah Kesultanan Banten dengan arsitektur perpaduan Jawa, Arab, dan Belanda. Area ini ramai dengan ziarah serta wisata budaya setiap akhir pekan.",
    openingHours: "05:00 - 22:00",
    city: "Serang",
    position: [-6.0377, 106.1614],
    cost: 0,
    facilities: ["Parking", "Prayer Area", "Guided Tour", "Souvenir Stalls"],
    videoContent: [
      {
        title: "Tur sejarah Masjid Agung Banten",
        video: "https://www.youtube.com/embed/vG3_7J9V7kk",
      },
      {
        title: "Pesona Banten Lama dari udara",
        video: "https://www.youtube.com/embed/pSOPyCqjw3E",
      },
    ],
  },
  {
    id: 2,
    name: "Keraton Surosowan",
    address: "Jl. Raya Banten Lama, Kasemen, Serang",
    images: [
      {
        id: 2,
        destination_id: 2,
        url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Reruntuhan keraton peninggalan Sultan Maulana Hasanuddin yang menjadi pusat pemerintahan Kesultanan Banten. Dikelilingi parit dan benteng tebal, kompleks ini cocok untuk wisata sejarah.",
    openingHours: "07:00 - 18:00",
    city: "Serang",
    position: [-6.036, 106.164],
    cost: 10000,
    facilities: ["Parking", "Local Guide", "Photo Spot"],
    videoContent: [
      {
        title: "Napak tilas Keraton Surosowan",
        video: "https://www.youtube.com/embed/4d1mVnx0HCU",
      },
      {
        title: "Drone view Keraton Surosowan",
        video: "https://www.youtube.com/embed/5j_q1Mc9bFo",
      },
    ],
  },
  {
    id: 3,
    name: "Benteng Speelwijk",
    address: "Banten Lama, Kasemen, Serang",
    images: [
      {
        id: 3,
        destination_id: 3,
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Benteng peninggalan VOC Belanda ini berada tidak jauh dari pelabuhan tua Banten. Daya tarik utamanya ialah arsitektur bata merah dan mercusuar mini untuk mengamati Selat Sunda.",
    openingHours: "07:00 - 18:00",
    city: "Serang",
    position: [-6.0339, 106.1526],
    cost: 10000,
    facilities: ["Parking", "Information Board", "Rest Area"],
    videoContent: [
      {
        title: "Cerita Benteng Speelwijk",
        video: "https://www.youtube.com/embed/7q-c1Qn8zPg",
      },
      {
        title: "Heritage walk Banten Lama",
        video: "https://www.youtube.com/embed/Xc1Kq0fLMFg",
      },
    ],
  },
  {
    id: 4,
    name: "Vihara Avalokitesvara Banten",
    address: "Jl. Karangantu, Kasemen, Serang",
    images: [
      {
        id: 4,
        destination_id: 4,
        url: "https://images.unsplash.com/photo-1501691223387-dd0500403074?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Vihara tertua di Banten ini berdiri sejak abad ke-17 dan menjadi simbol toleransi warga Serang. Ornamen khas Tiongkok berpadu dengan sentuhan lokal Banten.",
    openingHours: "07:00 - 21:00",
    city: "Serang",
    position: [-6.0346, 106.1503],
    cost: 10000,
    facilities: ["Parking", "Prayer Area", "Cultural Guide"],
    videoContent: [
      {
        title: "Keunikan Vihara Avalokitesvara",
        video: "https://www.youtube.com/embed/8Wf9bH3nrR8",
      },
      {
        title: "Ragam budaya Banten Lama",
        video: "https://www.youtube.com/embed/0hG2Q7gN_yo",
      },
    ],
  },
  {
    id: 5,
    name: "Pantai Anyer",
    address: "Jl. Raya Anyer, Cinangka, Serang",
    images: [
      {
        id: 5,
        destination_id: 5,
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Pantai Anyer menawarkan pasir putih dengan fasilitas resor keluarga, olahraga air, sampai sunset romantis berlatar Gunung Krakatau.",
    openingHours: "06:00 - 20:00",
    city: "Serang",
    position: [-6.114, 105.881],
    cost: 25000,
    facilities: ["Parking", "Toilets", "Snorkeling Gear", "Food Stalls"],
    videoContent: [
      {
        title: "Sunset Anyer",
        video: "https://www.youtube.com/embed/riZpYfSxQhQ",
      },
      {
        title: "Liburan keluarga di Anyer",
        video: "https://www.youtube.com/embed/PE9n64s7b6M",
      },
    ],
  },
  {
    id: 6,
    name: "Pantai Karang Bolong",
    address: "Karang Suraga, Cinangka, Serang",
    images: [
      {
        id: 6,
        destination_id: 6,
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Terkenal dengan tebing karang berlubang menghadap langsung ke Samudra Hindia, pantai ini cocok untuk hunting foto dramatis dan menikmati ombak.",
    openingHours: "06:00 - 19:00",
    city: "Serang",
    position: [-6.223, 105.814],
    cost: 20000,
    facilities: ["Parking", "Gazebo", "Food Court"],
    videoContent: [
      {
        title: "Menikmati tebing Karang Bolong",
        video: "https://www.youtube.com/embed/83PZ_Xmqs5c",
      },
      {
        title: "Spot foto favorit di Serang",
        video: "https://www.youtube.com/embed/dH7dRwM4i_g",
      },
    ],
  },
  {
    id: 7,
    name: "Pulau Sangiang",
    address: "Perairan Selat Sunda, Serang",
    images: [
      {
        id: 7,
        destination_id: 7,
        url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Pulau Sangiang dijuluki the hidden paradise in Sunda Strait karena kombinasi trekking hutan, snorkeling, dan spot sunrise-sunset yang memukau.",
    openingHours: "Open 24 Hours",
    city: "Serang",
    position: [-5.895, 105.948],
    cost: 75000,
    facilities: ["Camping Area", "Snorkeling Guide", "Boat Rental"],
    videoContent: [
      {
        title: "Eksplor Pulau Sangiang",
        video: "https://www.youtube.com/embed/KoGf7Z6h0Jc",
      },
      {
        title: "Snorkeling spot terbaik",
        video: "https://www.youtube.com/embed/nx1iIe8xDgE",
      },
    ],
  },
  {
    id: 8,
    name: "Gunung Pinang",
    address: "Pejaten, Kramatwatu, Serang",
    images: [
      {
        id: 8,
        destination_id: 8,
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Bukit favorit warga Serang untuk menikmati pemandangan kota dari ketinggian dan camping akhir pekan. Jalurnya relatif ramah pemula.",
    openingHours: "05:00 - 19:00",
    city: "Serang",
    position: [-6.153, 106.094],
    cost: 15000,
    facilities: ["Parking", "Camping Ground", "Food Stalls"],
    videoContent: [
      {
        title: "Camping di Gunung Pinang",
        video: "https://www.youtube.com/embed/e0YgZP3Bo4k",
      },
      {
        title: "Tips pendakian santai",
        video: "https://www.youtube.com/embed/_rE8nWwSJlM",
      },
    ],
  },
  {
    id: 9,
    name: "Rawa Danau",
    address: "Padarincang, Serang",
    images: [
      {
        id: 9,
        destination_id: 9,
        url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Kawasan konservasi rawa air tawar terbesar di Pulau Jawa dengan lanskap hijau dan aktivitas bird watching. Cocok untuk wisata edukasi alam.",
    openingHours: "06:00 - 17:00",
    city: "Serang",
    position: [-6.255, 105.969],
    cost: 20000,
    facilities: ["Parking", "Observation Deck", "Local Guide"],
    videoContent: [
      {
        title: "Eksplor Rawa Danau",
        video: "https://www.youtube.com/embed/6V9k1b0Sb9w",
      },
      {
        title: "Bird watching di Serang",
        video: "https://www.youtube.com/embed/6gQh9sE0qLk",
      },
    ],
  },
  {
    id: 10,
    name: "Curug Cigumawang",
    address: "Kecamatan Padarincang, Serang",
    images: [
      {
        id: 10,
        destination_id: 10,
        url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    description:
      "Air terjun tersembunyi di kaki Gunung Pulosari dengan kolam alami berair jernih. Rutenya melewati kebun cengkeh dan persawahan warga.",
    openingHours: "07:00 - 17:00",
    city: "Serang",
    position: [-6.2696, 106.1426],
    cost: 10000,
    facilities: ["Parking", "Changing Room", "Local Guide"],
    videoContent: [
      {
        title: "Petualangan ke Curug Cigumawang",
        video: "https://www.youtube.com/embed/2Rj6Xf4Pw2Q",
      },
      {
        title: "Keindahan air terjun Serang",
        video: "https://www.youtube.com/embed/X4T-2nV6V44",
      },
    ],
  },
];

export default Datadestinations;
