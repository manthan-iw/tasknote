import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Hash, Trash2 } from "lucide-react";
import { CHANNELS, subscribeToChannelMessages, sendMessage, deleteMessage } from "../firebase/chatService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function ChatPage() {
  const { user } = useAuth();
  const [activeChannel, setActiveChannel] = useState("general");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeToChannelMessages(activeChannel, setMessages);
    return () => unsub();
  }, [activeChannel]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const currentText = text;
    setText("");

    try {
      await sendMessage(activeChannel, user, currentText);
    } catch (err) {
      console.error("Chat send error:", err);
      toast.error("Failed to send message: " + (err.message || "Please check Firestore rules"));
    }
  };


  const handleDeleteMessage = async (msgId) => {
    await deleteMessage(activeChannel, msgId);
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    toast.success("Message deleted 🗑️");
  };

  const channelObj = CHANNELS.find((c) => c.id === activeChannel) || CHANNELS[0];

  return (
    <div className="chat-container">
      {/* Channels Sidebar */}
      <div className="card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", padding: "6px 12px 10px", letterSpacing: 0.8 }}>
          Team Channels
        </div>
        {CHANNELS.map((ch) => (
          <div
            key={ch.id}
            className={`chat-channel-item ${activeChannel === ch.id ? "active" : ""}`}
            onClick={() => setActiveChannel(ch.id)}
          >
            <Hash size={16} style={{ color: activeChannel === ch.id ? "var(--purple-light)" : "var(--text-muted)" }} />
            <span>{ch.name.replace("#", "")}</span>
          </div>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="card" style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
        {/* Channel Header */}
        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
              <Hash size={18} style={{ color: "var(--purple-light)" }} /> {channelObj.name}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{channelObj.desc}</div>
          </div>
        </div>

        {/* Message History */}
        <div style={{ flex: 1, padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((m) => {
            const isMe = m.senderId === user?.uid;
            return (
              <div key={m.id} className={`chat-message-bubble ${isMe ? "me" : ""}`}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: isMe ? "var(--purple-light)" : "var(--cyan-light)" }}>
                      {m.senderName}
                    </span>
                    <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                      {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    title="Delete Message"
                    onClick={() => handleDeleteMessage(m.id)}
                    style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 2 }}
                  >
                    <Trash2 size={12} style={{ color: "var(--red-light)", opacity: 0.7 }} />
                  </button>
                </div>
                <div style={{ fontSize: 14, color: "var(--text-primary)", wordBreak: "break-word" }}>{m.text}</div>
              </div>
            );
          })}
          {messages.length === 0 && (
            <div style={{ textAlign: "center", margin: "auto", color: "var(--text-muted)", fontSize: 13 }}>
              💬 No messages in {channelObj.name} yet. Start the conversation!
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} style={{ padding: 14, borderTop: "1px solid var(--border)", background: "rgba(255,255,255,0.02)", display: "flex", gap: 10 }}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message ${channelObj.name}...`}
            className="form-input"
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">
            <Send size={16} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
