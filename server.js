const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const RSS_FEEDS = {
  economy: [
    'https://news.naver.com/rss/section/101',
    'https://rss.hankyung.com/economy.xml',
    'https://www.mk.co.kr/rss/30100041/',
  ],
  world: [
    'https://news.naver.com/rss/section/104',
    'https://rss.hankyung.com/international.xml',
    'https://www.yonhapnewstv.co.kr/category/news/international/feed/',
  ]
};

const LABELS = { economy: '경제', world: '세계' };

function parseXML(xml, category) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const extract = (tag) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
      return m ? m[1].trim() : '';
    };
    const title = extract('title');
    const link = extract('link') || extract('guid');
    const pubDate = extract('pubDate');
    if (title) items.push({ title, link, pubDate, category, label: LABELS[category] });
  }
  return items;
}

async function fetchFeed(urls, category) {
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/rss+xml, application/xml, text/xml, */*',
          'Accept-Language': 'ko-KR,ko;q=0.9',
          'Referer': 'https://news.naver.com/'
        }
      });
      if (!response.ok) { console.warn(`[${category}] ${url} → HTTP ${response.status}`); continue; }
      const xml = await response.text();
      const items = parseXML(xml, category);
      if (items.length > 0) { console.log(`[${category}] ${url} → ${items.length}건`); return items; }
      console.warn(`[${category}] ${url} → 0건, 다음 시도`);
    } catch (err) {
      console.warn(`[${category}] ${url} → ${err.message}`);
    }
  }
  return [];
}

app.get('/api/news/:category', async (req, res) => {
  const { category } = req.params;
  if (!RSS_FEEDS[category]) return res.status(400).json({ error: '지원하지 않는 카테고리 (economy | world)' });
  const items = await fetchFeed(RSS_FEEDS[category], category);
  res.json({ category, label: LABELS[category], count: items.length, items });
});

app.get('/api/news', async (req, res) => {
  try {
    const [econItems, worldItems] = await Promise.all([
      fetchFeed(RSS_FEEDS.economy, 'economy'),
      fetchFeed(RSS_FEEDS.world, 'world')
    ]);
    const all = [...econItems, ...worldItems].sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    res.json({ count: all.length, items: all });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ 네이버 뉴스 서버 실행 중 → http://localhost:${PORT}\n`);
  console.log(`  전체: http://localhost:${PORT}/api/news`);
  console.log(`  경제: http://localhost:${PORT}/api/news/economy`);
  console.log(`  세계: http://localhost:${PORT}/api/news/world\n`);
});