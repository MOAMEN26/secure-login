import "./globals.css";
export const metadata = { title: "Secure login" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
