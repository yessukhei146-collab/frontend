"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SwingHeader from "@/components/SwingHeader";
import ProfileBadge from "@/components/ProfileBadge";
import FilterBar from "@/components/FilterBar";
import ShowCard from "@/components/ShowCard";
import {
  getSeries,
  getProfile,
  createSeries,
  updateSeries,
  deleteSeries,
} from "@/lib/api";

function normalizeShow(row) {
  const image = row.image_url ?? row.img ?? "";
  return {
    id: row.id,
    title: row.title || "Untitled Show",
    status: row.status || "plan",
    season: row.season ?? 1,
    episode: row.episode ?? 0,
    rating: row.rating ?? 0,
    img: image,
    image_url: image,
    profileid: row.profileid ?? null,
  };
}

export default function HomePage() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const isMountedRef = useRef(true);

  const [shows, setShows] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [profile, setProfile] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const authToken = useCallback(async () => {
    const token = await getToken();
    if (!token) throw new Error("Not signed in");
    return token;
  }, [getToken]);

  const refreshShows = useCallback(async () => {
    const token = await authToken();
    const seriesData = await getSeries(token);
    if (isMountedRef.current) {
      setShows(Array.isArray(seriesData) ? seriesData.map(normalizeShow) : []);
    }
  }, [authToken]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;

    async function load() {
      try {
        setError("");
        const token = await authToken();
        const [seriesData, profileData] = await Promise.all([
          getSeries(token),
          getProfile(token),
        ]);
        if (!active || !isMountedRef.current) return;

        setShows(
          Array.isArray(seriesData) ? seriesData.map(normalizeShow) : [],
        );
        const list = Array.isArray(profileData) ? profileData : [];
        setProfiles(list);
        setProfile(list[0] ?? null);
      } catch (err) {
        if (active && isMountedRef.current) setError(err.message);
      } finally {
        if (active && isMountedRef.current) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, authToken]);

  const handleAddShow = useCallback(async () => {
    const rawTitle = window.prompt("Show title:", "Untitled Show");
    if (rawTitle === null) return;

    const payload = {
      title: rawTitle.trim() || "Untitled Show",
      status: filter === "all" ? "plan" : filter,
    };

    try {
      setError("");
      const token = await authToken();
      const created = await createSeries(payload, token);
      if (!isMountedRef.current) return;

      if (created && created.id) {
        setShows((prev) => [normalizeShow(created), ...prev]);
      } else {
        await refreshShows();
      }
    } catch (err) {
      if (isMountedRef.current) setError(err.message);
    }
  }, [filter, authToken, refreshShows]);

  const handleUpdateShow = useCallback(
    async (id, patch) => {
      const current = shows.find((s) => s.id === id);
      if (!current) return;

      const hasImagePatch =
        Object.prototype.hasOwnProperty.call(patch, "image_url") ||
        Object.prototype.hasOwnProperty.call(patch, "img");

      const nextImg = hasImagePatch
        ? (patch.image_url ?? patch.img ?? "")
        : (current.image_url ?? current.img ?? "");

      const merged = { ...current, ...patch, img: nextImg, image_url: nextImg };
      setShows((prev) => prev.map((s) => (s.id === id ? merged : s)));

      try {
        setError("");
        const token = await authToken();
        const updated = await updateSeries(
          id,
          {
            title: merged.title,
            status: merged.status,
            season: merged.season,
            episode: merged.episode,
            rating: merged.rating,
            image_url: nextImg,
            profileid: merged.profileid,
          },
          token,
        );

        if (!isMountedRef.current) return;
        if (updated && updated.id) {
          setShows((prev) =>
            prev.map((s) =>
              s.id === id ? normalizeShow({ ...s, ...updated }) : s,
            ),
          );
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        setError(err.message);
        await refreshShows().catch(() => {});
      }
    },
    [authToken, refreshShows, shows],
  );

  const handleDeleteShow = useCallback(
    async (show) => {
      if (!window.confirm(`Delete “${show.title}”?`)) return;
      try {
        setError("");
        const token = await authToken();
        await deleteSeries(show.id, token);
        if (isMountedRef.current) {
          setShows((prev) => prev.filter((item) => item.id !== show.id));
        }
      } catch (err) {
        if (isMountedRef.current) setError(err.message);
      }
    },
    [authToken],
  );

  const visibleShows = useMemo(
    () => shows.filter((s) => filter === "all" || s.status === filter),
    [shows, filter],
  );

  const { watchingCount, doneCount } = useMemo(() => {
    let watching = 0;
    let done = 0;
    for (const s of shows) {
      if (s.status === "watching") watching += 1;
      else if (s.status === "done") done += 1;
    }
    return { watchingCount: watching, doneCount: done };
  }, [shows]);

  return (
    <main className="relative z-[1] mx-auto max-w-[980px] px-5 pb-20">
      <SwingHeader />

      <ProfileBadge
        profile={profile}
        totalShows={shows.length}
        watchingCount={watchingCount}
        doneCount={doneCount}
      />

      <FilterBar
        filter={filter}
        onFilterChange={setFilter}
        onAddShow={handleAddShow}
      />

      {error && (
        <p className="mb-6 rounded-lg border border-[var(--rose-d)] bg-[var(--panel)] px-4 py-2.5 text-sm text-[var(--rose-d)]">
          {error}
        </p>
      )}

      {loading ? (
        <div className="py-[60px] text-center font-[family-name:var(--font-serif)] text-[1.4rem] italic text-[var(--soft)]">
          Loading shows...
        </div>
      ) : visibleShows.length > 0 ? (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-x-[30px] gap-y-[50px] p-0">
          {visibleShows.map((show) => (
            <ShowCard
              key={show.id}
              show={show}
              profiles={profiles}
              onUpdate={handleUpdateShow}
              onDelete={handleDeleteShow}
            />
          ))}
        </ul>
      ) : (
        <div className="py-[60px] text-center font-[family-name:var(--font-serif)] text-[1.4rem] italic text-[var(--soft)]">
          Nothing here yet.
        </div>
      )}

      <datalist id="seasons">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <datalist id="episodes">
        {Array.from({ length: 31 }, (_, i) => i).map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
    </main>
  );
}
