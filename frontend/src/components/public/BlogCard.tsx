import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";
import type { BlogPostSummary } from "../../types/api";
import { formatDate } from "../../lib/utils";

export function BlogCard({ post }: { post: BlogPostSummary }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/20 via-surface-raised to-ink">
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={`${post.title} cover`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-display text-3xl font-semibold text-white/15">TechNova</span>
          </div>
        )}
        {post.category ? (
          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur">
            {post.category.name}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-[11px] text-muted">
          {post.publishedAt ? <span>{formatDate(post.publishedAt)}</span> : null}
          {post.readingMinutes ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {post.readingMinutes} min read
            </span>
          ) : null}
        </div>
        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-white">{post.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <span>{post.authorName}</span>
          <ArrowUpRight className="h-4 w-4 transition group-hover:text-accent" />
        </div>
      </div>
    </Link>
  );
}
