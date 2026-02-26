import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext";
import { api } from "../api";
import { UserList } from "../components/UserList";
import { ChatWindow } from "../components/ChatWindow";
import { getSocket } from "../socket";

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [customerError, setCustomerError] = useState("");
  const [messagesByCustomer, setMessagesByCustomer] = useState({});

  useEffect(() => {
    async function loadCustomers() {
      try {
        setCustomerError("");
        const res = await api.get("/users/customers");
        setCustomers(res.data);
      } catch (err) {
        setCustomerError(err.response?.data?.message || "Failed to load customers");
      } finally {
        setLoadingCustomers(false);
      }
    }
    loadCustomers();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const socket = getSocket(token);

    socket.on("message", (payload) => {
      setMessagesByCustomer((prev) => {
        const existing = prev[payload.customerId] || [];
        const fromIsAdmin = payload.from === "admin";
        return {
          ...prev,
          [payload.customerId]: [
            ...existing,
            {
              id: payload.id,
              from: fromIsAdmin ? "me" : "other",
              fromLabel: fromIsAdmin ? "You" : "Customer",
              text: payload.text,
              createdAt: payload.createdAt
            }
          ]
        };
      });
    });

    return () => {
      socket.off("message");
    };
  }, []);

  const handleSelectCustomer = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const res = await api.get(`/chat/customer/${customer._id}`);
      const history = res.data.map((m) => ({
        id: m._id,
        from: m.from === "admin" ? "me" : "other",
        fromLabel: m.from === "admin" ? "You" : "Customer",
        text: m.text,
        createdAt: m.createdAt
      }));
      setMessagesByCustomer((prev) => ({
        ...prev,
        [customer._id]: history
      }));
    } catch (err) {
      console.error("Failed to load chat history", err);
    }
  };

  const handleSendToCustomer = (text) => {
    if (!selectedCustomer) return;

    const customerId = selectedCustomer._id;
    const token = localStorage.getItem("token");
    if (!token) return;
    const socket = getSocket(token);
    socket.emit("admin:message", { customerId, text });
  };

  const messagesForSelected =
    (selectedCustomer && messagesByCustomer[selectedCustomer._id]) || [];

  return (
    <div className="page">
      <header className="topbar">
        <h1>Admin Dashboard</h1>
        <div>
          <span className="chip">{user?.email}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="chat-layout">
        <aside className="chat-sidebar card">
          <h2>Customers</h2>
          {loadingCustomers ? (
            <div className="loading-text">Loading customers...</div>
          ) : customerError ? (
            <div className="error">{customerError}</div>
          ) : (
            <UserList
              users={customers}
              selectedUserId={selectedCustomer?._id}
              onSelect={handleSelectCustomer}
            />
          )}
        </aside>

        <main className="chat-main">
          {selectedCustomer ? (
            <ChatWindow
              title={selectedCustomer.name || selectedCustomer.email}
              subtitle="Chat with this customer. Only you (admin) see all conversations."
              messages={messagesForSelected}
              onSend={handleSendToCustomer}
              placeholder="Message this customer..."
            />
          ) : (
            <div className="card empty-state-card">
              <h2>Select a customer</h2>
              <p>Choose a customer from the list to start chatting.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
