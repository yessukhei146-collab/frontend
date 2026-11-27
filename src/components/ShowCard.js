"use client";

import { useEffect, useRef, useState } from "react";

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

function resizeImageToBlob(file, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const width = 300;
      const height = Math.round((img.height * width) / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => callback(blob), "image/jpeg", 0.8);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

const fieldClass =
  "mt-[3px] w-full min-w-0 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-[9px] py-[7px] font-[family-name:var(--font-sans)] text-[0.9rem] text-[var(--ink)]";

const labelClass =
  "m-0 block text-[0.72rem] tracking-[0.06em] text-[var(--soft)] uppercase";

export default function ShowCard({ show, profiles = [], onUpdate, onDelete }) {
  const fileInputRef = useRef(null);
  const [titleDraft, setTitleDraft] = useState(show.title);
  const [uploading, setUploading] = useState(false);
  const [ProfileDraft, setProfileDraft] = useState(profiles.title);
  const [Episode, setEpisode] = useState("");

  const currentImg = show.img || show.image_url || "";

  const [imgDraft, setImgDraft] = useState(
    currentImg.startsWith("data:") ? "(uploaded image)" : currentImg,
  );

  useEffect(() => {
    setTitleDraft(show.title);
  }, [show.title]);

  useEffect(() => {
    setImgDraft(
      currentImg.startsWith("data:") ? "(uploaded image)" : currentImg,
    );
  }, [currentImg]);

  const [c1, c2] = getPalette(show.title || "Show");
  const posterStyle = currentImg
    ? { backgroundImage: `url(${currentImg})` }
    : { backgroundImage: `linear-gradient(165deg, ${c1}, ${c2})` };

  const selectedProfileId = show.profileid ?? show.ProfileID ?? "";

  async function uploadToBackend(fileOrBlob, fileName = "poster.jpg") {
    const formData = new FormData();
    formData.append("image", fileOrBlob, fileName);

    const res = await fetch("http://localhost:4000/image/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Image upload failed");
    }

    const data = await res.json();
    return data.imageUrl || data.url || data.image_url;
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    resizeImageToBlob(file, async (blob) => {
      try {
        const imageUrl = await uploadToBackend(blob || file, file.name);
        if (imageUrl) {
          onUpdate(show.id, { img: imageUrl, image_url: imageUrl });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setUploading(false);
      }
    });

    e.target.value = "";
  }

  function handleTitleCommit() {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setTitleDraft(show.title);
      return;
    }
    if (trimmed !== show.title) {
      onUpdate(show.id, { title: trimmed });
    }
  }
  function handleProfileCommit() {
    const trimmed = ProfileDraft.trim();
    if (!trimmed) {
      setProfileDraft(profiles.title);
      return;
    }
    if (trimmed !== profiles.title) {
      onUpdate(profiles.id, { title: trimmed });
    }
  }

  function handleNumberChange(field, rawValue, min) {
    const parsed = Math.max(min, parseInt(rawValue, 10) || 0);
    onUpdate(show.id, { [field]: parsed });
  }

  function handleImageUrlCommit() {
    const trimmed = imgDraft.trim();
    if (trimmed === "(uploaded image)") return;
    if (trimmed !== currentImg) {
      onUpdate(show.id, { img: trimmed, image_url: trimmed });
    }
  }

  return (
    <li className="group">
      <div
        className={`poster-frame relative flex aspect-[2/3] cursor-pointer items-end bg-cover bg-center px-3.5 pt-[18px] pb-3.5 transition-transform duration-300 ease-out group-hover:-translate-y-1 ${
          currentImg ? "has-img" : ""
        }`}
        style={posterStyle}
        title="Click to upload a poster"
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <span
          className={`relative z-[1] break-words font-[family-name:var(--font-serif)] text-[1.45rem] font-semibold leading-[1.05] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.25)] ${
            currentImg ? "hidden" : ""
          }`}
        >
          {show.title}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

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
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.displayname || `Profile #${profile.id}`}
              </option>
            ))}
            <option value="Add a new profile">
              + Add a new profile
              <input
                type="text"
                maxLength={60}
                value={ProfileDraft}
                onChange={(e) => setProfiledraft(e.target.value)}
              ></input>
            </option>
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
            placeholder="Pick or type"
            value={show.season}
            onChange={(e) => handleNumberChange("season", e.target.value, 1)}
            className={fieldClass}
          />
        </label>
        <label className={labelClass}>
          EPISODE
          <input
            type="number"
            min={1}
            list="episodes"
            inputMode="numeric"
            placeholder="Pick or type"
            value={show.episode}
            onChange={(e) => handleNumberChange("episode", e.target.value, 1)}
            className={fieldClass}
          />
        </label>

        <label className={`${labelClass} col-span-full`}>
          Poster
          <span className="mt-[3px] flex gap-1.5">
            <input
              type="text"
              placeholder="Paste an image link"
              value={imgDraft}
              onChange={(e) => setImgDraft(e.target.value)}
              onBlur={handleImageUrlCommit}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="!mt-0 flex-1 min-w-0 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-[9px] py-[7px] font-[family-name:var(--font-sans)] text-[0.9rem] text-[var(--ink)]"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer rounded-lg border border-[var(--line)] bg-transparent px-2.5 text-[0.8rem] font-medium text-[var(--ink)] disabled:opacity-50"
            >
              {uploading ? "..." : "Upload"}
            </button>
          </span>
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
