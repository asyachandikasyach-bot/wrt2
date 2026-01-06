import type { Route } from "./+types/api.auth.callback";
import { redirect } from "react-router";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/";

  if (code) {
    // The actual token exchange happens client-side via Supabase auth
    // This route just handles the redirect
    return redirect(next);
  }

  return redirect("/");
}
