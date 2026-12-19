const FFTRI_API = "https://www.fftri.com/wp-json/wp/v2/posts?per_page=8&_embed=1&_fields=date,link,title,excerpt,_embedded";

function cleanHtml(value = "") {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&#039;/g, "’")
    .replace(/&#8211;/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

async function getFftriNews() {
  const upstream = await fetch(FFTRI_API, {
    headers: { "Accept": "application/json", "User-Agent": "Saint-Gregoire-Triathlon-News/1.0" },
    cf: { cacheTtl: 900, cacheEverything: true }
  });
  if (!upstream.ok) throw new Error("FFTRI returned " + upstream.status);
  const posts = await upstream.json();
  if (!Array.isArray(posts)) throw new Error("Unexpected FFTRI response");
  return posts.map(post => {
    const media = post._embedded?.["wp:featuredmedia"]?.[0];
    const image = media?.media_details?.sizes?.medium_large?.source_url
      || media?.media_details?.sizes?.medium?.source_url
      || media?.source_url || null;
    return {
      title: cleanHtml(post.title?.rendered || "Actualité FFTRI"),
      excerpt: cleanHtml(post.excerpt?.rendered || ""),
      date: post.date || null,
      url: post.link || "https://www.fftri.com/actualites/",
      image
    };
  }).filter(post => post.title && post.url);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/fftri") {
      if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
      try {
        const articles = await getFftriNews();
        return Response.json({
          source: "FFTRI",
          fetchedAt: new Date().toISOString(),
          articles
        }, {
          headers: {
            "Cache-Control": "public, max-age=0, s-maxage=900",
            "Access-Control-Allow-Origin": "*"
          }
        });
      } catch (error) {
        return Response.json({
          source: "FFTRI",
          error: "Le flux FFTRI est momentanément indisponible.",
          articles: []
        }, { status: 502, headers: { "Cache-Control": "no-store" } });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
