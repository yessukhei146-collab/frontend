const FILTERS = [
  { key: "all", label: "All" },
  { key: "watching", label: "Watching" },
  { key: "plan", label: "Plan to watch" },
  { key: "done", label: "Finished" },
];

export default function FilterBar({ filter, onFilterChange, onAddShow }) {
  return (
    <div className="my-7 mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3.5">
      <div
        className="flex flex-wrap gap-1"
        role="group"
        aria-label="Filter shows"
      >
        {FILTERS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(tab.key)}
              className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-[0.95rem] font-medium transition-colors ${
                active
                  ? "bg-[var(--rose)] text-[#2b1a1f]"
                  : "bg-transparent text-[var(--soft)] hover:text-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {onAddShow && (
        <button
          type="button"
          onClick={onAddShow}
          className="cursor-pointer rounded-full border border-[var(--ink)] bg-[var(--ink)] px-[18px] py-2 text-[0.95rem] font-medium text-[var(--bg)]"
        >
          + Add show
        </button>
      )}
    </div>
  );
}
