"use client";

import { useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export default function AITutorPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Halo! Saya Guru AI 🤖. Apa yang ingin kamu pelajari hari ini?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: input }];
    setMessages(next);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/ai-tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: next }),
    });
    const data = await res.json();
    setMessages((prev) => [...prev, { role: "assistant", content: data.reply ?? data.error }]);
    setLoading(false);
  }

  return (
    <div className="max-w-md mx-auto px-5 pt-6 pb-24 flex flex-col h-screen">
      <h1 className="font-extrabold text-slate-900 mb-4">🤖 Guru AI</h1>
      <div className="flex-1 overflow-y-auto space-y-3 mb-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user" ? "bg-indigo-600 text-white" : "bg-white shadow-sm"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && <p className="text-xs text-slate-400">Guru AI sedang mengetik...</p>}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Tulis pertanyaanmu..."
          className="flex-1 bg-slate-100 rounded-full px-4 py-2.5 text-sm outline-none"
        />
        <button onClick={send} className="bg-indigo-600 text-white px-4 rounded-full text-sm font-bold">
          Kirim
        </button>
      </div>
    </div>
  );
}
