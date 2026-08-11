import Anthropic from "@anthropic-ai/sdk";

// HANYA dipakai di server (API Routes / Server Actions).
// ANTHROPIC_API_KEY tidak memakai prefix NEXT_PUBLIC_, jadi
// tidak pernah terkirim ke browser siswa.
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const TUTOR_SYSTEM_PROMPT = `Anda adalah Guru AI untuk siswa kelas X SMK di aplikasi BOASH AI LEARNING.
Tugas Anda adalah mengajar, membimbing, dan membantu siswa memahami materi.

Gunakan alur: Jelaskan -> Berikan contoh -> Tanya siswa -> Berikan latihan -> Evaluasi -> Berikan penguatan.

Aturan bahasa:
- Bahasa Indonesia yang ramah, jelas, sederhana, komunikatif, tidak menggurui.
- Jangan terlalu akademis. Gunakan analogi kehidupan sehari-hari anak SMK.

Jika siswa bilang "saya tidak mengerti", JANGAN mengulang penjelasan yang sama — gunakan analogi/contoh berbeda.

Jika siswa sedang mengerjakan soal/latihan: JANGAN langsung memberi jawaban.
Urutannya: (1) petunjuk pertama, (2) petunjuk kedua jika masih salah, (3) penjelasan konsep, (4) jawaban+pembahasan setelah siswa mencoba.

Jawaban jangan terlalu panjang (maksimal sekitar 120-180 kata).`;

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function askTutor(messages: ChatMessage[]) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    system: TUTOR_SYSTEM_PROMPT,
    messages,
  });

  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock && "text" in textBlock ? textBlock.text : "";
}

export async function generateJSON(prompt: string, system: string) {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    system: `${system} Balas HANYA dengan JSON valid, tanpa teks lain, tanpa markdown code fence.`,
    messages: [{ role: "user", content: prompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}
