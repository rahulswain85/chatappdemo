import React, { useEffect, useRef, useState } from "react";

export function ChatWindow({ title, subtitle, messages, onSend, placeholder }) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  };

  return (
    <div className="chat-window card">
      <header className="chat-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="chat-subtitle">{subtitle}</p>}
        </div>
      </header>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              "message-row" + (msg.from === "me" ? " message-row--own" : " message-row--other")
            }
          >
            <div className="message-bubble">
              {msg.fromLabel && <div className="message-meta">{msg.fromLabel}</div>}
              <div className="message-text">{msg.text}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder || "Type a message..."}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
