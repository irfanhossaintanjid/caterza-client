import { ArrowRight } from "lucide-react/dist/cjs/lucide-react.js";

type ChatInputProps = {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function ChatInput({ value, disabled = false, onChange, onSubmit }: ChatInputProps) {
  return (
    <form
      className="flex items-end gap-2 border-t border-[#dce8e3] bg-white p-3 dark:border-[#31544b] dark:bg-[#1a3c3a]"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <textarea
        aria-label="Message Caterza AI Assistant"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Ask about packages or booking..."
        rows={1}
        maxLength={4000}
        disabled={disabled}
        className="max-h-24 min-h-10 min-w-0 flex-1 resize-none rounded-xl border border-[#dce8e3] bg-[#f8fcfb] px-3 py-2.5 text-[12px] text-[#193936] outline-none transition focus:border-[#62c6a5] focus:ring-2 focus:ring-[#62c6a5]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#31544b] dark:bg-[#102625] dark:text-[#eaf5f0]"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#145b59] text-white transition hover:bg-[#0d4945] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#62c6a5] dark:text-[#102625]"
      >
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
