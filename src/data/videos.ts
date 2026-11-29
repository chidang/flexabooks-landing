// Video hướng dẫn trên kênh YouTube FlexaBooks (trang /video-huong-dan). Thứ tự và nhóm theo kế hoạch loạt video
// ở repo flexabooks-videos (ke-hoach-video-youtube.md). Đăng thêm video thì thêm một dòng và một ảnh bìa
// 1280x720 trong src/assets/video.
import type { ImageMetadata } from 'astro';
import v01 from '../assets/video/v01.jpg';
import v02 from '../assets/video/v02.jpg';
import v03 from '../assets/video/v03.jpg';
import v04 from '../assets/video/v04.jpg';
import v05 from '../assets/video/v05.jpg';
import v06 from '../assets/video/v06.jpg';
import v07 from '../assets/video/v07.jpg';
import v08 from '../assets/video/v08.jpg';
import v09 from '../assets/video/v09.jpg';
import v10 from '../assets/video/v10.jpg';

export const VIDEO_CHANNEL_URL = 'https://www.youtube.com/@flexabooks';

export interface Video {
  id: string;
  title: string;
  summary: string;
  duration: string;
  poster: ImageMetadata;
}

export const VIDEO_GROUPS: { id: string; title: string; lead: string; videos: Video[] }[] = [
  {
    id: 'bat-dau',
    title: 'Bắt đầu với FlexaBooks',
    lead: 'Từ lúc đăng ký tới khi sổ sách sẵn sàng để ghi chứng từ đầu tiên.',
    videos: [
      { id: 'foQ2MMLqKik', title: 'Đăng ký và dùng thử một tháng', duration: '2:18', poster: v01,
        summary: 'Đăng ký bằng email, khai thông tin công ty, chọn chế độ kế toán, năm tài chính và kỳ khai thuế GTGT.' },
      { id: 'UJqKzOLK3os', title: 'Khai báo ban đầu: danh mục và số dư đầu kỳ', duration: '4:48', poster: v02,
        summary: 'Hệ thống tài khoản, khách hàng, nhà cung cấp, vật tư, ngân hàng; số dư, tồn kho và công nợ đầu kỳ.' },
      { id: '1p0vK3ZckNE', title: 'Chuyển từ phần mềm khác sang trong một buổi', duration: '4:37', poster: v03,
        summary: 'Nhập sổ nhật ký chung từ Excel, để phần mềm rà soát lỗi số liệu cũ, sửa sai sót của năm trước.' },
    ],
  },
  {
    id: 'hang-thang',
    title: 'Việc hằng tháng',
    lead: 'Hóa đơn, chứng từ, công nợ, việc cuối tháng và báo cáo nộp cơ quan thuế.',
    videos: [
      { id: 'QIIAUeqiD20', title: 'Nhập hóa đơn mua vào: tệp XML và AI đọc PDF, ảnh', duration: '2:58', poster: v04,
        summary: 'Nhập hàng loạt hóa đơn XML, chụp hóa đơn giấy để trợ lý điền sẵn, đối chiếu rồi hạch toán.' },
      { id: '2j6BdMJCbvs', title: 'Sao kê ngân hàng: nhập tệp Excel, hạch toán, đối soát', duration: '3:24', poster: v05,
        summary: 'Nhập sao kê Excel của bất kỳ ngân hàng nào, trợ lý ghép cột; hạch toán từng dòng, gắn chứng từ có sẵn rồi đối soát.' },
      { id: 'Ser0Z6mNBe4', title: 'Giao cho trợ lý AI lập chứng từ nháp cả tháng', duration: '3:26', poster: v06,
        summary: 'Trợ lý lập nháp từ sao kê và hóa đơn; kế toán duyệt trên hàng đợi rồi ghi sổ hàng loạt.' },
      { id: 'p1Oosca_oqk', title: 'Thu tiền khách, trả tiền nhà cung cấp và đối trừ công nợ', duration: '2:31', poster: v07,
        summary: 'Thu, chi theo từng hóa đơn, theo dõi khoản quá hạn, đối trừ tiền trả trước và xem sổ chi tiết công nợ.' },
      { id: 'cfNzIytLLbU', title: 'Việc cuối tháng: khấu hao, phân bổ, kết chuyển', duration: '2:58', poster: v08,
        summary: 'Danh sách việc cuối tháng: khấu hao TSCĐ, phân bổ CCDC, kết chuyển lãi lỗ và khóa sổ.' },
      { id: 'zQE6ImPAGco', title: 'Báo cáo tài chính và tờ khai thuế GTGT, TNDN', duration: '3:00', poster: v09,
        summary: 'Lập B01 đến B09, tờ khai 01/GTGT và quyết toán TNDN, kiểm số trước khi nộp, tải tệp XML.' },
    ],
  },
  {
    id: 'ho-kinh-doanh',
    title: 'Hộ kinh doanh',
    lead: 'Dành cho hộ, cá nhân kinh doanh ghi sổ theo Thông tư 152/2025.',
    videos: [
      { id: '_7y6rj2egGE', title: 'Ghi sổ không cần biết Nợ, Có', duration: '3:16', poster: v10,
        summary: 'Sổ thu chi nhanh, sổ S1a đến S3a-HKD, tính thuế GTGT và TNCN theo kỳ, lập tờ khai 01/CNKD.' },
    ],
  },
];
