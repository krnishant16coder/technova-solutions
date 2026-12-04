import { useEffect } from "react";
import { absoluteUrl } from "../lib/utils";

interface SeoProps {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

export function Seo({ title, description, path = "/", image, type = "website", noindex, jsonLd }: SeoProps) {
  useEffect(() => {
    document.title = title;
    const url = absoluteUrl(path);
    const resolvedDescription = description ?? "";
    const resolvedImage = image ? absoluteUrl(image) : undefined;

    if (resolvedDescription) {
      upsertMeta("name", "description", resolvedDescription);
      upsertMeta("property", "og:description", resolvedDescription);
      upsertMeta("name", "twitter:description", resolvedDescription);
    }
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", url);
    upsertMeta("name", "twitter:card", resolvedImage ? "summary_large_image" : "summary");
    upsertMeta("name", "twitter:title", title);
    if (resolvedImage) {
      upsertMeta("property", "og:image", resolvedImage);
      upsertMeta("name", "twitter:image", resolvedImage);
    }
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    upsertLink("canonical", url);

    const existing = document.getElementById("page-structured-data");
    if (existing) existing.remove();
    if (jsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "page-structured-data";
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, path, image, type, noindex, jsonLd]);

  return null;
}
