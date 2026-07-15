import type { MetadataRoute } from "next";

import { isIndexingAllowed, isProductionDeployment } from "@/lib/seo/indexing";
import { absoluteSiteUrl } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  if (isIndexingAllowed()) {
    return {
      host: absoluteSiteUrl("/"),
      rules: { allow: "/", userAgent: "*" },
      sitemap: absoluteSiteUrl("/sitemap.xml"),
    };
  }

  if (isProductionDeployment()) {
    return {
      rules: { allow: "/", userAgent: "*" },
    };
  }

  return {
    rules: { disallow: "/", userAgent: "*" },
  };
}
