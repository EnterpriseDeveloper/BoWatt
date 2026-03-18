"use client";

import { Message } from "@/components/message";
import { useEffect, useState } from "react";

type Post = {
  ID: string;
  URL: string;
  Tags?: string[];
  CreatedAt: string;
};

export default function Home() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string>("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      if (!backendUrl) {
        setError("Missing NEXT_PUBLIC_BACKEND_URL");
        return;
      }

      try {
        // TODO: move to backend Next.js API route
        const res = await fetch(`${backendUrl}/posts`);
        const data = (await res.json().catch(() => null)) as
          | Post[]
          | { ok?: boolean };

        if (!res.ok) {
          setError("Failed to load posts");
          return;
        }

        if (!cancelled && Array.isArray(data)) {
          setPosts(data);
        }
      } catch {
        if (!cancelled) setError("Failed to load posts");
      }
    }

    loadPosts();
    return () => {
      cancelled = true;
    };
  }, [backendUrl, refreshTick]);

  return (
    <div>
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="mb-6 text-2xl font-bold">Posts</h1>
        <Message onNewImage={() => setRefreshTick((t) => t + 1)} />

        {error ? (
          <p className="mb-4 text-sm font-medium text-red-600">{error}</p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.length === 0 ? (
            <div className="col-span-full">
              <p className="text-center text-sm text-gray-500">
                No posts found
              </p>
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <div key={post.ID} className="bg-blue-950 rounded-lg shadow-md">
                  <div className="overflow-hidden rounded bg-gray-50">
                    <img
                      src={`${backendUrl}${post.URL}`}
                      alt={post.ID}
                      className="h-64 w-full object-cover object-center"
                    />
                  </div>
                  <div className="p-4 ">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-white">
                        {post.Tags?.join(", ")}
                      </p>
                      <p className="text-sm text-white">
                        {new Date(post.CreatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
