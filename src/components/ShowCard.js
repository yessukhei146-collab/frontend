"use client";

import { useEffect, useState } from "react";

const PALETTE = [
  ["#7f9a63", "#e6a0ae"],
  ["#556b45", "#cfa94f"],
  ["#e6a0ae", "#8da7b5"],
  ["#a3b57d", "#c97b8d"],
  ["#8da7b5", "#556b45"],
  ["#d9b862", "#8f6f8a"],
];

function getPalette(title) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}

const fieldClass =
  "mt-[3px] w-full min-w-0 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-[9px] py-[7px] font-[family-name:var(--font-sans)] text-[0.9rem] text-[var(--ink)]";

const labelClass =
  "m-0 block text-[0.72rem] tracking-[0.06em] text-[var(--soft)] uppercase";

export default function ShowCard({ show, profiles = [], onUpdate, onDelete }) {
  const currentImg = show.img || show.image_url || "";
  const [titleDraft, setTitleDraft] = useState(show.title);
  const [imgDraft, setImgDraft] = useState(currentImg);

  useEffect(() => {
    setTitleDraft(show.title);
  }, [show.title]);

  useEffect(() => {
    setImgDraft(currentImg);
  }, [currentImg]);

  const [c1, c2] = getPalette(show.title || "Show");
  const posterStyle = currentImg
    ? { backgroundImage: `url(${currentImg})` }
    : { backgroundImage: `linear-gradient(165deg, ${c1}, ${c2})` };

  const selectedProfileId = show.profileid ?? "";

  function handleTitleCommit() {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleDraft(show.title);
      return;
    }
    if (trimmed !== show.title) onUpdate(show.id, { title: trimmed });
  }

  function handleNumberChange(field, rawValue, min) {
    const parsed = Math.max(min, parseInt(rawValue, 10) || 0);
    onUpdate(show.id, { [field]: parsed });
  }

  function handleImageUrlCommit() {
    const trimmed = imgDraft.trim();
    if (trimmed !== currentImg) {
      onUpdate(show.id, { img: trimmed, image_url: trimmed });
    }
  }

  return (
    <li className="group">
      <div
        className={`poster-frame relative flex aspect-[2/3] items-end bg-cover bg-center px-3.5 pt-[18px] pb-3.5 transition-transform duration-300 ease-out group-hover:-translate-y-1 ${
          currentImg ? "has-img" : ""
        }`}
        style={posterStyle}
      >
        <span
          className={`relative z-[1] break-words font-[family-name:var(--font-serif)] text-[1.45rem] font-semibold leading-[1.05] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.25)] ${
            currentImg ? "hidden" : ""
          }`}
        >
          {show.title}
        </span>
      </div>

      <div className="mt-[18px] grid grid-cols-2 gap-x-2.5 gap-y-2">
        <label className={`${labelClass} col-span-full`}>
          Profile
          <select
            value={selectedProfileId}
            onChange={(e) => {
              const val = e.target.value ? Number(e.target.value) : null;
              onUpdate(show.id, { profileid: val });
            }}
            className={fieldClass}
          >
            <option value="">No profile</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.displayname || `Profile #${p.id}`}
              </option>
            ))}
          </select>
        </label>

        <label className={`${labelClass} col-span-full`}>
          Title
          <input
            type="text"
            maxLength={60}
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleCommit}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          Status
          <select
            value={show.status}
            onChange={(e) => onUpdate(show.id, { status: e.target.value })}
            className={fieldClass}
          >
            <option value="plan">Plan to watch</option>
            <option value="watching">Watching</option>
            <option value="done">Finished</option>
          </select>
        </label>

        <label className={labelClass}>
          Rating
          <select
            value={show.rating}
            onChange={(e) =>
              onUpdate(show.id, { rating: Number(e.target.value) })
            }
            className={fieldClass}
          >
            {[0, 1, 2, 3, 4, 5].map((star) => (
              <option key={star} value={star}>
                {star ? "★".repeat(star) : "No rating"}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          Season
          <input
            type="number"
            min={1}
            list="seasons"
            inputMode="numeric"
            value={show.season}
            onChange={(e) => handleNumberChange("season", e.target.value, 1)}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          Episode
          <input
            type="number"
            min={0}
            list="episodes"
            inputMode="numeric"
            value={show.episode}
            onChange={(e) => handleNumberChange("episode", e.target.value, 0)}
            className={fieldClass}
          />
        </label>

        <label className={`${labelClass} col-span-full`}>
          Poster
          <input
            type="text"
            placeholder="Paste an image link"
            value={imgDraft}
            onChange={(e) => setImgDraft(e.target.value)}
            onBlur={handleImageUrlCommit}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="mt-1.5 flex gap-3">
        <button
          type="button"
          onClick={() => onDelete(show)}
          className="cursor-pointer border-0 bg-transparent p-0 text-[0.85rem] text-[var(--soft)] underline"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
