"use client";

import { useRef, useState } from "react";
import { useOnboarding } from "@/lib/onboarding-store";
import { OnboardingFooter } from "../OnboardingFooter";

type MediaItem = { id: string; name: string; label: string; kind: "photo" | "video" };

export function MediaStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const { state, patch } = useOnboarding();
  const [items, setItems] = useState<MediaItem[]>(
    (state.documents || [])
      .filter((d) => d.name)
      .map((d) => ({
        id: d.id,
        name: d.name,
        label: d.sizeLabel || "",
        kind: /\.(mp4|mov|webm)$/i.test(d.name) ? "video" : "photo",
      })),
  );
  const inputRef = useRef<HTMLInputElement>(null);

  function add(files: FileList) {
    const next = [...items];
    for (const file of Array.from(files)) {
      const kind = file.type.startsWith("video/") ? "video" : "photo";
      const photos = next.filter((i) => i.kind === "photo").length;
      const videos = next.filter((i) => i.kind === "video").length;
      if (kind === "photo" && photos >= 8) continue;
      if (kind === "video" && videos >= 3) continue;
      next.push({
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        label: "",
        kind,
      });
    }
    setItems(next);
  }

  const photos = items.filter((i) => i.kind === "photo");
  const videos = items.filter((i) => i.kind === "video");

  return (
    <div className="w-full max-w-[768px]">
      <h2 className="text-2xl font-semibold text-text-title tracking-[-0.48px]">
        Media
      </h2>
      <p className="mt-2 text-sm font-medium text-text-body leading-[22px]">
        Upload photos and videos so others can see your work.
      </p>

      <div className="mt-8 space-y-3">
        <div className="text-sm text-text-title font-medium">
          Upload Photos and videos
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full border border-dashed border-neutral-border-soft rounded-lg px-5 py-4 bg-neutral-surface-Hover hover:border-primary text-left"
        >
          <div className="text-sm font-medium text-text-title">
            Drop files here or click to upload.
          </div>
          <div className="mt-0.5 text-xs text-text-body">
            Photos (up to 8) and videos (up to 3)
          </div>
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <MediaList
        title="Photos"
        items={photos}
        onLabel={(id, label) =>
          setItems((prev) => prev.map((i) => (i.id === id ? { ...i, label } : i)))
        }
        onRemove={(id) => setItems((prev) => prev.filter((i) => i.id !== id))}
      />
      <MediaList
        title="Videos"
        items={videos}
        onLabel={(id, label) =>
          setItems((prev) => prev.map((i) => (i.id === id ? { ...i, label } : i)))
        }
        onRemove={(id) => setItems((prev) => prev.filter((i) => i.id !== id))}
      />

      <OnboardingFooter
        showBack
        onBack={onBack}
        onNext={() => {
          patch({
            documents: items.map((i) => ({
              id: i.id,
              name: i.name,
              sizeLabel: i.label,
              dateLabel: i.kind,
            })),
          });
          onNext();
        }}
      />
    </div>
  );
}

function MediaList({
  title,
  items,
  onLabel,
  onRemove,
}: {
  title: string;
  items: MediaItem[];
  onLabel: (id: string, label: string) => void;
  onRemove: (id: string) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="mt-6">
      <div className="text-sm font-medium text-text-title mb-3">{title}</div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-sm text-text-title truncate">{item.name}</div>
              <input
                value={item.label}
                onChange={(e) => onLabel(item.id, e.target.value)}
                placeholder="Add label"
                className="mt-1 w-full rounded-xs border border-neutral-border-soft px-md py-sm text-sm outline-none focus:border-primary"
              />
            </div>
            <button
              type="button"
              className="text-xs text-text-error"
              onClick={() => onRemove(item.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
