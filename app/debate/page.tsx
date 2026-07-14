import { Suspense } from "react";
import { Josefin_Sans } from "next/font/google";
import DebateContent from "./DebateContent";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});

export default function DebatePage() {
  return (
    <Suspense
      fallback={
        <main
          className={`${josefin.className} h-screen w-screen relative overflow-hidden flex items-center justify-center`}
          style={{
            background:
              "linear-gradient(135deg, #6793AC 0%, #114AB1 50%, #E4580B 100%)",
          }}
        >
          <div className="pointer-events-none absolute -top-32 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="text-white/70 text-sm animate-pulse">Loading debate...</div>
        </main>
      }
    >
      <DebateContent />
    </Suspense>
  );
}


