import { AFTER_EXPIRY, EARLY_BIRD, REFUND_DAYS, SALES_OPEN, SERVICE_FIRM_TIERS, TRIAL_DAYS, formatVnd } from './pricing';

// `sales: true` là câu nói về giá, thanh toán: ẩn khi SALES_OPEN là false.
const ALL_FAQ: { q: string; a: string; sales?: boolean }[] = [
  {
    q: `Hết ${TRIAL_DAYS} ngày dùng thử thì sao?`,
    a: SALES_OPEN
      ? `Dữ liệu bạn đã nhập vẫn còn nguyên. Bạn chọn gói và thanh toán để dùng tiếp; chưa mua thì tài khoản tạm dừng ghi sổ, không bị xóa. Dùng thử không cần thẻ nên không có khoản trừ tiền tự động.`
      : 'Dữ liệu bạn đã nhập vẫn còn nguyên, bạn vẫn đăng nhập để xem và xuất dữ liệu. Dùng thử không cần thẻ nên không có khoản trừ tiền tự động.',
  },
  {
    q: 'Hết hạn gói mà chưa gia hạn thì dữ liệu ra sao?',
    a: `Dữ liệu không bị xóa. Trong ${AFTER_EXPIRY.graceDays} ngày sau ngày hết hạn, bạn vẫn ghi, sửa được chứng từ thuộc thời gian đã trả phí để chốt sổ; Trợ lý AI tạm tắt. Sổ sách, báo cáo vẫn xem, in, xuất Excel miễn phí ${AFTER_EXPIRY.freeMonths} tháng kể từ ngày hết hạn, và bạn tải được toàn bộ dữ liệu về máy. Hết ${AFTER_EXPIRY.freeMonths} tháng đó, muốn xem tiếp trên phần mềm thì mua gói Lưu trữ. Gia hạn lúc nào cũng làm tiếp trên chính dữ liệu cũ.`,
    sales: true,
  },
  {
    q: 'Phần mềm theo chế độ kế toán nào?',
    a: 'Doanh nghiệp nhỏ và vừa theo Thông tư 133/2016 hoặc Thông tư 99/2025; doanh nghiệp siêu nhỏ theo Thông tư 58/2026; hộ, cá nhân kinh doanh theo Thông tư 152/2025. Sổ, báo cáo tài chính và tờ khai in theo mẫu của từng chế độ.',
  },
  {
    q: 'Có phải cài đặt gì không?',
    a: 'Không. Bạn dùng trên trình duyệt của máy tính, điện thoại hoặc máy tính bảng. Bản mới cập nhật tự động.',
  },
  {
    q: 'Dữ liệu của tôi để ở đâu, có an toàn không?',
    a: 'Dữ liệu lưu trên máy chủ và truyền qua kết nối mã hóa (HTTPS). Mỗi người dùng chỉ thấy phần được phân quyền. Cách chúng tôi xử lý dữ liệu cá nhân ghi ở trang Chính sách bảo vệ dữ liệu cá nhân.',
  },
  {
    q: 'Đang dùng phần mềm khác, chuyển sang có khó không?',
    a: 'Bạn xuất sổ nhật ký chung và bảng số dư từ phần mềm cũ ra Excel, phần mềm nhập vào và kiểm tra số liệu trước khi ghi. Gói Doanh nghiệp được hỗ trợ miễn phí; gói Chuyên nghiệp thì chúng tôi làm thay bạn.',
  },
  {
    q: 'Trợ lý AI làm được gì, có tự ghi sổ không?',
    a: 'Trợ lý trả lời câu hỏi về số liệu của công ty và cách dùng phần mềm, gợi ý định khoản, đọc hóa đơn PDF hay ảnh để điền form, ghép cột sao kê và chỉ ra chỗ sổ có thể sai. Khi được giao việc, trợ lý lập chứng từ nháp cho dòng sao kê, hóa đơn mua dịch vụ, gắn phiếu đã có vào dòng sao kê và đối trừ công nợ. Trợ lý không tự ghi sổ: bạn kiểm tra rồi tự bấm ghi sổ.',
  },
  {
    q: 'Giao việc cho trợ lý thì kiểm soát thế nào?',
    a: 'Người quản trị hoặc kế toán trưởng bật từng việc, đặt số tiền tối đa và mức chắc chắn tối thiểu. Trợ lý chạy với đúng quyền của người giao việc, không vào kỳ đã khóa sổ. Chứng từ trợ lý lập nằm trên một hàng đợi riêng: bạn ghi sổ, trả lại theo lô, hoặc hoàn tác cả lần chạy khi chứng từ còn là nháp. Phần lớn dòng được quyết theo quy tắc và lịch sử hạch toán của công ty, chỉ dòng khó mới gọi mô hình và tính vào hạn mức token.',
  },
  {
    q: 'Hạn mức token của Trợ lý AI tính thế nào?',
    a: 'Token là đơn vị đo lượng chữ trợ lý đọc và viết. Mỗi lần hỏi, phần mềm cộng cả phần câu hỏi, số liệu trợ lý phải đọc và câu trả lời, nên câu hỏi cần đọc nhiều sổ sẽ tốn nhiều token hơn. Hạn mức tính theo tháng dương lịch, đầu tháng tính lại từ đầu. Màn hình Trợ lý AI hiện số token đã dùng và nhắc khi sắp hết.',
  },
  {
    q: 'Dùng hết hạn mức token trong tháng thì sao?',
    a: SALES_OPEN ? 'Phần mềm kế toán vẫn chạy đủ. Trợ lý tạm dừng tới đầu tháng sau, hoặc bạn mua thêm token.' : 'Phần mềm kế toán vẫn chạy đủ. Trợ lý tạm dừng tới đầu tháng sau.',
  },
  {
    q: 'Có xuất hóa đơn GTGT cho phí phần mềm không?',
    a: 'Có. Giá trên trang chưa gồm thuế GTGT; chúng tôi xuất hóa đơn điện tử cho mỗi lần thanh toán.',
    sales: true,
  },
  {
    q: 'Đổi gói giữa năm được không?',
    a: 'Được. Nâng gói thì trả phần chênh lệch cho số tháng còn lại. Hạ gói áp dụng từ kỳ gia hạn sau.',
    sales: true,
  },
  {
    q: SALES_OPEN ? 'Tôi làm kế toán dịch vụ cho nhiều công ty thì tính giá thế nào?' : 'Tôi làm kế toán dịch vụ cho nhiều công ty thì dùng thế nào?',
    a: !SALES_OPEN
      ? 'Một tài khoản đăng nhập dùng được cho mọi công ty bạn giữ sổ. Trang Công ty của tôi liệt kê các công ty, tìm được theo tên hoặc mã số thuế, bấm một lần là chuyển sang công ty khác. Chi tiết ở trang Đối tác.'
      : `Một tài khoản đăng nhập dùng được cho mọi công ty bạn giữ sổ. Trang Công ty của tôi liệt kê các công ty, tìm được theo tên hoặc mã số thuế, bấm một lần là chuyển sang công ty khác. Từ ${SERVICE_FIRM_TIERS[0].from} công ty trở lên có giá riêng: ${formatVnd(SERVICE_FIRM_TIERS[0].pricePerYear)} mỗi công ty một năm, từ ${SERVICE_FIRM_TIERS[1].from} công ty là ${formatVnd(SERVICE_FIRM_TIERS[1].pricePerYear)}, từ ${SERVICE_FIRM_TIERS[2].from} công ty là ${formatVnd(SERVICE_FIRM_TIERS[2].pricePerYear)}, mỗi công ty đủ tính năng gói Doanh nghiệp. Chi tiết ở mục Kế toán dịch vụ của trang Bảng giá.`,
  },
  {
    q: 'Công ty tôi có mẫu chứng từ, báo cáo riêng, hoặc cần nối với phần mềm đang dùng thì sao?',
    a: 'Chúng tôi nhận chỉnh mẫu chứng từ, mẫu báo cáo quản trị, cách nhập liệu và cách tính theo yêu cầu, làm thêm chức năng riêng, kết nối với phần mềm bán hàng, kho, nhân sự hay ERP công ty đang dùng. Bạn gửi mẫu hoặc mô tả qua Zalo, chúng tôi khảo sát và báo giá miễn phí. Chi tiết ở trang Dịch vụ.',
  },
  {
    q: 'Hoàn tiền thế nào?',
    a: `Trong ${REFUND_DAYS} ngày đầu sau khi mua gói lần đầu, bạn báo không muốn dùng tiếp thì chúng tôi hoàn lại số tiền đã trả. Ưu đãi giảm ${EARLY_BIRD.percent}% năm đầu vẫn được hoàn theo số tiền thực trả.`,
    sales: true,
  },
];

export const FAQ = ALL_FAQ.filter((f) => SALES_OPEN || !f.sales);
