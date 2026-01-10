import useAuthStore from "../../../store/authStore";

const WelcomeChat = () => {
  const { auth, registerAuth } = useAuthStore();
  const user = auth || registerAuth || {};
  const userName = user.first_name || "Traveler";

  const suggestedQuestions = [
    "Wisata keluarga di Kota Serang",
    "Rekomendasi wisata sejarah di Kota Serang",
    "Destinasi alam di Kota Serang",
    "Kuliner khas di Kota Serang",
  ];

  return (
    <div className="flex flex-col h-full justify-center">
      {/* Header */}
      <div className="flex flex-col items-center mb-6">
        <img
          src="/Chat/chatbot.jpg"
          alt="Explore Serang Assistant"
          className="w-20 h-20 rounded-full mb-3 shadow-md"
        />
        <h2 className="text-lg font-semibold text-gray-800">
          Halo, {userName}!
        </h2>
        <p className="text-center text-gray-500 text-sm mt-1">
          Aku Explore Serang Travel Companion, siap membantu perjalananmu di
          Kota Serang!
        </p>
      </div>

      {/* Welcome Message */}
      <div className="flex justify-start items-start space-x-3 px-2 mb-6">
        <img
          src="/Chat/chatbot.jpg"
          alt="Explore Serang Assistant"
          className="w-8 h-8 rounded-full flex-shrink-0"
        />
        <div className="text-gray-800 text-sm leading-relaxed bg-slate-100 p-4 rounded-lg rounded-tl-none">
          <p className="mb-2">
            Hai! Aku di sini untuk membantu kamu menemukan destinasi wisata
            terbaik di <strong>Kota Serang</strong> saja.
          </p>
          <p>Tanyakan tentang:</p>
          <ul className="list-disc pl-4 mt-1 space-y-0.5 text-gray-600">
            <li>Wisata keluarga dan kuliner di Kota Serang</li>
            <li>Tempat bersejarah di Kota Serang</li>
            <li>Destinasi alam dan taman kota di Kota Serang</li>
            <li>Tips perjalanan dalam wilayah Kota Serang</li>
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
