export default function ProfileBadge({
  profile,
  totalShows,
  watchingCount,
  doneCount,
}) {
  if (!profile) return null;

  const displayName = profile.name || profile.username || "Viewer";
  const bio = profile.bio || profile.subtitle || "";
  const avatar = profile.avatar || profile.img || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <section
      aria-label="User profile"
      className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3"
    >
      <div className="flex items-center gap-3">
        {avatar ? (
          <img
            src={avatar}
            alt={displayName}
            className="h-11 w-11 rounded-full border border-[var(--gold)] object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--gold)] bg-[var(--rose)] font-[family-name:var(--font-serif)] text-xl font-semibold text-[#2b1a1f]">
            {initial}
          </div>
        )}

        <div>
          <h2 className="m-0 font-[family-name:var(--font-serif)] text-xl font-semibold leading-tight">
            {displayName}
          </h2>
          {bio && (
            <p className="m-0 text-[0.85rem] text-[var(--soft)]">{bio}</p>
          )}
        </div>
      </div>

      <div className="flex gap-4 text-[0.82rem] text-[var(--soft)]">
        <span>
          <strong className="font-medium text-[var(--ink)]">
            {totalShows}
          </strong>{" "}
          total
        </span>
        <span>
          <strong className="font-medium text-[var(--rose-d)]">
            {watchingCount}
          </strong>{" "}
          watching
        </span>
        <span>
          <strong className="font-medium text-[var(--ink)]">{doneCount}</strong>{" "}
          finished
        </span>
      </div>
    </section>
  );
}
