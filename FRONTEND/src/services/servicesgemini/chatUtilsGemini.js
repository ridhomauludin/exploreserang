import { getGeminiResponse } from "./geminiApi";
import {
  fetchDestinations,
  fetchNearbyDestinations,
} from "../../utils/apiUtils";

// Helper function untuk membuat context destinasi
const buildDestinationContext = (recommendations) => {
  if (!recommendations.length) {
    return "Tidak ada destinasi yang tersedia dari database Explore Serang saat ini.";
  }

  return recommendations
    .map((dest, index) => {
      const city = dest.city?.name || "Tidak diketahui";
      const address = dest.address || "Alamat tidak tersedia";
      const ticketPrice = dest.ticket_price
        ? `Rp ${dest.ticket_price.toLocaleString("id-ID")}`
        : "Gratis";
      const operationalHours =
        dest.operational_hours || "Jam operasional tidak tersedia";
      const facilities = dest.facilities || "Tidak tersedia";
      const description = dest.description
        ? dest.description.substring(0, 200) + "..."
        : "Deskripsi tidak tersedia";
      const rating = dest.rating ? `${dest.rating}/5` : "Belum ada rating";
      const category = dest.category?.name || "Umum";

      return `${index + 1}. **${dest.name}**
   - Kategori: ${category}
   - Lokasi: ${city}, ${address}
   - Harga Tiket: ${ticketPrice}
   - Jam Operasional: ${operationalHours}
   - Rating: ${rating}
   - Fasilitas: ${facilities}
   - Deskripsi: ${description}`;
    })
    .join("\n\n");
};

// Default region focus (restricted to Kota Serang)
const DEFAULT_REGION = "Kota Serang";

// Helper function untuk membangun prompt AI
const buildAIPrompt = ({
  username,
  userCity,
  userQuestion,
  destinationContext,
  contextWarnings,
  hasDestinations,
}) => {
  const contextNote = contextWarnings.length
    ? `Catatan: ${contextWarnings.join(" ")}`
    : "";

  const effectiveCity = userCity || DEFAULT_REGION;

  const guidance = hasDestinations
    ? "Prioritaskan data destinasi Explore Serang."
    : "Tidak ada data Explore Serang yang tersedia. Jawab singkat dan minta pengguna mengecek halaman destinasi Explore Serang.";

  return `Konteks Pengguna:
- Nama: ${username}
- Kota/Wilayah Fokus: ${effectiveCity}

${contextNote}

FOKUS UTAMA: Destinasi wisata HANYA di wilayah ${DEFAULT_REGION}.

Data Destinasi Explore Serang yang Tersedia:
${destinationContext}

Pertanyaan Pengguna: "${userQuestion}"

Instruksi:
- ${guidance}
- Jawab hanya jika relevan dengan Kota Serang. Jika pertanyaan di luar Kota Serang, jawab: "Saat ini asisten hanya mendukung Kota Serang."
- Jika lokasi tidak disebut, rekomendasikan destinasi di Kota Serang.
- Berikan jawaban terstruktur dan ringkas (gunakan bullet points jika perlu) serta info praktis (lokasi, harga, jam buka) bila tersedia.
- Jelaskan mengapa rekomendasi cocok dengan konteks pengguna.
- Jangan mengarang data spesifik yang tidak ada di database Explore Serang.`;
};

export const handleChatSubmit = async ({
  event,
  prompt,
  setLoading,
  setError,
  setChatHistory,
  chatHistory,
  setPrompt,
  auth,
}) => {
  event.preventDefault();
  const trimmedPrompt = prompt.trim();
  if (!trimmedPrompt) return;

  setLoading(true);
  setError("");

  // Tambahkan pesan user ke chat history terlebih dahulu
  const userMessage = { role: "user", parts: [{ text: trimmedPrompt }] };
  setChatHistory((prev) => [...prev, userMessage]);
  setPrompt(""); // Clear input segera setelah submit

  try {
    const userId = auth?.id_user;
    const userCityName = auth?.city;
    const username =
      auth?.first_name || auth?.username || auth?.email || "Traveler";

    // Handle greeting dengan respons cepat
    const greetingPattern =
      /^(hi|hello|halo|hai|hey|hola|haii|hallo|selamat\s*(pagi|siang|sore|malam))\b/i;
    if (greetingPattern.test(trimmedPrompt)) {
      const greetingReply = `Halo ${username}! Aku Explore Serang Travel Companion.

Aku bisa membantu kamu untuk:
- Mencari rekomendasi destinasi wisata di Kota Serang
- Memberikan informasi lengkap tentang tempat wisata di Kota Serang
- Tips dan saran perjalanan seputar Kota Serang

Silakan tanyakan apa saja tentang destinasi atau rencana perjalananmu di Kota Serang!`;

      setChatHistory((prev) => [
        ...prev,
        { role: "model", parts: [{ text: greetingReply }] },
      ]);
      setLoading(false);
      return;
    }

    // Fetch data destinasi secara parallel
    const nearbyPromise = userId
      ? fetchNearbyDestinations(userId).catch((err) => {
        console.warn("Failed to fetch nearby:", err);
        return { destinations: [], message: "" };
      })
      : Promise.resolve({ destinations: [], message: "" });

    const allDestinationsPromise = fetchDestinations().catch((err) => {
      console.warn("Failed to fetch all destinations:", err);
      return [];
    });

    const [nearbyResult, allDestinations] = await Promise.all([
      nearbyPromise,
      allDestinationsPromise,
    ]);

    const contextWarnings = [];
    let relevantDestinations = nearbyResult?.destinations || [];

    if (userId && relevantDestinations.length === 0) {
      contextWarnings.push("Data destinasi terdekat tidak tersedia.");
    }

    // Filter destinasi dari kota lain
    const otherDestinations = allDestinations.filter((dest) => {
      if (!userCityName) return true;
      return dest.city?.name?.toLowerCase() !== userCityName.toLowerCase();
    });

    // Gabungkan rekomendasi: nearby (max 5) + other cities (max 5)
    const recommendations = [
      ...relevantDestinations.slice(0, 5),
      ...otherDestinations.slice(0, 5),
    ];

    // Build context untuk AI
    const destinationContext = buildDestinationContext(recommendations);

    // Build prompt untuk AI
    const aiPrompt = buildAIPrompt({
      username,
      userCity: userCityName,
      userQuestion: trimmedPrompt,
      destinationContext,
      contextWarnings,
      hasDestinations: recommendations.length > 0,
    });

    // Kirim ke AI dengan chat history yang sudah ada (tanpa userMessage karena sudah ada di prompt)
    // Kita kirim history sebelumnya saja untuk konteks
    const aiResponse = await getGeminiResponse(aiPrompt, chatHistory);

    const safeResponse =
      aiResponse?.trim() ||
      "Maaf, saya tidak dapat memberikan jawaban saat ini. Silakan coba lagi atau ajukan pertanyaan lain.";

    setChatHistory((prev) => [
      ...prev,
      { role: "model", parts: [{ text: safeResponse }] },
    ]);
  } catch (err) {
    console.error("Chat error:", err);
    const errorMessage =
      err.message || "Terjadi kesalahan saat menghasilkan konten.";
    setError(errorMessage);

    setChatHistory((prev) => [
      ...prev,
      {
        role: "model",
        parts: [
          {
            text: `Maaf, terjadi kesalahan: ${errorMessage}. Silakan coba lagi dalam beberapa saat.`,
          },
        ],
      },
    ]);
  } finally {
    setLoading(false);
  }
};




