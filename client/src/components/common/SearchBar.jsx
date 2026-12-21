import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

function SearchBar({
    value,
    onChange,
    placeholder = "Search...",
    className = "",
    shortcut = "",
}) {
    const inputRef = useRef(null);

    useEffect(() => {
        if (!shortcut) return;
        const handleKey = (e) => {
            if (
                e.key === shortcut &&
                document.activeElement?.tagName !== "INPUT" &&
                document.activeElement?.tagName !== "TEXTAREA"
            ) {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [shortcut]);

    return (
        <div
            className={`flex items-center gap-2.5 rounded-xl border border-white/[0.09] bg-[#07080B] px-3.5 py-2.5 transition focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/15 ${className}`}
        >
            <Search size={16} className="shrink-0 text-zinc-500" />
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
            />
            {value ? (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear search"
                    className="rounded-md p-0.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
                >
                    <X size={14} />
                </button>
            ) : shortcut ? (
                <kbd className="hidden shrink-0 rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500 sm:inline-block">
                    {shortcut}
                </kbd>
            ) : null}
        </div>
    );
}

export default SearchBar;
