"use client";

import { useEffect, useRef, useState } from "react";

type CreatePostModalProps = {
  open: boolean;
  onClose: () => void;
};

export function CreatePostModal({ open, onClose }: CreatePostModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [tags, setTags] = useState("");
  const [title, setTitle] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTags = tags.trim();

    if (!imageFile && !trimmedTags && !title) {
      setError("Image, tags and title are required.");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", imageFile as Blob);
      formData.append("tags", trimmedTags);
      formData.append("title", title);

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const res = await fetch(`${backendUrl}/uploads`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        const msg =
          data?.error ??
          data?.message ??
          `Upload failed (status ${res.status})`;
        setError(msg);
        return;
      }

      onClose();
    } catch (err: unknown) {
      console.error(err);
      setError("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onMouseDown={onClose} />

      <div
        className="relative w-full max-w-md rounded bg-white p-6 shadow"
        role="dialog"
        aria-modal="true"
        aria-label="Create post"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold text-black">Create Post</h2>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="cursor-pointer text-2xl leading-none text-gray-500 hover:text-gray-700"
            aria-label="Close"
            type="button"
          >
            X
          </button>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-black">
              Title
            </span>
            <input
              type="text"
              className="w-full rounded border border-gray px-3 py-2 text-black"
              placeholder="Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError("");
              }}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-black">
              Image
            </span>
            <input
              type="file"
              accept="image/png, image/jpeg"
              className="cursor-pointer w-full rounded border border-gray px-3 py-2 text-black"
              placeholder="Select image"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setImageFile(file);
                setError("");
              }}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-black">
              Tags
            </span>
            <input
              type="text"
              className="w-full rounded border border-gray px-3 py-2 text-black"
              placeholder="weather, food, etc."
              value={tags}
              onChange={(e) => {
                setTags(e.target.value);
                setError("");
              }}
            />
          </label>

          {error ? (
            <p className="text-sm font-medium text-red-600">{error}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="cursor-pointer rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
