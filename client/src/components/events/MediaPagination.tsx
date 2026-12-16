import { ChevronLeft, ChevronRight } from "lucide-react";

type MediaPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
};

export default function MediaPagination({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = "Gallery pagination",
}: MediaPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);
  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#3B82C4]/20 pt-6"
    >
      <p className="font-sans text-xs sm:text-sm text-[#52647D]">
        Page <span className="font-semibold text-[#081D42]">{currentPage}</span>{" "}
        of <span className="font-semibold text-[#081D42]">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirst}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 rounded-full border border-[#3B82C4]/30 bg-[#FFFFFF] px-3.5 py-2 font-heading text-xs sm:text-sm font-semibold text-[#081D42] transition-colors hover:bg-[#EFF6FF] hover:text-[#1769AA] disabled:pointer-events-none disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">Previous</span>
        </button>

        <div className="flex items-center gap-1.5">
          {pages.map((page) => {
            const isActive = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={isActive ? "page" : undefined}
                aria-label={`Page ${page}`}
                className={`h-9 min-w-[36px] px-2.5 rounded-full font-heading text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                    : "bg-[#EFF6FF] text-[#081D42] border border-[#3B82C4]/25 hover:bg-[#1769AA] hover:text-[#FFFFFF]"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLast}
          aria-label="Next page"
          className="inline-flex items-center gap-1 rounded-full border border-[#3B82C4]/30 bg-[#FFFFFF] px-3.5 py-2 font-heading text-xs sm:text-sm font-semibold text-[#081D42] transition-colors hover:bg-[#EFF6FF] hover:text-[#1769AA] disabled:pointer-events-none disabled:opacity-45"
        >
          <span className="hidden xs:inline sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
