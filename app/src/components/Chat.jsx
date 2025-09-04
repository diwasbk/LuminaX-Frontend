import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy } from "lucide-react";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Scroll when new user message is added
  useEffect(() => {
    if (messages[messages.length - 1]?.sender === "user") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: "user", text: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post("https://api-luminax-ai-diwas.onrender.com/api/ask", {
        question: input,
      });

      setMessages([
        ...newMessages,
        { sender: "bot", text: res.data.response || "No response" },
      ]);
    } catch (err) {
      setMessages([
        ...newMessages,
        { sender: "bot", text: "⚠️ Error: Could not reach server" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0f172a] text-white">
      {/* Header */}
      <header className="p-4 text-center shadow-lg">
        <h1 className="font-bold text-xl sm:text-2xl md:text-3xl text-[#38bdf8]">
          LuminaX
        </h1>
        <p className="text-sm sm:text-base text-gray-400 mt-1">
          Illuminating conversations with next-gen AI
        </p>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
          >
            {msg.sender === "user" ? (
              <div className="bg-[#38bdf8] text-black px-3 sm:px-4 py-2 rounded-2xl max-w-[85%] sm:max-w-[75%] break-words shadow">
                {msg.text}
              </div>
            ) : (
              <div className="relative bg-gray-700 text-gray-100 px-3 sm:px-4 py-4 sm:py-6 rounded-2xl max-w-[85%] sm:max-w-[75%] break-words shadow-md leading-relaxed">
                {/* Copy button */}
                <button
                  onClick={() => copyToClipboard(msg.text, i)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-[#38bdf8] cursor-pointer transition flex items-center gap-1 text-xs"
                  title="Copy to clipboard"
                >
                  <Copy size={14} />
                  {copiedIndex === i ? "Copied!" : "Copy"}
                </button>

                {/* Bot message */}
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    strong: ({ node, ...props }) => (
                      <strong
                        className="font-semibold text-[#38bdf8]"
                        {...props}
                      />
                    ),
                    p: ({ node, ...props }) => (
                      <p className="mb-2" {...props} />
                    ),
                    ul: ({ node, ...props }) => (
                      <ul
                        className="list-disc list-inside space-y-1 ml-3"
                        {...props}
                      />
                    ),
                    ol: ({ node, ...props }) => (
                      <ol
                        className="list-decimal list-inside space-y-1 ml-3"
                        {...props}
                      />
                    ),
                    code: ({ node, inline, ...props }) =>
                      inline ? (
                        <code
                          className="bg-gray-900 px-1.5 py-0.5 rounded text-[#38bdf8] text-sm"
                          {...props}
                        />
                      ) : (
                        <pre className="bg-gray-900 p-3 rounded-lg overflow-x-auto my-2">
                          <code className="text-[#38bdf8] text-sm" {...props} />
                        </pre>
                      ),
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
              </div>
            )}
          </div>
        ))}

        {/* Loading bubble */}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-2 rounded-2xl bg-gray-700 text-white flex space-x-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 sm:p-4 border-t border-gray-700 flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          className="flex-1 px-3 sm:px-4 py-2 rounded-2xl bg-gray-800 text-white outline-none focus:ring-2 focus:ring-[#38bdf8] w-full"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="px-4 sm:px-6 py-2 rounded-2xl bg-[#38bdf8] text-black font-semibold hover:bg-sky-400 transition disabled:opacity-50 cursor-pointer w-full sm:w-auto"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default Chat