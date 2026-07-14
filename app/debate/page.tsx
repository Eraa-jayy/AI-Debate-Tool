import { Suspense } from "react";
import DebateContent from "./DebateContent";

export default function DebatePage() {
  return (
    <Suspense
      fallback={
        <main className="bg-app h-screen w-screen relative overflow-hidden flex items-center justify-center">
          <div className="pointer-events-none absolute -top-40 -left-32 h-[400px] w-[400px] rounded-full bg-primary-light/8 blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-40 -right-32 h-[400px] w-[400px] rounded-full bg-accent/6 blur-[120px]" />
          <div className="text-white/50 text-sm animate-pulse">Loading debate...</div>
        </main>
      }
    >
      <DebateContent />
    </Suspense>
  );
}
