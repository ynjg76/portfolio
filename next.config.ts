const pages = process.env.GITHUB_PAGES === "true";
const basePath = pages ? "/portfolio" : "";
export default {
  devIndicators: false,
  poweredByHeader: false,
  ...(pages
    ? { output: "export" as const, trailingSlash: true, basePath }
    : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
