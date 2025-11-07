import { GoogleGenerativeAI, HarmCategory } from "@google/generative-ai";

const GEMINI_API_KEY = import.meta.env.VITE_API_KEY_GEMINI;
const GEMINI_MODEL =
  import.meta.env.VITE_GEMINI_MODEL || "gemini-2.5-flash";

if (!GEMINI_API_KEY) {
  // Surface a helpful warning during development build
  console.warn(
    "Gemini API key is not configured. Set VITE_API_KEY_GEMINI in your .env file."
  );
}

// Fungsi untuk memulai chat dengan Gemini AI
export const getGeminiResponse = async (prompt, chatHistory) => {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  try {
    // Inisialisasi Google Generative AI dengan API Key
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // Konfigurasi model generatif
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      safetySettings: [
        { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT },
      ],
      generationConfig: {
        maxOutputTokens: 250,
        temperature: 0.8,
      },
    });

    // Mulai sesi chat menggunakan riwayat chat yang ada
    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessageStream(prompt);

    // Gabungkan hasil stream menjadi teks utuh
    let aiResponse = "";
    for await (const chunk of result.stream) {
      aiResponse += chunk.text();
    }

    return aiResponse; // Kembalikan respon AI
  } catch (error) {
    console.error("Error in Gemini API call:", error);
    if (error?.message?.includes("404")) {
      throw new Error(
        `Model ${GEMINI_MODEL} tidak tersedia untuk endpoint ini. Atur VITE_GEMINI_MODEL di .env ke model yang didukung (mis. gemini-1.5-flash-latest).`
      );
    }
    throw new Error("Failed to fetch response from Gemini AI.");
  }
};
