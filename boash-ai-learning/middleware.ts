import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isProtected =
    path.startsWith("/dashboard") ||
    path.startsWith("/materi") ||
    path.startsWith("/ai-tutor") ||
    path.startsWith("/kuis") ||
    path.startsWith("/profil") ||
    path.startsWith("/guru") ||
    path.startsWith("/admin");

  if (isProtected && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Role-based access: siswa tidak boleh buka /guru atau /admin
  if (user && (path.startsWith("/guru") || path.startsWith("/admin"))) {
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const requiredRole = path.startsWith("/guru") ? "guru" : "admin";
    if (profile?.role !== requiredRole) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/materi/:path*",
    "/ai-tutor/:path*",
    "/kuis/:path*",
    "/profil/:path*",
    "/guru/:path*",
    "/admin/:path*",
  ],
};
