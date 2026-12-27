const SUGGESTED_QUESTIONS = [
  "Help me choose a catering package.",
  "I need a package for a birthday party.",
  "Show me packages for 100 guests.",
  "How does the booking process work?",
  "When can I make a payment?",
];

export function SuggestedQuestions({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          onClick={() => onSelect(question)}
          className="shrink-0 rounded-full border border-[#b9ddd3] bg-[#f8fcfb] px-3 py-1.5 text-left text-[10px] font-semibold text-[#145b59] transition hover:border-[#62c6a5] hover:bg-[#eaf8f3] dark:border-[#39766c] dark:bg-[#16443f] dark:text-[#a9ead5] dark:hover:bg-[#1d665c]"
        >
          {question}
        </button>
      ))}
    </div>
  );
}
