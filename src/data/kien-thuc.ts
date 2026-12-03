// Trang Kiến thức (/kien-thuc): mỗi tập "Mẹo kế toán" một bài. Nội dung sinh từ repo video bằng
// scripts/sync-kien-thuc.mjs vào kien-thuc.json; tệp này giữ phần nhập tay: mã YouTube và giờ lên kênh.
import type { ImageMetadata } from 'astro';
import data from './kien-thuc.json';

export interface EntryLine { dc: string; tk: string; name: string }
export interface Scene {
  kind: 'hook' | 'myth' | 'item' | 'entry' | 'pillars';
  n?: number;
  heading?: string;
  quote?: string;
  bullets?: string[];
  labels?: string[];
  note?: string;
  entries?: { label?: string; lines: EntryLine[] }[];
  docs?: string[];
  text: string;
}
export interface Episode {
  id: string;
  series: string;
  episode: number;
  title: string;
  slug: string;
  hook: string;
  itemLabel: string;
  description: string;
  duration?: string;
  scenes: Scene[];
}

export const SERIES = [
  { name: 'Sổ tay hạch toán', id: 'so-tay-hach-toan', lead: 'Mỗi tập một nhóm nghiệp vụ: bút toán Nợ, Có theo Thông tư 99/2025 và bộ hồ sơ cần lưu.' },
  { name: 'Kế toán cho người mới bắt đầu', id: 'nguoi-moi', lead: 'Từ chứng từ, tài khoản, Nợ Có tới từng phần hành và báo cáo tài chính, theo đúng thứ tự nên học.' },
  { name: 'Mẹo kế toán tổng hợp', id: 'meo-ke-toan', lead: 'Những điểm hay sai, quy định mới và việc cần rà soát trước khi cơ quan thuế kiểm tra.' },
] as const;

/**
 * Mã video YouTube và giờ công khai (giờ Việt Nam). Tập đã lên lịch nhưng chưa tới giờ vẫn có bài; khung
 * video hiện ngày lên kênh, tới giờ thì tự đổi thành nút phát. Tập chưa tải lên thì để trống mã.
 */
export const YOUTUBE: Record<string, { id?: string; at: string }> = {
  t01: { id: 'itwJVtoIxsQ', at: '2026-11-29T03:03:12Z' },
  t02: { id: 'C3XYih05RI8', at: '2026-11-30T00:48:56Z' },
  nm01: { id: '3uomObPccbE', at: '2026-11-29T03:42:15Z' },
  nm02: { id: 'QUUqfL-2I6U', at: '2026-11-29T04:01:07Z' },
  nm03: { id: 's4MuiarBpoc', at: '2026-11-29T05:29:24Z' },
  nm04: { id: 'ZssR36kL4TQ', at: '2026-11-30T00:33:44Z' },
  nm05: { id: 'aIXijJyt4Tk', at: '2026-11-30T00:54:18Z' },
  nm06: { id: 'OUCSqDb1wEU', at: '2026-12-01T00:09:09Z' },
  nm07: { id: 'jLi-F6Z4LFY', at: '2026-12-03T19:00:00+07:00' },
  nm08: { id: 'j3J0X5gZYjg', at: '2026-12-05T08:00:00+07:00' },
  nm09: { id: 'XRZGet7U2Gg', at: '2026-12-08T19:00:00+07:00' },
  ht01: { id: 'trkC-Uztvls', at: '2026-12-10T19:00:00+07:00' },
  nm10: { id: 'IJ_hFSENFKw', at: '2026-12-12T08:00:00+07:00' },
  nm11: { id: 'cjLM4PvgP3E', at: '2026-12-15T19:00:00+07:00' },
  ht02: { id: 'D6QkQFmMGkY', at: '2026-12-17T19:00:00+07:00' },
  nm12: { id: 'YqUQlwdIPR0', at: '2026-12-19T08:00:00+07:00' },
  nm13: { id: '6Kmfp9hvUt0', at: '2026-12-22T19:00:00+07:00' },
  ht03: { id: 'OgCXoDYFwYY', at: '2026-12-24T19:00:00+07:00' },
  nm14: { id: '2BMfKORBfnI', at: '2026-12-26T08:00:00+07:00' },
  nm15: { id: 'SzhrTcoaSVY', at: '2026-12-29T19:00:00+07:00' },
  ht04: { id: 'BAnqqYyR8AM', at: '2026-12-31T19:00:00+07:00' },
  nm16: { id: 'yjc-_NGRE04', at: '2027-01-02T08:00:00+07:00' },
  nm17: { id: 'v1O_KOFa1kg', at: '2027-01-05T19:00:00+07:00' },
  ht05: { id: 'EN5U02R5D-U', at: '2027-01-07T19:00:00+07:00' },
  ht06: { id: 'IOrYUNReAJo', at: '2027-01-09T08:00:00+07:00' },
  nm18: { id: 'u8qCVVCBjls', at: '2027-01-12T19:00:00+07:00' },
  ht07: { id: '4moYpvnWCzM', at: '2027-01-14T19:00:00+07:00' },
  nm19: { id: 'ukkTXFAobJc', at: '2027-01-16T08:00:00+07:00' },
  ht08: { id: 'pjVls6KulP4', at: '2027-01-19T19:00:00+07:00' },
  ht09: { id: 'LnC8P_Nave8', at: '2027-01-21T19:00:00+07:00' },
};

export const EPISODES = data as Episode[];

export function seriesOf(e: Episode) {
  return SERIES.find((s) => s.name === e.series) ?? SERIES[2];
}

/** Các tập cùng loạt, theo số tập. */
export function inSeries(name: string) {
  return EPISODES.filter((e) => e.series === name).sort((a, b) => a.episode - b.episode);
}

const posters = import.meta.glob<{ default: ImageMetadata }>('../assets/kien-thuc/*.jpg', { eager: true });
export function posterOf(e: Episode): ImageMetadata {
  const p = posters[`../assets/kien-thuc/${e.id}.jpg`];
  if (!p) throw new Error(`Thiếu ảnh bìa src/assets/kien-thuc/${e.id}.jpg, chạy scripts/sync-kien-thuc.mjs`);
  return p.default;
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(iso));
