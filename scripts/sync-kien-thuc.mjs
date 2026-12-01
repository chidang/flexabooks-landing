// Chép kịch bản các tập "Mẹo kế toán" từ repo video sang trang Kiến thức.
//
//   node scripts/sync-kien-thuc.mjs [đường dẫn repo video]   (mặc định ../meo-ke-toan-videos)
//
// Đọc videos/<mã>/script.json, mô tả trong videos/<mã>/youtube.md và thời lượng trong public/<mã>/voice.json,
// ghi src/data/kien-thuc.json. Ảnh bìa lấy ở out/yt-thumb/<mã>.png|jpg, đổi sang JPG 1280 px vào
// src/assets/kien-thuc/<mã>.jpg (cần lệnh sips của macOS). Trang build không cần repo video: chạy lại script
// này mỗi khi có tập mới hoặc sửa kịch bản, rồi commit cả tệp JSON và ảnh.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(process.argv[2] || join(root, '../meo-ke-toan-videos'));
const assetDir = join(root, 'src/assets/kien-thuc');
mkdirSync(assetDir, { recursive: true });

const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Đoạn đầu của mục "## Mô tả" trong youtube.md. */
function description(md) {
  const part = md.split(/^## Mô tả\s*$/m)[1];
  return part ? part.trim().split(/\n\s*\n/)[0].trim() : '';
}

/** Cùng công thức với Episode.tsx: LEAD_IN 0,4 s + lời + TAIL 1 s, cảnh kết thêm 1,5 s. */
function duration(voice) {
  const s = voice.reduce((t, v) => t + 0.4 + v.seconds + 1, 0) + 1.5;
  return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
}

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

const episodes = [];
const missing = [];
for (const id of readdirSync(join(src, 'videos')).sort()) {
  const scriptPath = join(src, 'videos', id, 'script.json');
  if (!existsSync(scriptPath)) continue;
  const s = JSON.parse(readFileSync(scriptPath, 'utf8'));
  const ytPath = join(src, 'videos', id, 'youtube.md');
  const voicePath = join(src, 'public', id, 'voice.json');

  const thumb = ['png', 'jpg'].map((e) => join(src, 'out/yt-thumb', `${id}.${e}`)).find(existsSync);
  if (thumb) {
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '--resampleWidth', '1280',
      thumb, '--out', join(assetDir, `${id}.jpg`)], { stdio: 'ignore' });
  } else if (!existsSync(join(assetDir, `${id}.jpg`))) {
    missing.push(id);
  }

  episodes.push({
    id,
    series: s.series || 'Mẹo kế toán tổng hợp',
    episode: s.episode,
    title: s.title,
    slug: slugify(s.title),
    hook: s.hook,
    itemLabel: s.itemLabel || 'Mục',
    description: existsSync(ytPath) ? description(readFileSync(ytPath, 'utf8')) : '',
    duration: existsSync(voicePath) ? duration(JSON.parse(readFileSync(voicePath, 'utf8'))) : undefined,
    // Cảnh kết là lời mời like, đăng ký kênh: trang có ô kêu gọi riêng nên bỏ.
    scenes: s.scenes.filter((c) => c.kind !== 'outro').map((c) => ({
      ...pick(c, ['kind', 'n', 'heading', 'quote', 'bullets', 'labels', 'note', 'entries', 'docs']),
      // Phụ đề viết số tài khoản, số tiền bằng chữ số nên đọc dễ hơn lời đọc.
      text: c.sub || c.text,
    })),
  });
}

const slugs = new Set();
for (const e of episodes) {
  if (slugs.has(e.slug)) throw new Error(`Trùng đường dẫn: ${e.slug}`);
  slugs.add(e.slug);
}

writeFileSync(join(root, 'src/data/kien-thuc.json'), JSON.stringify(episodes, null, 2) + '\n');
console.log(`${episodes.length} tập -> src/data/kien-thuc.json`);
if (missing.length) console.log(`Chưa có ảnh bìa: ${missing.join(', ')} (lưu vào out/yt-thumb/<mã>.png của repo video)`);
