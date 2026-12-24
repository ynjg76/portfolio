export function sitePath(path: string) {
  const prefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
  if (!prefix || !path.startsWith("/") || path.startsWith("//")) return path;
  const [page, hash] = path.split("#");
  const slash = page.endsWith("/") || page.includes(".") ? "" : "/";
  return prefix + page + slash + (hash ? "#" + hash : "");
}
