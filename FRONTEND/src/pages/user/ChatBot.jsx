import { useState, useEffect, useRef } from "react";
import { Button, Alert } from "flowbite-react";
import ChatWindow from "../../components/User/ChatBot/ChatWindow";
import InputForm from "../../components/User/ChatBot/InputForm";
import { handleChatSubmit } from "../../services/servicesgemini/chatUtilsGemini";
import { HiRefresh } from "react-icons/hi";
import useAuthStore from "../../store/authStore";

function ChatBot() {
  const [prompt, setPrompt] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { auth, registerAuth } = useAuthStore();

  const currentAuth = auth || registerAuth;

  // Refs untuk menjaga nilai terbaru di event handler
  const chatHistoryRef = useRef(chatHistory);
  const loadingRef = useRef(loading);

  useEffect(() => {
    chatHistoryRef.current = chatHistory;
  }, [chatHistory]);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  const handleSubmit = (event) => {
    if (event?.preventDefault) {
      event.preventDefault();
    }

    handleChatSubmit({
      event: event || { preventDefault: () => { } },
      prompt,
      setLoading,
      setError,
      setChatHistory,
      chatHistory,
      setPrompt,
      auth: currentAuth,
    });
  };

  // Handle suggested question dari WelcomeChat
  useEffect(() => {
    const handleSuggestedQuestion = (event) => {
      const question = event.detail;
      if (question && !loadingRef.current) {
        handleChatSubmit({
          event: { preventDefault: () => { } },
          prompt: question,
          setLoading,
          setError,
          setChatHistory,
          chatHistory: chatHistoryRef.current,
          setPrompt,
          auth: currentAuth,
        });
      }
    };

    window.addEventListener("suggestedQuestion", handleSuggestedQuestion);
    return () => {
      window.removeEventListener("suggestedQuestion", handleSuggestedQuestion);
    };
  }, [currentAuth]);

  const handleRefresh = () => {
    setChatHistory([]);
    setError("");
    setPrompt("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  return (
    <div className="w-full max-w-sm mt-6 mb-8 space-y-4 md:max-w-full md:w-full rounded-none font-poppins">
      <h1 className="text-2xl leading-5 font-bold text-center text-sky-600">
        Explore Serang Assistant
      </h1>
      <p className="text-center text-gray-500 text-sm -mt-2">
        Asisten perjalanan pintar untuk kamu
      </p>

      <ChatWindow
        chatHistory={chatHistory}
        loading={loading}
        auth={currentAuth}
      />

      {error && (
        <Alert color="failure" className="mb-4" onDismiss={() => setError("")}>
          <span>{error}</span>
        </Alert>
      )}

      <InputForm
        prompt={prompt}
        setPrompt={setPrompt}
        loading={loading}
        handleSubmit={handleSubmit}
        handleKeyDown={handleKeyDown}
      />

      {chatHistory.length > 0 && (
        <Button
          onClick={handleRefresh}
          color="customBlue"
          className="w-full max-w-xs mx-auto"
          size="lg"
          disabled={loading}
        >
          Mulai Chat Baru
          <HiRefresh className="ml-3 h-6 w-5" />
        </Button>
      )}
    </div>
  );
}

export default ChatBot;
