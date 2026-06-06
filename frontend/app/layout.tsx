import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
const inter = Inter({ subsets: ["latin"] });
export const metadata: Metadata = {
  title: "Arc Tip — On Arc Network",
  description: "Send USDC tips on Arc Network",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={`{inter.className} bg-gray-950 text-white antialiased min-h-screen`}><Providers>{children}</Providers></body></html>;
}
