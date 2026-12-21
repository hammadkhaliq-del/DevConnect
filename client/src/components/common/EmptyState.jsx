import { FolderSearch } from "lucide-react";
import Button from "./Button";

function EmptyState({
    icon: Icon = FolderSearch,
    title = "Nothing here yet",
    description = "Try adjusting your search query or clearing active filters.",
    actionLabel,
    onAction,
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#0B0D12] px-6 py-14 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400">
                <Icon size={21} strokeWidth={1.75} />
            </div>
            <h3 className="font-display text-base font-semibold text-zinc-100">
                {title}
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-zinc-500">
                {description}
            </p>
            {actionLabel && onAction && (
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onAction}
                    className="mt-5"
                >
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}

export default EmptyState;
