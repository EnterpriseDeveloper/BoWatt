"use client";

import { useEffect, useRef } from "react";

type CreatePostModalProps = {
  open: boolean;
  onClose: () => void;
};

export function CreatePostModal({ open, onClose }: CreatePostModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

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

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
          }}
        >
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              Caption
            </span>
            <input
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="Write something..."
            />
          </label>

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
