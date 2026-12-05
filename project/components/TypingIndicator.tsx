export default function TypingIndicator() {
  return (
    <div aria-live="polite">
      <span className="inline-flex items-center gap-2.5 rounded-full bg-brand px-[18px] py-2.5 text-sm text-white">
        <i className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />StudyMate يكتب…
      </span>
    </div>
  );
}
