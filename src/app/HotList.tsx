'use client';

import { useState, useEffect } from 'react';
import { HotItem, HotData } from '@/lib/types';

function getTagClass(tag: string): string {
  if (tag.includes('新')) return 'tag-new';
  if (tag.includes('沸')) return 'tag-boil';
  if (tag.includes('热')) return 'tag-hot';
  return 'tag-default';
}

function getTagLabel(tag: string): string {
  if (tag.includes('新')) return '最新';
  if (tag.includes('沸')) return '沸腾';
  if (tag.includes('热')) return '热门';
  return tag || '热议';
}

function Card({ item }: { item: HotItem }) {
  const sentiment = item.sentiment || { negative: 30, positive: 70 };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <span className="rank">{item.rank}</span>
          <div>
            <h2 className="hotword">{item.hotword}</h2>
            <div className="heat">
              <span className="heat-dot"></span>
              热度 {item.hotwordnum || '0'}
            </div>
          </div>
        </div>
        <span className={`tag ${getTagClass(item.hottag)}`}>
          {getTagLabel(item.hottag)}
        </span>
      </div>

      <div className="summary">
        {item.summary}
      </div>

      <div className="sentiment">
        <div className="sentiment-label">大众情绪分析</div>
        <div className="sentiment-bar">
          <span className="sentiment-icon negative">😠</span>
          <div className="bar-container">
            <div
              className="bar-negative"
              style={{ width: `${sentiment.negative}%` }}
            ></div>
            <div
              className="bar-positive"
              style={{ width: `${sentiment.positive}%` }}
            ></div>
          </div>
          <span className="sentiment-icon positive">😊</span>
        </div>
      </div>

      <div className="insight">
        <h4>💡 需求挖掘</h4>
        <p>{item.insight}</p>
      </div>
    </div>
  );
}

export default function HotList() {
  const [data, setData] = useState<HotData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/hot');
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError('加载数据失败，请稍后重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container">
      <header className="header">
        <h1>微博热搜分析报告</h1>
        <p className="subtitle">
          {data ? formatDate(data.updatedAt) : '加载中...'} · AI 深度洞察
        </p>
        <div className="divider"></div>
      </header>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>正在获取热搜数据...</p>
        </div>
      )}

      {error && (
        <div className="error">
          <p>{error}</p>
          <button onClick={fetchData} className="retry-btn">
            重试
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="refresh-bar">
            <button onClick={fetchData} className="refresh-btn">
              🔄 刷新数据
            </button>
          </div>

          {data.items.map((item) => (
            <Card key={item.rank} item={item} />
          ))}
        </>
      )}

      <footer className="footer">
        <p>数据来源：微博热搜榜 · AI 深度分析</p>
      </footer>
    </div>
  );
}
