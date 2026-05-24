import type { MetadataRoute } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drukflow.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/",                  priority: 1.0,  changeFrequency: "weekly"  },
    { path: "/forecast",          priority: 0.9,  changeFrequency: "monthly" },
    { path: "/analytics",         priority: 0.8,  changeFrequency: "weekly"  },
    { path: "/model-performance", priority: 0.7,  changeFrequency: "monthly" },
    { path: "/upload",            priority: 0.6,  changeFrequency: "monthly" },
    { path: "/about",             priority: 0.5,  changeFrequency: "yearly"  },
  ] as const;

  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${APP_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
