import { auth } from "@/auth";
import Auth from "./Auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const [s, q] = await Promise.all([auth(), searchParams]);
  return <Auth user={s?.user?.email} token={q.reset} />;
}
