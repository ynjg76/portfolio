import { sitePath } from "./path";
export function meta(title: string, description: string, path: string) {
  const url = process.env.SITE_URL
    ? new URL(sitePath(path), process.env.SITE_URL)
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: url?.href },
    openGraph: {
      title: title + " — Yoon Jang",
      description,
      url,
      images: [
        process.env.SITE_URL
          ? new URL(sitePath("/share.png"), process.env.SITE_URL).href
          : "/share.png",
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      images: [
        process.env.SITE_URL
          ? new URL(sitePath("/share.png"), process.env.SITE_URL).href
          : "/share.png",
      ],
    },
  };
}
