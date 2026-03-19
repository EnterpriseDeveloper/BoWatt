"use client";

import { Message } from "@/components/message";
import { NewImageData } from "@/sturctures/structures";
import { useCallback, useEffect, useRef, useState } from "react";

const POSTS_PAGE_SIZE = 6;
const SEARCH_DEBOUNCE_MS = 300;

type FetchPostsParams = {
  page: number;
  limit: number;
  tag?: string;
};

async function fetchPostsPage(
  backendUrl: string,
  { page, limit, tag }: FetchPostsParams,
): Promise<NewImageData[]> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const trimmedTag = tag?.trim();
  if (trimmedTag) {
    params.set("tag", trimmedTag);
  }
  const res = await fetch(`${backendUrl}/posts?${params.toString()}`);
  const data = (await res.json().catch(() => null)) as NewImageData[] | null;
  if (!res.ok || !Array.isArray(data)) {
    throw new Error("Failed to load posts");
  }
  return data;
}

export default function Home() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const apiBaseUrl = backendUrl ?? "";
  const [posts, setPosts] = useState<NewImageData[]>([]);
  const [error, setError] = useState<string>("");
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [nextPage, setNextPage] = useState(2);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadMoreInFlightRef = useRef(false);
  const [search, setSearch] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");

  useEffect(() => {
    const t = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const apiUrl: string = backendUrl ?? "";

    let cancelled = false;

    async function loadFirstPage() {
      setInitialLoading(true);
      setNextPage(2);
      setHasMore(true);

      try {
        const batch = await fetchPostsPage(apiUrl, {
          page: 1,
          limit: POSTS_PAGE_SIZE,
          tag: debouncedSearch,
        });
        if (cancelled) return;
        setPosts(batch);
        setHasMore(batch.length === POSTS_PAGE_SIZE);
        setError("");
      } catch {
        if (!cancelled) setError("Failed to load posts");
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    }

    loadFirstPage();
    return () => {
      cancelled = true;
    };
  }, [backendUrl, debouncedSearch]);

  const loadNextPage = useCallback(async () => {
    if (
      !backendUrl ||
      !hasMore ||
      loadingMore ||
      initialLoading ||
      loadMoreInFlightRef.current
    ) {
      return;
    }

    loadMoreInFlightRef.current = true;
    setLoadingMore(true);
    try {
      const batch = await fetchPostsPage(backendUrl, {
        page: nextPage,
        limit: POSTS_PAGE_SIZE,
        tag: debouncedSearch,
      });
      setPosts((prev) => {
        const merged = [...prev];
        merged.push(...batch);
        return merged;
      });
      setHasMore(batch.length === POSTS_PAGE_SIZE);
      setNextPage((p) => p + 1);
    } catch {
      setError("Failed to load more posts");
    } finally {
      loadMoreInFlightRef.current = false;
      setLoadingMore(false);
    }
  }, [
    backendUrl,
    debouncedSearch,
    hasMore,
    loadingMore,
    initialLoading,
    nextPage,
  ]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !backendUrl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) {
          void loadNextPage();
        }
      },
      { root: null, rootMargin: "200px", threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [backendUrl, loadNextPage]);

  return (
    <div>
      <main className="mx-auto max-w-5xl p-6">
        <div>
          <input
            type="search"
            placeholder="Search by tag"
            className="w-full rounded border border-blue-500 px-3 py-2 text-white mb-5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setDebouncedSearch(search.trim());
              }
            }}
            aria-label="Filter posts by tag"
          />
        </div>
        <h1 className="mb-6 text-2xl font-bold">Posts</h1>
        <Message
          onNewImage={(data) => {
            const q = debouncedSearch.toLowerCase();
            setPosts((prev) => {
              if (!q) return [data, ...prev];
              const matches = data.Tags?.some((t) =>
                t.toLowerCase().includes(q),
              );
              return matches ? [data, ...prev] : prev;
            });
          }}
        />

        {error ? (
          <p className="mb-4 text-sm font-medium text-red-600">{error}</p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!initialLoading && posts.length === 0 ? (
            <div className="col-span-full">
              <p className="text-center text-sm text-gray-500">
                No posts found
              </p>
            </div>
          ) : null}

          {posts.map((post) => (
            <div key={post.ID} className="rounded-lg bg-blue-950 shadow-md">
              <h2 className="text-sm text-white p-2 text-center font-bold">
                {post.Title}
              </h2>
              <div className="overflow-hidden rounded bg-gray-50">
                <img
                  src={`${apiBaseUrl}${post.URL}`}
                  alt={post.ID}
                  className="h-64 w-full object-cover object-center"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-white">{post.Tags?.join(", ")}</p>
                  <p className="text-sm text-white">
                    {new Date(post.CreatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {initialLoading ? (
            <div className="col-span-full py-8 text-center text-sm text-gray-500">
              Loading posts…
            </div>
          ) : null}

          <div ref={sentinelRef} className="col-span-full h-8" aria-hidden />

          {loadingMore ? (
            <div className="col-span-full py-2 text-center text-sm text-gray-500">
              Loading more…
            </div>
          ) : null}

          {!hasMore && posts.length > 0 ? (
            <div className="col-span-full py-2 text-center text-xs text-gray-400">
              No more posts
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
