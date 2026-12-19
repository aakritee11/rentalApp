import  { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../styles/ChatBot.css";
import AssistantIcon from '@mui/icons-material/Assistant';
import CloseIcon from '@mui/icons-material/Close';

const API_URL = import.meta.env.VITE_API_URL;
 

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]); // sent back to the server
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! Tell me what kind of place you're looking for." },
  ]);
  const bottomRef = useRef(null);
  const { pathname } = useLocation();
const listingId = pathname.match(/\/listings\/([^/]+)/)?.[1];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL+'/api/chat', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ message: text, history, listingId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setHistory(data.history);
      setMessages((m) => [
        ...m,
        { role: "bot", text: data.reply, listings: data.listings },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button className="chat-fab" onClick={() => setOpen(!open)}>
        {open ? <CloseIcon/> : <AssistantIcon/>}
      </button>

      {open && (
        <div className="chat-window">
          <div className="chat-header">RentNepal Assistant</div>

          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                <p>{m.text}</p>
                {m.listings?.map((l) => (
                  <a key={l.id} className="listing-card" href={`/listings/${l.id}`}>
                    <strong>{l.title}</strong>
                    <span>
                      Rs {l.price?.toLocaleString()} · {l.bedrooms} BHK · {l.location}
                    </span>
                  </a>
                ))}
              </div>
            ))}
            {loading && <div className="msg bot"><p>Typing…</p></div>}
            <div ref={bottomRef} />
          </div>

          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="e.g. 2BHK in Patan under 25k"
            />
            <button onClick={send} disabled={loading}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
