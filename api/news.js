// Materialwissenschafts-News aus mehreren RSS-Feeds, zusammengeführt und von Vercel gecacht.

const FEEDS = [
  { quelle: 'Phys.org', url: 'https://phys.org/rss-feed/technology-news/materials-science/' },
  { quelle: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/matter_energy/materials_science.xml' },
  { quelle: 'Nature Materials', url: 'https://www.nature.com/nmat.rss' },
];

const decode = (s = '') =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decode(m[1]) : '';
};

export function parseFeed(xml, quelle) {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  return items.map((item) => {
    const datum = tag(item, 'pubDate') || tag(item, 'dc:date') || tag(item, 'prism:publicationDate');
    const text = tag(item, 'description');
    return {
      titel: tag(item, 'title'),
      link: tag(item, 'link') || (item.match(/rdf:about="([^"]+)"/) || [])[1] || '',
      datum: datum ? new Date(datum).toISOString() : null,
      text: text.length > 280 ? text.slice(0, 277) + '…' : text,
      quelle,
    };
  }).filter((n) => n.titel && n.link);
}

async function holen({ quelle, url }) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { 'user-agent': 'MawiHub/1.0 (+news reader)' } });
    if (!res.ok) return [];
    return parseFeed(await res.text(), quelle);
  } catch {
    return [];
  }
}

export async function GET() {
  const listen = await Promise.all(FEEDS.map(holen));
  const news = listen
    .flat()
    .sort((a, b) => (b.datum || '').localeCompare(a.datum || ''))
    .slice(0, 40);
  return Response.json(
    { aktualisiert: new Date().toISOString(), news },
    { headers: { 'cache-control': 'public, s-maxage=1800, stale-while-revalidate=86400' } },
  );
}
