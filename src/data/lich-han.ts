// Lịch hạn nộp hồ sơ thuế của doanh nghiệp (/cong-cu/lich-han-thue/). Căn cứ ở doc/tax-source/ của repo app:
// NĐ 252/2026 Điều 10 (thời hạn), Điều 11 (trường hợp không phải nộp); TT 89/2026 Điều 19 (khai GTGT tháng, quý),
// Điều 22 (TNCN khấu trừ khai theo quý). Áp dụng từ 01/7/2026, năm tài chính theo năm dương lịch.
// Chưa đưa: tạm nộp thuế TNDN quý, lệ phí môn bài (chưa có văn bản trong repo). Hạn trùng ngày nghỉ: trang chỉ ghi
// chú chung là được lùi sang ngày làm việc tiếp theo, không tự lùi ngày vì repo chưa có điều khoản và lịch nghỉ lễ.

export type VatPeriod = 'thang' | 'quy';

export interface Options {
  vat: VatPeriod;
  /** Doanh nghiệp có trả tiền lương, tiền công. */
  payroll: boolean;
}

export interface Deadline {
  y: number;
  m: number; // 1..12
  d: number;
  title: string;
  detail: string;
  cite: string;
  kind: 'gtgt' | 'tncn' | 'quyet-toan' | 'dang-ky';
}

export const SOURCES = [
  'Nghị định 252/2026/NĐ-CP Điều 10: thời hạn nộp hồ sơ khai thuế theo tháng, quý, quyết toán',
  'Nghị định 252/2026/NĐ-CP Điều 11 khoản 6, 7: tháng, quý không phát sinh khấu trừ TNCN; không trả lương thì không quyết toán TNCN',
  'Thông tư 89/2026/TT-BTC Điều 19 khoản 1: khai thuế GTGT theo tháng, theo quý; đăng ký đổi sang quý trước 31/01',
  'Thông tư 89/2026/TT-BTC Điều 22 khoản 1: tổ chức trả tiền lương khai thuế TNCN đã khấu trừ theo quý (05/KK-TNCN)',
];

const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const prevMonth = (y: number, m: number) => (m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 });

/** Các hạn nộp rơi vào tháng `m` năm `y`. */
function inMonth(y: number, m: number, o: Options): Deadline[] {
  const out: Deadline[] = [];
  const pm = prevMonth(y, m);
  const isQuarterStart = m % 3 === 1;
  const q = isQuarterStart ? (m === 1 ? 4 : (m - 1) / 3) : 0;
  const qy = m === 1 ? y - 1 : y;
  const qEnd = lastDay(y, m);

  if (o.vat === 'thang') {
    out.push({ y, m, d: 20, kind: 'gtgt', title: `Tờ khai thuế GTGT tháng ${pm.m}/${pm.y}`, detail: 'Mẫu 01/GTGT, khai theo tháng.', cite: 'NĐ 252/2026 Điều 10 khoản 2' });
  }
  if (m === 1 && o.vat === 'thang') {
    out.push({ y, m, d: 31, kind: 'dang-ky', title: `Hạn đăng ký khai thuế GTGT theo quý từ năm ${y}`, detail: 'Chỉ khi muốn đổi từ khai tháng sang khai quý (mẫu 01/ĐK-TĐKTT). Doanh thu năm trước từ 50 tỷ đồng trở xuống.', cite: 'TT 89/2026 Điều 19 khoản 1 điểm b' });
  }
  if (isQuarterStart && o.vat === 'quy') {
    out.push({ y, m, d: qEnd, kind: 'gtgt', title: `Tờ khai thuế GTGT quý ${q}/${qy}`, detail: 'Mẫu 01/GTGT, khai theo quý.', cite: 'NĐ 252/2026 Điều 10 khoản 3' });
  }
  if (isQuarterStart && o.payroll) {
    out.push({ y, m, d: qEnd, kind: 'tncn', title: `Tờ khai thuế TNCN quý ${q}/${qy}`, detail: q === 4 ? 'Mẫu 05/KK-TNCN. Quý cuối năm vẫn phải nộp dù không khấu trừ, nếu không thuộc diện quyết toán TNCN.' : 'Mẫu 05/KK-TNCN. Quý không phát sinh khấu trừ thì không phải nộp.', cite: 'NĐ 252/2026 Điều 10 khoản 3, Điều 11 khoản 6' });
  }
  if (m === 3) {
    out.push({ y, m, d: 31, kind: 'quyet-toan', title: `Quyết toán thuế TNDN năm ${y - 1}`, detail: 'Năm tài chính theo năm dương lịch.', cite: 'NĐ 252/2026 Điều 10 khoản 5 điểm a' });
    if (o.payroll) out.push({ y, m, d: 31, kind: 'quyet-toan', title: `Quyết toán thuế TNCN năm ${y - 1} (05/QTT-TNCN)`, detail: 'Quyết toán phần đã khấu trừ và quyết toán thay cho người lao động ủy quyền.', cite: 'NĐ 252/2026 Điều 10 khoản 5 điểm a, Điều 11 khoản 7' });
  }
  if (m === 4 && o.payroll) {
    out.push({ y, m, d: 30, kind: 'quyet-toan', title: `Người lao động tự quyết toán TNCN năm ${y - 1}`, detail: 'Việc của người lao động không ủy quyền; nhắc họ và cấp chứng từ khấu trừ trước hạn này.', cite: 'NĐ 252/2026 Điều 10 khoản 5 điểm c' });
  }
  return out.sort((a, b) => a.d - b.d);
}

