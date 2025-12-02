import useAuthStore from "../../../store/authStore";

const WelcomeChat = () => {
  const { auth, registerAuth } = useAuthStore();
  const user = auth || registerAuth || {};
  const userName = user.first_name || "Traveler";

  const suggestedQuestions = [
    "Wisata pantai di Anyer Cilegon",
    "Tempat wisata keluarga di Serang",
    "Destinasi alam di Banten",
    "Wisata sejarah Banten Lama",
  ];

  return (
    <div className="flex flex-col h-full justify-center">
      {/* Header */}
      <div className="flex flex-col items-center mb-6">
        <img
          src="/Chat/chatbot.jpg"
          alt="TripWise Assistant"
          className="w-20 h-20 rounded-full mb-3 shadow-md"
        />
        <h2 className="text-lg font-semibold text-gray-800">
          Halo, {userName}! 👋
        </h2>
        <p className="text-center text-gray-500 text-sm mt-1">
          Aku TripWise Travel Companion, siap membantu perjalananmu!
        </p>
      </div>

      {/* Welcome Message */}
      <div className="flex justify-start items-start space-x-3 px-2 mb-6">
        <img
          src="/Chat/chatbot.jpg"
          alt="TripWise Assistant"
          className="w-8 h-8 rounded-full flex-shrink-0"
        />
        <div className="text-gray-800 text-sm leading-relaxed bg-slate-100 p-4 rounded-lg rounded-tl-none">
          <p className="mb-2">
            Hai! Aku di sini untuk membantu kamu menemukan destinasi wisata terbaik di <strong>Serang, Cilegon</strong>, dan sekitarnya! 🏖️
          </p>
          <p>Tanyakan tentang:</p>
          <ul className="list-disc pl-4 mt-1 space-y-0.5 text-gray-600">
            <li>Wisata pantai di Anyer & Carita</li>
            <li>Tempat bersejarah di Banten Lama</li>
            <li>Destinasi alam di Pandeglang & Lebak</li>
            <li>Tips perjalanan di wilayah Banten</li>
          </ul>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="px-2">
        <p className="text-xs text-gray-500 mb-2">Coba tanyakan:</p>
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((question, index) => (
            <button
              key={index}
              className="text-xs bg-sky-50 text-sky-600 px-3 py-1.5 rounded-full border border-sky-200 hover:bg-sky-100 transition-colors"
              onClick={() => {
                // Trigger input dengan pertanyaan yang dipilih
                const event = new CustomEvent("suggestedQuestion", {
                  detail: question,
                });
                window.dispatchEvent(event);
              }}
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeChat;

