import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const prerender = true;

const escapeXml = (value: string) =>
	value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");

export const GET: APIRoute = async ({ site }) => {
	const base = import.meta.env.BASE_URL;
	const projects = await getCollection("projects");

	const urls = [
		{ loc: new URL(base, site).href, lastmod: new Date().toISOString().slice(0, 10) },
		...projects.map((project) => ({
			loc: new URL(`${base}projects/${project.slug}/`, site).href,
			lastmod: project.data.date,
		})),
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(url) => `	<url>
		<loc>${escapeXml(url.loc)}</loc>
		<lastmod>${escapeXml(url.lastmod)}</lastmod>
	</url>`,
	)
	.join("\n")}
</urlset>
`;

	return new Response(body, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
