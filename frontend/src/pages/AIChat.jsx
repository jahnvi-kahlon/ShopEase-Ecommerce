import React, { useState } from "react";
import axios from "axios";

function AIChat() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      setLoading(true);
      setReply("");

      const response = await axios.post(
        "http://localhost:5000/api/ai/chat",
        { message }
      );

      setReply(response.data.reply);
      setMessage("");
    } catch (error) {
      setReply("Sorry! AI Assistant is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-container">
      <div className="ai-card">

        <div className="ai-header">
          <div className="ai-icon">🤖</div>
          <h2>ShopEase AI Assistant</h2>
          <p>Your Personal Shopping Assistant</p>
        </div>

        <div className="ai-content">
          <h3>How can I help you today?</h3>
          <p>
            Ask me about products, prices and your budget!
          </p>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Example: Suggest products under 1500"
            rows="4"
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
          >
            {loading ? "Thinking..." : "Send Message"}
          </button>
        </div>

        {reply && (
          <div className="ai-reply">
            <h3>🤖 ShopEase AI Assistant</h3>
            <p>{reply}</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default AIChat;