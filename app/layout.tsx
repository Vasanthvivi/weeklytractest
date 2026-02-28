import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSession } from "@/lib/session";
import { logout } from "@/actions/auth";
import Link from "next/link";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Weekly Tracker",
  description: "Submit and review weekly team task updates",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 min-h-screen`}
      >
        {session && (
          <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sticky top-0 z-10 shadow-sm">
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
              {/* Left: brand + nav links */}
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-bold text-gray-900 shrink-0 text-sm sm:text-base">
                  📋{" "}
                  <span className="hidden sm:inline">Weekly Tracker</span>
                  <span className="sm:hidden">Tracker</span>
                </span>
                <Link
                  href="/log"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors font-medium"
                >
                  My Log
                </Link>
                <Link
                  href="/dashboard"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors font-medium"
                >
                  Dashboard
                </Link>
              </div>

              {/* Right: user + logout */}
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm text-gray-500 hidden sm:block max-w-[160px] truncate">
                  👤{" "}
                  <span className="font-medium text-gray-700">
                    {session.name}
                  </span>
                </span>
                <form action={logout}>
                  <button
                    type="submit"
                    className="text-xs sm:text-sm text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-md px-2.5 py-1 transition-colors"
                  >
                    Logout
                  </button>
                </form>
              </div>
            </div>
          </nav>
        )}
        <main className="max-w-5xl mx-auto px-4 py-6 sm:py-8">{children}</main>
      </body>
    </html>
  );
}
