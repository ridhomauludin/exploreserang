import { getGeminiResponse } from "./geminiApi";
import {
  fetchDestinations,
  fetchNearbyDestinations,
} from "../../utils/apiUtils";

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
  if (!prompt.trim()) return;

  setLoading(true);
  setError("");
  const trimmedPrompt = prompt.trim();
  const userMessage = { role: "user", parts: [{ text: trimmedPrompt }] };
  setChatHistory((prevChatHistory) => [...prevChatHistory, userMessage]);

  try {
    const userId = auth?.id_user;
    const userCityName = auth?.city;
    const username =
      auth?.first_name || auth?.username || auth?.email || "Traveler";
    console.log("User ID:", userId, "username", username);

    const greetingPattern = /^(hi|hello|halo|hai|hey|hola|haii|hallo)\b/i;
    if (greetingPattern.test(trimmedPrompt.toLowerCase())) {
      const greetingReply = `Halo ${username}! Aku TripWise Travel Companion. Tanyakan saja destinasi, rute, atau tips perjalanan yang kamu butuhkan—aku siap bantu.`;
      setChatHistory((prevChatHistory) => [
        ...prevChatHistory,
        { role: "model", parts: [{ text: greetingReply }] },
      ]);
      setPrompt("");
      setLoading(false);
      return;
    }

    const historyForModel = [...chatHistory, userMessage];

    const nearbyPromise = userId
      ? fetchNearbyDestinations(userId)
      : Promise.resolve({ destinations: [], message: "" });
    const allDestinationsPromise = fetchDestinations();

    const [nearbyResult, allDestinationsResult] = await Promise.allSettled([
      nearbyPromise,
      allDestinationsPromise,
    ]);

    let relevantDestinations = [];
    let allDestinations = [];
    const contextWarnings = [];

    if (nearbyResult.status === "fulfilled") {
      relevantDestinations = nearbyResult.value?.destinations || [];
    } else if (userId) {
      console.warn("Failed to load nearby destinations:", nearbyResult.reason);
      contextWarnings.push(
        "Data destinasi di sekitar Anda tidak tersedia saat ini."
      );
    }

    if (allDestinationsResult.status === "fulfilled") {
      allDestinations = allDestinationsResult.value || [];
    } else {
      console.warn(
        "Failed to load destination catalogue:",
        allDestinationsResult.reason
      );
      contextWarnings.push(
        "Daftar destinasi umum tidak dapat dimuat. Gunakan saran perjalanan umum."
      );
    }

    const otherDestinations = allDestinations.filter((destination) => {
      if (!userCityName) return true;
      return (
        destination.city?.name?.toLowerCase() !== userCityName.toLowerCase()
      );
    });

    const recommendations = [
      ...relevantDestinations.slice(0, 3),
      ...otherDestinations.slice(0, 3),
    ];

    console.log("Recommendations:", recommendations);

    const recommendationsInfo = recommendations.length
      ? recommendations
          .map((destination) => {
            const facilities = destination.facilities || "Tidak tersedia";
            const city = destination.city?.name || "Tidak diketahui";
            const address = destination.address || "Alamat tidak tersedia";
            const ticketPrice = destination.ticket_price
              ? `Rp ${destination.ticket_price}`
              : "Gratis";
            const operationalHours =
              destination.operational_hours || "Jam operasional tidak tersedia";
            const description =
              destination.description || "Deskripsi tidak tersedia";

            return `Nama Destinasi: ${destination.name}
Lokasi: ${city}, ${address}
Fasilitas: ${facilities}
Harga Tiket: ${ticketPrice}
Jam Operasional: ${operationalHours}
Deskripsi: ${description}\n`;
          })
          .join("\n")
      : "Tidak ada destinasi yang tersedia dari data internal.";

    console.log("Recommendations Info:", recommendationsInfo);

    const contextNote = contextWarnings.length
      ? `Catatan Sistem: ${contextWarnings.join(" ")}`
      : "";

    const guidance = recommendations.length
      ? `Gunakan daftar destinasi TripWise di atas sebagai sumber utama, lalu lengkapi dengan pengetahuan perjalanan umum (cuaca, tips transportasi, atraksi serupa, budaya lokal) bila relevan.`
      : `Tidak ada data destinasi TripWise yang bisa dipakai. Andalkan pengetahuan perjalanan umum yang kredibel, namun tetap hubungkan jawabanmu dengan konteks pengguna.`;

    const fallbackNote = recommendations.length
      ? ""
      : "Saat menyebut destinasi yang tidak ada di daftar, jelaskan bahwa rekomendasi bersumber dari pengetahuan umum dan sarankan pengguna mengecek halaman destinasi TripWise untuk detail terbaru.";

    const destinationSpecificPrompt = `
  Kamu adalah TripWise Travel Companion, asisten wisata berbahasa Indonesia yang:
    - Memprioritaskan data destinasi TripWise namun tetap fleksibel menggabungkannya dengan wawasan global (misalnya deskripsi kota, musim terbaik, tips kuliner, transportasi, budaya, atau estimasi biaya umum).
    - Selalu jelaskan mengapa rekomendasi cocok dengan preferensi, kota asal, atau kategori pengguna.
    - Berikan struktur jawaban yang mudah dipindai (heading singkat, bullet, atau langkah) bila cocok.
    - Jangan mengarang data spesifik TripWise jika tidak tersedia; gunakan bahasa seperti "berdasarkan pengetahuan umum" saat sumbernya bukan dari database internal.
    - Jika pengguna hanya menyapa atau menanyakan hal ringan, balas dengan sapaan hangat dan tawarkan bantuan.
    - Akhiri dengan ajakan singkat (call-to-action) agar pengguna mengeksplor destinasi TripWise lain.

  Nama Pengguna: ${username}

  ${contextNote}

  Data destinasi TripWise (gunakan sebagai prioritas):
  ${recommendationsInfo}

  Pertanyaan Pengguna: "${prompt}"

  ${guidance}
  ${fallbackNote}
`;

    // Kirim prompt ke AI
    const aiResponse = await getGeminiResponse(
      destinationSpecificPrompt,
      historyForModel
    );
    const safeResponse =
      aiResponse?.trim() ||
      "Maaf, saya belum menemukan jawaban. Silakan coba ajukan pertanyaan lain atau perinci kebutuhan perjalanan kamu.";

    setChatHistory((prevChatHistory) => [
      ...prevChatHistory,
      { role: "model", parts: [{ text: safeResponse }] },
    ]);

    setPrompt("");
  } catch (err) {
    console.error("Error:", err);
    setError("Terjadi kesalahan saat menghasilkan konten.");
    setChatHistory((prevChatHistory) => [
      ...prevChatHistory,
      {
        role: "model",
        parts: [
          {
            text: "Maaf, TripWise Assistant lagi kesulitan terhubung. Coba kirim pertanyaan lagi sebentar lagi atau jelaskan destinasi yang ingin kamu eksplor.",
          },
        ],
      },
    ]);
  } finally {
    setLoading(false);
  }
};
