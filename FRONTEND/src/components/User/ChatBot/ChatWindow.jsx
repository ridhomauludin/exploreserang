import { useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import WelcomeChat from "./WelcomeChat";

const ChatWindow = ({ chatHistory, loading, auth }) => {
  const userAvatar = auth?.file || "/default-user.png";
  const userName =
    auth?.first_name || auth?.username || auth?.email || "Traveler";
  const chatEndRef = useRef(null);
  const containerRef = useRef(null);

  // Auto-scroll ke bawah saat ada pesan baru atau loading berubah
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, loading]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col space-y-4 h-[560px] md:h-[500px] overflow-y-auto rounded-lg pt-0 p-4 mb-4 bg-white scroll-smooth"
    >
      {chatHistory.length === 0 && !loading ? (
        <WelcomeChat />
      ) : (
        <>
          {chatHistory.map((chat, index) => (
            <div key={index} className="flex items-start animate-fadeIn">
              {chat.role === "user" ? (
                <div className="flex justify-end w-full space-x-2">
                  <p className="bg-sky-600 text-white p-3 rounded-xl rounded-tr-none max-w-xl text-md break-words whitespace-pre-wrap">
                    {chat.parts[0]?.text || ""}
                  </p>
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    onError={(e) => {
                      e.target.src = "/default-user.png";
                    }}
                  />
                </div>
              ) : (
                <div className="flex space-x-2 items-start">
                  <img
                    src="/Chat/chatbot.jpg"
                    alt="Explore Serang Assistant"
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="bg-gray-200 text-gray-800 p-3 rounded-xl rounded-tl-none max-w-xl text-sm break-words prose prose-sm">
                    <ReactMarkdown
                      components={{
                        // Custom rendering untuk list items
                        ul: ({ children }) => (
                          <ul className="list-disc pl-4 my-1">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-4 my-1">{children}</ol>
                        ),
                        li: ({ children }) => (
                          <li className="my-0.5">{children}</li>
                        ),
                        p: ({ children }) => (
                          <p className="my-1">{children}</p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold">{children}</strong>
                        ),
                      }}
                    >
                      {chat.parts[0]?.text || ""}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* Loading indicator */}
      {loading && (
        <div className="flex space-x-2 items-start">
          <img
            src="/Chat/chatbot.jpg"
            alt="Explore Serang Assistant"
            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />
          <div className="bg-gray-200 text-gray-800 p-3 rounded-xl rounded-tl-none">
            <div className="flex space-x-1.5">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
            </div>
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={chatEndRef} />
    </div>
  );
};

export default ChatWindow;
