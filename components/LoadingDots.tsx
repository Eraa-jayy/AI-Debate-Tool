export default function LoadingDots() {
  return (
    <div className="flex justify-start animate-fade-in-up">
      <div className="chat-bubble-ai flex items-center gap-1.5 py-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-primary-light/50 animate-dot-bounce"
            style={{ animationDelay: `${i * 0.16}s` }}
          />
        ))}
      </div>
    </div>
  );
}
