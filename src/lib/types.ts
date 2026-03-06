// 类型定义
export interface HotItem {
  rank: number;
  hotword: string;
  hotwordnum: string;
  hottag: string;
  summary?: string;
  sentiment?: {
    negative: number;
    positive: number;
  };
  insight?: string;
}

export interface HotData {
  items: HotItem[];
  updatedAt: string;
}
