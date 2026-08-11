import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("nama")
    .eq("id", user.id)
    .single();

  const { data: progressRows } = await supabase
    .from("progress_siswa")
    .select("status")
    .eq("siswa_id", user.id);

  const { data: gamifikasi } = await supabase
    .from("gamifikasi")
    .select("xp, streak")
    .eq("siswa_id", user.id)
    .maybeSingle();

  const selesai = progressRows?.filter((p) => p.status === "selesai").length ?? 0;

  return (
    <div className="px-5 pt-6 pb-24 max-w-md mx-auto">
      <p className="text-slate-500 text-sm">Halo, {profile?.nama ?? "Siswa"}! 👋</p>
      <h1 className="text-xl font-extrabold text-slate-900 mb-5">Siap belajar hari ini?</h1>

      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-5 text-white mb-5">
        <p className="text-xs font-semibold text-indigo-200 uppercase mb-1">Progress Belajar</p>
        <p className="text-3xl font-extrabold mb-4">{selesai} materi selesai</p>
        <div className="flex gap-6">
          <div>
            <p className="text-lg font-bold">{gamifikasi?.xp ?? 0} XP</p>
          </div>
          <div>
            <p className="text-lg font-bold">🔥 {gamifikasi?.streak ?? 1} hari</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <a href="/materi" className="bg-white rounded-2xl p-4 shadow-sm font-semibold text-sm">📚 Materi Saya</a>
        <a href="/ai-tutor" className="bg-white rounded-2xl p-4 shadow-sm font-semibold text-sm">🤖 Tanya Guru AI</a>
        <a href="/kuis" className="bg-white rounded-2xl p-4 shadow-sm font-semibold text-sm">📝 Kuis</a>
        <a href="/profil" className="bg-white rounded-2xl p-4 shadow-sm font-semibold text-sm">🏆 Achievement</a>
      </div>
    </div>
  );
}