/** Hạn nộp trong 12 tháng tính từ ngày `from` (gồm cả ngày đó). */
export function upcoming(from: { y: number; m: number; d: number }, o: Options, months = 12): Deadline[] {
  const out: Deadline[] = [];
  let { y, m } = from;
  for (let i = 0; i <= months; i++) {
    for (const dl of inMonth(y, m, o)) {
      const afterStart = i > 0 || dl.d >= from.d;
      const beforeEnd = i < months || dl.d < from.d;
      if (afterStart && beforeEnd) out.push(dl);
    }
    if (m === 12) { y += 1; m = 1; } else m += 1;
  }
  return out;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (x: { y: number; m: number; d: number }) => `${pad(x.d)}/${pad(x.m)}/${x.y}`;

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const weekday = (x: { y: number; m: number; d: number }) => WEEKDAYS[new Date(Date.UTC(x.y, x.m - 1, x.d)).getUTCDay()];

/** Gập dòng dài hơn 75 octet theo RFC 5545 (dòng tiếp bắt đầu bằng một dấu cách), không cắt giữa một ký tự. */
function fold(line: string) {
  const enc = new TextEncoder();
  const parts: string[] = [];
  let cur = '';
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > (parts.length ? 74 : 75)) { parts.push(cur); cur = ''; size = 0; }
    cur += ch;
    size += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}

/** Tệp lịch .ics: mỗi hạn một sự kiện cả ngày, nhắc trước `remindDays` ngày lúc 8 giờ sáng. */
export function toIcs(list: Deadline[], remindDays = 3, stamp = new Date()) {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const ymd = (x: { y: number; m: number; d: number }) => `${x.y}${pad(x.m)}${pad(x.d)}`;
  const next = (x: Deadline) => { const t = new Date(Date.UTC(x.y, x.m - 1, x.d + 1)); return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}`; };
  const ts = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FlexaBooks//Lich han thue//VI', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Hạn nộp thuế (FlexaBooks)'];
  list.forEach((x, i) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ymd(x)}-${x.kind}-${i}@flexabooks.com`,
      `DTSTAMP:${ts}`,
      `DTSTART;VALUE=DATE:${ymd(x)}`,
      `DTEND;VALUE=DATE:${next(x)}`,
      `SUMMARY:${esc(`Hạn: ${x.title}`)}`,
      `DESCRIPTION:${esc(`${x.detail}\nCăn cứ: ${x.cite}.\nflexabooks.com/cong-cu/lich-han-thue/`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(`Còn ${remindDays} ngày: ${x.title}`)}`,
      `TRIGGER:-P${remindDays - 1}DT16H`,
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n');
}
