import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FileText, Search } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { BlogPostSummary, Category } from "../../types/api";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { BlogCard } from "../../components/public/BlogCard";
import { CTASection } from "../../components/public/CTASection";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Reveal } from "../../components/ui/Feedback";
import { Pagination } from "../../components/ui/Pagination";
import { useSettings } from "../../context/SettingsContext";
import { cn } from "../../lib/utils";

export function BlogPage() {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const query = searchParams.get("q") ?? "";
  const page = Number(searchParams.get("page") ?? "0") || 0;
  const [searchInput, setSearchInput] = useState(query);
  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicApi.categories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    publicApi
      .posts({ page, size: 9, category: category || undefined, q: query || undefined })
      .then((result) => {
        if (!active) return;
        setPosts(result.content);
        setTotalPages(result.totalPages);
        setTotal(result.totalElements);
      })
      .catch(() => {
        if (active) setError("Articles could not be loaded right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, category, query]);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    updateParams({ q: searchInput.trim() || null, page: null });
  };

  return (
    <>
      <Seo
        title={`Blog | ${settings.companyName}`}
        description="Practical articles about software engineering, architecture, cloud, AI and product delivery from the TechNova Solutions team."
        path="/blog"
      />
      <PageHero
        eyebrow="Blog"
        title="Notes on building reliable software"
        description="Practical writing about engineering decisions, delivery practices and the trade-offs behind maintainable systems."
      />

      <section className="container-page py-14 sm:py-20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateParams({ category: null, page: null })}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                !category
                  ? "border-primary bg-primary text-white"
                  : "border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-white",
              )}
            >
              All topics
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParams({ category: item.slug, page: null })}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  category === item.slug
                    ? "border-primary bg-primary text-white"
                    : "border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-white",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>

          <form onSubmit={onSearch} className="flex w-full gap-2 lg:w-auto">
            <label htmlFor="blog-search" className="sr-only">
              Search articles
            </label>
            <div className="relative flex-1 lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="blog-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search articles"
                className="w-full rounded-lg border border-white/10 bg-ink/70 py-2 pl-9 pr-3 text-sm text-white placeholder:text-muted/50 outline-none focus:border-primary"
              />
            </div>
            <Button type="submit" variant="secondary" size="md">
              Search
            </Button>
          </form>
        </div>

        {error ? <div className="mt-8"><ErrorPanel message={error} /></div> : null}

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-80 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-8 w-8" />}
              title={query || category ? "No articles match this filter" : "The first articles are on the way"}
              description="We publish when we have something useful to say. Try a different search, or explore our services in the meantime."
            />
          ) : (
            <>
              <p className="mb-5 text-xs text-muted">
                {total} {total === 1 ? "article" : "articles"}
                {query ? ` matching “${query}”` : ""}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post, index) => (
                  <Reveal key={post.id} delay={index * 0.04}>
                    <BlogCard post={post} />
                  </Reveal>
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(nextPage) => updateParams({ page: nextPage === 0 ? null : String(nextPage) })}
              />
            </>
          )}
        </div>
      </section>

      <CTASection
        title="Prefer a conversation to a blog post?"
        description="Tell us about the system you are planning, replacing or trying to stabilise. We will give you a straight answer about the next step."
      />
    </>
  );
}
