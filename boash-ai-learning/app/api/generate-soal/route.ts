import { NextRequest, NextResponse } from "next/server";
import { generateJSON } from "@/lib/claude";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  // pastikan hanya guru yang boleh generate soal massal
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "guru" && profile?.role !== "admin") {
    return NextResponse.json({ error: "Hanya guru yang bisa membuat soal" }, { status: 403 });
  }

  const { materi, jumlah, jenis, tingkat } = await req.json();

  const prompt = `Buatkan ${jumlah} soal ${jenis} tentang "${materi}" untuk siswa kelas X SMK, tingkat kesulitan ${tingkat}.
Balas dalam format JSON array, setiap elemen:
{
  "soal": "teks soal",
  "opsi": ["opsi A", "opsi B", "opsi C", "opsi D"],
  "kunci": "opsi yang benar",
  "pembahasan": "penjelasan singkat jawaban",
  "indikator": "indikator pencapaian kompetensi",
  "level_kognitif": "C1/C2/C3/C4/C5/C6"
}`;

  const soal = await generateJSON(
    prompt,
    "Anda adalah generator soal ujian untuk guru SMK kelas X."
  );

  if (!soal) {
    return NextResponse.json({ error: "Gagal membuat soal" }, { status: 500 });
  }

  return NextResponse.json({ soal });
}
