import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, ChevronRight, Clock } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { BlogPost } from "../../types/api";
import { Seo } from "../../components/Seo";
import { ArticleContent } from "../../components/public/ArticleContent";
import { BlogCard } from "../../components/public/BlogCard";
import { CTASection } from "../../components/public/CTASection";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useSettings } from "../../context/SettingsContext";
import { formatDate } from "../../lib/utils";
import { SITE_URL } from "../../lib/constants";

export function BlogPostPage() {
  const { slug = "" } = useParams();
  const { settings } = useSettings();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    publicApi
      .post(slug)
      .then(setPost)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("This article could not be loaded right now.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const jsonLd = useMemo(() => {
    if (!post) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { "@type": "Person", name: post.authorName },
      publisher: { "@type": "Organization", name: settings.companyName, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
      image: post.coverImageUrl || undefined,
      keywords: post.tags.join(", "),
    };
  }, [post, settings.companyName]);

  if (loading) {
    return (
      <div className="container-page py-24">
        <Spinner label="Loading article" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container-page py-24">
        <Seo title={`Article not found | ${settings.companyName}`} path={`/blog/${slug}`} noindex />
        <EmptyState
          title="Article not found"
          description="This article may be unpublished or the link may be incorrect."
          action={
            <ButtonLink to="/blog">
              <ArrowLeft className="h-4 w-4" /> Back to blog
            </ButtonLink>
          }
        />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container-page py-24">
        <ErrorPanel message={error || "Article unavailable."} onRetry={load} />
      </div>
    );
  }

  return (
    <>
      <Seo
        title={post.seoTitle || `${post.title} | ${settings.companyName}`}
        description={post.seoDescription || post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.coverImageUrl || undefined}
        type="article"
        jsonLd={jsonLd}
      />

      <article>
        <header className="border-b border-line">
          <div className="container-page py-12 sm:py-16">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <Link to="/" className="transition hover:text-white">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to="/blog" className="transition hover:text-white">
                Blog
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-white/70">{post.title}</span>
            </div>

            <div className="mt-6 max-w-3xl">
              {post.category ? (
                <Link
                  to={`/blog?category=${post.category.slug}`}
                  className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-accent"
                >
                  {post.category.name}
                </Link>
              ) : null}
              <h1 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {post.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{post.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                <span className="font-semibold text-white/85">{post.authorName}</span>
                {post.authorRole ? <span>{post.authorRole}</span> : null}
                {post.publishedAt ? <span>{formatDate(post.publishedAt)}</span> : null}
                {post.readingMinutes ? (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {post.readingMinutes} min read
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <div className="container-page py-10 sm:py-14">
          {post.coverImageUrl ? (
            <img
              src={post.coverImageUrl}
              alt={`${post.title} cover`}
              className="mx-auto mb-10 w-full max-w-4xl rounded-2xl border border-white/10 object-cover"
            />
          ) : null}

          <div className="mx-auto max-w-3xl">
            <ArticleContent content={post.content} />

            {post.tags.length > 0 ? (
              <div className="mt-10 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/60">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-10 flex items-center gap-3 rounded-2xl border border-line bg-surface/60 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 font-display text-sm font-semibold text-accent">
                {post.authorName
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{post.authorName}</p>
                <p className="text-xs text-muted">{post.authorRole || `Writing for ${settings.companyName}`}</p>
              </div>
            </div>

            <Link to="/blog" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent transition hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Back to all articles
            </Link>
          </div>
        </div>

        {post.relatedPosts.length > 0 ? (
          <section className="border-t border-line bg-ink/40 py-16">
            <div className="container-page">
              <h2 className="font-display text-2xl font-semibold text-white">Related articles</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {post.relatedPosts.map((related) => (
                  <BlogCard key={related.id} post={related} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </article>

      <CTASection />
    </>
  );
}
