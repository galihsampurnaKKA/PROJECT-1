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

  const { judul, kelompok } = await req.json();
  if (!judul) {
    return NextResponse.json({ error: "Judul materi wajib diisi" }, { status: 400 });
  }

  // cek cache di database dulu supaya hemat biaya API
  const { data: existing } = await supabase
    .from("materi")
    .select("konten")
    .eq("judul", judul)
    .maybeSingle();

  if (existing?.konten) {
    return NextResponse.json({ konten: existing.konten, cached: true });
  }

  const prompt = `Buatkan materi pembelajaran untuk siswa kelas X SMK tentang topik "${judul}" (kelompok: ${kelompok}).
Balas dalam format JSON dengan struktur persis berikut:
{
  "tujuan": "1-2 kalimat tujuan pembelajaran",
  "penjelasan": "penjelasan materi dari dasar, bahasa sederhana, 3-5 kalimat",
  "contoh": "satu contoh nyata dalam kehidupan sehari-hari, 2-3 kalimat",
  "latihan": {"soal": "satu soal latihan singkat", "jawaban": "kunci jawaban singkat"},
  "rangkuman": "rangkuman 2-3 kalimat",
  "refleksi": "satu pertanyaan refleksi untuk siswa"
}`;

  const konten = await generateJSON(
    prompt,
    "Anda adalah generator konten pembelajaran untuk siswa SMK kelas X."
  );

  if (!konten) {
    return NextResponse.json({ error: "Gagal membuat materi" }, { status: 500 });
  }

  await supabase.from("materi").upsert({ judul, kelompok, konten });

  return NextResponse.json({ konten, cached: false });
}
