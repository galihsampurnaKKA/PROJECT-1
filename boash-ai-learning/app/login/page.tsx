"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const KELAS_LIST = [
  "X KPR 1", "X KPR 2", "X KPR 3", "X KPR 4",
  "X FAR 1", "X FAR 2", "X FAR 3",
  "X OTKP 1", "X OTKP 2", "X OTKP 3", "X OTKP 4", "X OTKP 5", "X OTKP 6",
  "X PKM 1", "X PKM 2", "X PKM 3",
];

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState<"siswa" | "guru" | "admin">("siswa");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [nis, setNis] = useState("");
  const [kelas, setKelas] = useState(KELAS_LIST[0]);
  const [jurusan, setJurusan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Email atau password salah.");
      setLoading(false);
      return;
    }

    // ambil role dari tabel users, lalu arahkan ke dashboard sesuai role
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role === "guru") router.push("/guru/dashboard");
    else if (profile?.role === "admin") router.push("/admin/dashboard");
    else router.push("/dashboard");
  }

  // Untuk pendaftaran siswa baru (opsional, bisa juga didaftarkan oleh admin)
  async function handleRegisterSiswa(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError || !data.user) {
      setError(authError?.message || "Gagal mendaftar.");
      setLoading(false);
      return;
    }

    await supabase.from("users").insert({ id: data.user.id, role: "siswa", nama });
    await supabase.from("siswa").insert({
      id: data.user.id,
      nis,
      kelas,
      jurusan,
    });

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#12183B] flex flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-white text-2xl font-extrabold tracking-tight">BOASH AI LEARNING</h1>
        <p className="text-slate-400 text-sm mt-1 italic">
          &ldquo;Belajar Lebih Cerdas Bersama Guru AI&rdquo;
        </p>
      </div>

      <div className="bg-white rounded-3xl p-5 shadow-2xl max-w-sm w-full mx-auto">
        <div className="grid grid-cols-3 gap-2 mb-5">
          {(["siswa", "guru", "admin"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`py-2.5 rounded-xl text-xs font-bold border-2 ${
                role === r ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-100 text-slate-400"
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          {role === "siswa" && (
            <>
              <input
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap (untuk daftar baru)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <input
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                placeholder="NIS (untuk daftar baru)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              >
                {KELAS_LIST.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
              <input
                value={jurusan}
                onChange={(e) => setJurusan(e.target.value)}
                placeholder="Jurusan"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </>
          )}

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            minLength={6}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

          {role === "siswa" && (
            <button
              type="button"
              onClick={handleRegisterSiswa}
              disabled={loading}
              className="w-full border-2 border-indigo-600 text-indigo-600 font-bold py-3 rounded-xl"
            >
              Daftar Akun Baru
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
