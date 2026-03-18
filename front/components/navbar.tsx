 "use client";

 import { useState } from "react";
 import { CreatePostModal } from "./modals";

export function Navbar() {
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  return (
    <>
      <header className="bg-gray-900">
        <nav
          aria-label="Global"
          className="mx-auto flex max-w-7xl items-center justify-between p-6 lg:px-8"
        >
          <div className="flex lg:flex-1">
            <p className="flex items-center">Bowatt Instagram</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsCreatePostOpen(true)}
              className="cursor-pointer bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Create Post
            </button>
          </div>
        </nav>
      </header>

      <CreatePostModal
        open={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
      />
    </>
  );
}
