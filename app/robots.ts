import { sitePath } from "../lib/path";
export const dynamic = "force-static";
export default function robots() {
  const url = process.env.SITE_URL;
  return url
    ? {
        rules: { userAgent: "*", allow: "/" },
        sitemap: new URL(sitePath("/sitemap.xml"), url).href,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
