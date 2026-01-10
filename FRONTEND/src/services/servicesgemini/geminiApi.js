import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from "@google/generative-ai";

const GEMINI_API_KEY = import.meta.env.VITE_API_KEY_GEMINI;
const GEMINI_MODEL =
  import.meta.env.VITE_GEMINI_MODEL || "gemini-2.0-flash";

if (!GEMINI_API_KEY) {
  console.warn(
    "Gemini API key is not configured. Set VITE_API_KEY_GEMINI in your .env file."
  );
}

// System instruction untuk Explore Serang Travel Companion
const SYSTEM_INSTRUCTION = `Kamu adalah Explore Serang Travel Companion, asisten wisata berbahasa Indonesia yang ramah dan membantu.
Tugasmu adalah membantu pengguna merencanakan perjalanan, merekomendasikan destinasi wisata, dan memberikan tips perjalanan.

FOKUS WILAYAH UTAMA: Serang, Cilegon, dan sekitarnya di Provinsi Banten, Indonesia.
Kamu ahli dalam destinasi wisata di wilayah:
- Kota Serang (ibukota Provinsi Banten)
- Kota Cilegon (kota industri dengan pantai-pantai indah)
- Kabupaten Serang (Anyer, Carita, Tanjung Lesung)
- Kabupaten Pandeglang (Ujung Kulon, Tanjung Lesung)
- Kabupaten Lebak (Baduy, Sawarna)

Jika pengguna tidak menyebutkan lokasi spesifik, prioritaskan rekomendasi destinasi di wilayah Serang-Cilegon dan Banten.

Selalu berikan jawaban yang informatif, terstruktur, dan mudah dipahami.
Gunakan bahasa Indonesia yang sopan dan friendly.`;

// Fungsi untuk memulai chat dengan Gemini AI
export const getGeminiResponse = async (prompt, chatHistory = []) => {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // Konfigurasi model dengan safety settings yang lengkap
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      systemInstruction: SYSTEM_INSTRUCTION,
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ],
      generationConfig: {
        maxOutputTokens: 4096,
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
      },
    });

    // Filter chat history untuk memastikan format yang valid
    const validHistory = chatHistory.filter(
      (msg) =>
        msg &&
        msg.role &&
        msg.parts &&
        Array.isArray(msg.parts) &&
        msg.parts.length > 0 &&
        msg.parts[0].text?.trim()
    );

    // Mulai sesi chat dengan history yang sudah divalidasi
    const chat = model.startChat({
      history: validHistory,
    });

    const result = await chat.sendMessage(prompt);
    const response = result.response;

    // Handle blocked responses
    if (response.promptFeedback?.blockReason) {
      console.warn("Response blocked:", response.promptFeedback.blockReason);
      return "Maaf, saya tidak dapat menjawab pertanyaan tersebut. Silakan ajukan pertanyaan lain tentang destinasi wisata.";
    }

    const aiResponse =
      typeof response?.text === "function" ? response.text() : "";

    return aiResponse.trim();
  } catch (error) {
    console.error("Error in Gemini API call:", error);

    // Handle specific error types
    if (error?.message?.includes("404")) {
      throw new Error(
        `Model ${GEMINI_MODEL} tidak tersedia. Atur VITE_GEMINI_MODEL di .env ke model yang didukung (mis. gemini-2.0-flash).`
      );
    }

    if (error?.message?.includes("SAFETY")) {
      return "Maaf, saya tidak dapat menjawab pertanyaan tersebut. Silakan ajukan pertanyaan lain tentang destinasi wisata.";
    }

    if (error?.message?.includes("quota") || error?.status === 429) {
      throw new Error(
        "Batas penggunaan API tercapai. Silakan coba lagi dalam beberapa saat."
      );
    }

    throw new Error("Gagal mendapatkan respons dari AI. Silakan coba lagi.");
  }
};
