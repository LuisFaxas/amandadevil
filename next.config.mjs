/** @type {import('next').NextConfig} */
const isPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  // Repo is served at https://luisfaxas.github.io/amandadevil/ on GitHub Pages.
  // Locally we don't want a basePath. The CI sets GITHUB_PAGES=true.
  basePath: isPages ? "/amandadevil" : "",
  assetPrefix: isPages ? "/amandadevil/" : "",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
