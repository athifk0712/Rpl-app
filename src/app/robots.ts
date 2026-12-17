import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Halaman publik boleh diindeks; endpoint API, halaman akun, dan riwayat permintaan penawaran tidak.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/permintaan", "/admin", "/masuk", "/daftar"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
