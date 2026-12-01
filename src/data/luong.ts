// Số pháp lý của công cụ tính lương (/cong-cu/tinh-luong/). Chép từ lib/payroll/legal_rates.rb của app (repo
// accounting-software-2026), nơi mỗi số đã đối chiếu với văn bản trong doc/payroll-source/. Luật đổi thì sửa cả hai nơi.
// Áp dụng cho tiền lương từ 01/01/2026 của cá nhân cư trú có hợp đồng lao động từ 3 tháng trở lên.

/** Lương cơ sở, cũng là mức tham chiếu của Luật BHXH 2024 (NĐ 73/2024 Điều 3 k2; Luật 41/2024 Điều 141 k13). */
export const REFERENCE_SALARY = 2_340_000;
/** Trần lương đóng BHXH, BHYT: 20 lần mức tham chiếu (Luật 41/2024 Điều 31; Luật 51/2024 sửa Điều 14 Luật BHYT). */
export const SI_CAP = 20 * REFERENCE_SALARY;

/** Lương tối thiểu vùng tháng từ 01/01/2026 (NĐ 293/2025 Điều 3). Trần BHTN là 20 lần mức của vùng (Luật 74/2025 Điều 34). */
export const REGIONS = [
  { id: 1, label: 'Vùng I', wage: 5_310_000 },
  { id: 2, label: 'Vùng II', wage: 4_730_000 },
  { id: 3, label: 'Vùng III', wage: 4_140_000 },
  { id: 4, label: 'Vùng IV', wage: 3_700_000 },
] as const;
export const UI_CAP_MULTIPLIER = 20;

/** Tỷ lệ đóng trên lương đóng bảo hiểm. */
export const EMPLOYEE_RATES = { bhxh: 0.08, bhyt: 0.015, bhtn: 0.01 };
export const EMPLOYER_RATES = { bhxh: 0.17, tnld: 0.005, bhyt: 0.03, bhtn: 0.01, kpcd: 0.02 };

/** Giảm trừ gia cảnh tháng từ kỳ tính thuế 2026 (NQ 110/2025; Luật 109/2025 Điều 10). */
export const SELF_DEDUCTION = 15_500_000;
export const DEPENDENT_DEDUCTION = 6_200_000;

/** Biểu thuế lũy tiến từng phần theo tháng, 5 bậc (Luật 109/2025 Điều 9 k2). Cận trên null là bậc cuối. */
export const PIT_BRACKETS: { upTo: number | null; rate: number }[] = [
  { upTo: 10_000_000, rate: 0.05 },
  { upTo: 30_000_000, rate: 0.1 },
  { upTo: 60_000_000, rate: 0.2 },
  { upTo: 100_000_000, rate: 0.3 },
  { upTo: null, rate: 0.35 },
];

export const SOURCES = [
  'Luật Bảo hiểm xã hội 41/2024/QH15: tỷ lệ đóng, trần 20 lần mức tham chiếu',
  'Nghị định 73/2024/NĐ-CP: lương cơ sở 2.340.000 đồng',
  'Nghị định 188/2025/NĐ-CP và Luật 51/2024/QH15: BHYT 4,5%, trần đóng',
  'Luật Việc làm 74/2025/QH15 và Nghị định 374/2025/NĐ-CP: BHTN 1% mỗi bên, trần 20 lần lương tối thiểu vùng',
  'Nghị định 293/2025/NĐ-CP: lương tối thiểu vùng từ 01/01/2026',
  'Nghị định 158/2025/NĐ-CP: bảo hiểm tai nạn lao động, bệnh nghề nghiệp 0,5%',
  'Luật Công đoàn 50/2024/QH15: kinh phí công đoàn 2%',
  'Luật Thuế thu nhập cá nhân 109/2025/QH15: biểu 5 bậc',
  'Nghị quyết 110/2025/UBTVQH15: giảm trừ 15,5 triệu và 6,2 triệu đồng',
];

const round = (n: number) => Math.round(n);

export interface PayInput {
  gross: number;
  /** Lương đóng bảo hiểm; null là bằng lương gross. 0 là không đóng. */
  insuranceSalary: number | null;
  region: number;
  dependents: number;
  /** Phần thu nhập không chịu thuế nằm trong gross (người dùng tự xác định). */
  taxFree: number;
}

export function pitOf(assessable: number) {
  let lower = 0;
  const rows: { from: number; to: number | null; rate: number; base: number; tax: number }[] = [];
  for (const b of PIT_BRACKETS) {
    const upper = b.upTo ?? Infinity;
    const base = Math.max(0, Math.min(assessable, upper) - lower);
    rows.push({ from: lower, to: b.upTo, rate: b.rate, base, tax: round(base * b.rate) });
    lower = upper;
  }
  return { rows, total: rows.reduce((s, r) => s + r.tax, 0) };
}

export function calc(i: PayInput) {
  const gross = Math.max(0, i.gross);
  const base = Math.max(0, i.insuranceSalary ?? gross);
  const region = REGIONS.find((r) => r.id === i.region) ?? REGIONS[0];
  const siBase = Math.min(base, SI_CAP);
  const uiBase = Math.min(base, UI_CAP_MULTIPLIER * region.wage);
  const emp = {
    bhxh: round(siBase * EMPLOYEE_RATES.bhxh),
    bhyt: round(siBase * EMPLOYEE_RATES.bhyt),
    bhtn: round(uiBase * EMPLOYEE_RATES.bhtn),
  };
  const empInsurance = emp.bhxh + emp.bhyt + emp.bhtn;
  const taxable = Math.max(0, gross - Math.max(0, i.taxFree));
  const deduction = SELF_DEDUCTION + DEPENDENT_DEDUCTION * Math.max(0, i.dependents);
  const assessable = Math.max(0, taxable - empInsurance - deduction);
  const pit = pitOf(assessable);
  const net = gross - empInsurance - pit.total;
  const er = {
    bhxh: round(siBase * EMPLOYER_RATES.bhxh),
    tnld: round(siBase * EMPLOYER_RATES.tnld),
    bhyt: round(siBase * EMPLOYER_RATES.bhyt),
    bhtn: round(uiBase * EMPLOYER_RATES.bhtn),
    kpcd: round(siBase * EMPLOYER_RATES.kpcd),
  };
  const erTotal = er.bhxh + er.tnld + er.bhyt + er.bhtn + er.kpcd;
  return { gross, base, siBase, uiBase, capped: base > siBase || base > uiBase, emp, empInsurance, taxable, deduction, assessable, pit, net, er, erTotal, cost: gross + erTotal };
}

/** Tìm lương gross nhỏ nhất cho ra thực nhận bằng `net` (thực nhận tăng theo gross nên tìm nhị phân). */
export function grossFromNet(net: number, rest: Omit<PayInput, 'gross'>) {
  let lo = 0;
  let hi = Math.max(1, net) * 3 + 10_000_000;
  while (calc({ ...rest, gross: hi }).net < net) hi *= 2;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (calc({ ...rest, gross: mid }).net >= net) hi = mid;
    else lo = mid;
  }
  return hi;
}
