import { NextRequest, NextResponse } from "next/server";
import { askTutor } from "@/lib/claude";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  const { messages } = await req.json();

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "Pesan tidak valid" }, { status: 400 });
  }

  try {
    const reply = await askTutor(messages);

    // simpan riwayat chat ke database (opsional tapi direkomendasikan)
    await supabase.from("chat_history").insert({
      siswa_id: user.id,
      pesan_user: messages[messages.length - 1].content,
      pesan_ai: reply,
    });

    return NextResponse.json({ reply });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Guru AI sedang sibuk, coba lagi." },
      { status: 500 }
    );
  }
}
