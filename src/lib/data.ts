import { HotItem, HotData } from './types';

const TIANAPI_KEY = process.env.TIANAPI_KEY || 'bf682b01658bc4ad407dca68c9887f2d';
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_ENDPOINT = process.env.MINIMAX_ENDPOINT || 'https://api.minimaxi.com/v1/chat/completions';

// Step 2: 搜索新闻背景 (Google News RSS)
async function searchNewsBackground(hotword: string): Promise<string> {
  try {
    const query = encodeURIComponent(hotword);
    const response = await fetch(
      `https://news.google.com/rss/search?q=${query}&hl=zh-CN&gl=CN&ceid=CN:zh`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      }
    );

    if (!response.ok) {
      return '';
    }

    const xml = await response.text();
    const titleRegex = /<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/g;
    const titles: string[] = [];
    let match;
    while ((match = titleRegex.exec(xml)) !== null && titles.length < 5) {
      const title = match[1] || match[2];
      if (title && !title.includes('Google News') && title.length > 5) {
        titles.push(title.trim());
      }
    }

    return titles.length > 0 ? titles.join('；') : '';
  } catch (error) {
    return '';
  }
}

// Step 3: AI 深度分析 (使用 MiniMax API)
async function analyzeWithAI(hotword: string, newsContext: string): Promise<{
  sentiment: { negative: number; positive: number };
  insight: string;
  summary: string;
}> {
  if (!MINIMAX_API_KEY) {
    return generateFallbackAnalysis(hotword);
  }

  try {
    const prompt = `你是一个专业的舆情分析师。请分析以下微博热搜话题：

话题：${hotword}
相关新闻背景：${newsContext || '无'}

请严格按照以下JSON格式输出分析结果：
{"sentiment":{"negative":数字,"positive":数字},"summary":"一句话事件概要","insight":"需求挖掘和创业机会"}`;

    const response = await fetch(MINIMAX_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'MiniMax-M2.5',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 512,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MiniMax API error:', response.status, errorText);
      return generateFallbackAnalysis(hotword);
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content || '';

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        sentiment: {
          negative: Math.max(10, Math.min(90, parsed.sentiment?.negative || 30)),
          positive: Math.max(10, Math.min(90, parsed.sentiment?.positive || 70)),
        },
        summary: parsed.summary || `关于"${hotword}"的话题引发热议`,
        insight: parsed.insight || '内容消费市场需求稳定',
      };
    }

    return generateFallbackAnalysis(hotword);
  } catch (error) {
    console.error('AI analysis error:', error);
    return generateFallbackAnalysis(hotword);
  }
}

// 降级分析方案
function generateFallbackAnalysis(hotword: string): {
  sentiment: { negative: number; positive: number };
  insight: string;
  summary: string;
} {
  const negativeKeywords = ['战争', '冲突', '死亡', '事故', '灾难', '犯罪', '腐败', '争议', '危机', '塌房', '翻车', '被捕', '去世'];
  const positiveKeywords = ['好消息', '成功', '喜悦', '庆祝', '突破', '创新', '获奖', '欢乐', '希望', '首发', '上线', '开播', '夺冠', '胜'];

  let negativeScore = 30;
  for (const keyword of negativeKeywords) {
    if (hotword.includes(keyword)) {
      negativeScore += 20;
    }
  }
  for (const keyword of positiveKeywords) {
    if (hotword.includes(keyword)) {
      negativeScore -= 15;
    }
  }
  negativeScore = Math.max(10, Math.min(90, negativeScore));

  const insights: Record<string, string> = {
    '养老': '养老服务 + 智慧养老解决方案市场需求激增',
    '女性': '女性经济 + 职场服务市场潜力巨大',
    'AI': 'AI 工具 + 内容创作服务赛道火热',
    '消费': '消费金融 + 理性理财服务需求旺盛',
    '政策': '政策咨询 + 合规服务市场广阔',
    '健康': '健康管理 + 医疗服务需求日益增长',
    '教育': '在线教育 + 职业技能培训市场广阔',
    '明星': '娱乐内容 + 明星周边产业持续火热',
    '电影': '影视娱乐 + 内容消费市场繁荣',
    '游戏': '游戏产业 + 互动娱乐市场持续扩大',
  };

  let insight = '内容消费 + 信息服务市场需求稳定';
  for (const [keyword, ins] of Object.entries(insights)) {
    if (hotword.includes(keyword)) {
      insight = ins;
      break;
    }
  }

  return {
    sentiment: { negative: negativeScore, positive: 100 - negativeScore },
    summary: `关于"${hotword}"的相关话题在微博引发热议，相关内容持续受到网友关注。`,
    insight,
  };
}

export async function fetchWeiboHot(): Promise<HotData> {
  try {
    const response = await fetch(
      `https://apis.tianapi.com/weibohot/index?key=${TIANAPI_KEY}`
    );

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();

    if (data.code !== 200) {
      throw new Error(data.msg || 'API error');
    }

    const topItems = data.result.list.slice(0, 10);

    const items: HotItem[] = await Promise.all(
      topItems.map(async (item: any, index: number) => {
        const hotword = item.hotword;
        const newsContext = await searchNewsBackground(hotword);
        const analysis = await analyzeWithAI(hotword, newsContext);

        return {
          rank: index + 1,
          hotword: item.hotword,
          hotwordnum: item.hotwordnum,
          hottag: item.hottag || '',
          summary: analysis.summary,
          sentiment: analysis.sentiment,
          insight: analysis.insight,
        };
      })
    );

    return { items, updatedAt: new Date().toISOString() };
  } catch (error) {
    console.error('Error fetching weibo hot:', error);
    return { items: [], updatedAt: new Date().toISOString() };
  }
}

// 缓存
let cachedData: HotData | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 分钟缓存

export async function getHotData(): Promise<HotData> {
  const now = Date.now();
  if (cachedData && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedData;
  }
  cachedData = await fetchWeiboHot();
  lastFetchTime = now;
  return cachedData;
}
