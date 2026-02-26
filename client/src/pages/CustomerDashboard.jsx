import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { ChatWindow } from "../components/ChatWindow";
import { api } from "../api";
import { getSocket } from "../socket";

export function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    let socket;

    async function init() {
      try {
        const res = await api.get("/chat/customer");
        const history = res.data.map((m) => ({
          id: m._id,
          from: m.from === "customer" ? "me" : "other",
          fromLabel: m.from === "customer" ? "You" : "Admin",
          text: m.text,
          createdAt: m.createdAt
        }));
        setMessages(history);
      } catch (err) {
        console.error("Failed to load chat history", err);
      }

      const token = localStorage.getItem("token");
      if (!token) return;
      socket = getSocket(token);

      socket.on("message", (payload) => {
        if (payload.customerId !== user.id && payload.customerId !== user._id) return;
        setMessages((prev) => [
          ...prev,
          {
            id: payload.id,
            from: payload.from === "customer" ? "me" : "other",
            fromLabel: payload.from === "customer" ? "You" : "Admin",
            text: payload.text,
            createdAt: payload.createdAt
          }
        ]);
      });
    }

    init();

    return () => {
      if (socket) {
        socket.off("message");
      }
    };
  }, [user]);

  const handleSendToAdmin = (text) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const socket = getSocket(token);
    socket.emit("customer:message", { text });
  };

  return (
    <div className="page">
      <header className="topbar">
        <h1>Customer Dashboard</h1>
        <div>
          <span className="chip">{user?.email}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="chat-layout">
        <main className="chat-main">
          <ChatWindow
            title="Chat with Admin"
            subtitle="Your messages here will go to the admin."
            messages={messages}
            onSend={handleSendToAdmin}
            placeholder="Write a message to the admin..."
          />
        </main>
      </div>
    </div>
  );
}
