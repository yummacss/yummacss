import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: "*", allow: "/" },
		sitemap: "https://stylecentcss.com/sitemap.xml",
		host: "https://stylecentcss.com",
	};
}
