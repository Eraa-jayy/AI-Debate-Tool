import { Suspense } from "react";
import DebateContent from "./DebateContent";

export default function DebatePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">
          Loading debate...
        </div>
      }
    >
      <DebateContent />
    </Suspense>
  );
}


