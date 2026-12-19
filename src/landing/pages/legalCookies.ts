import { LEGAL_UPDATED } from './legalTypes'
import type { LegalDocs } from './legalTypes'

export const COOKIES: LegalDocs = {
  vi: {
    title: 'Cookie và lưu trữ cục bộ',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'Trang này giải thích dữ liệu Orivo lưu trong trình duyệt của bạn. Đây là bản dự thảo chờ chủ sở hữu phê duyệt.',
    sections: [
      {
        id: 'what',
        heading: 'Chúng tôi lưu gì',
        items: [
          'Bộ nhớ cục bộ (localStorage): phiên đăng nhập (token truy cập, token làm mới và thông tin người dùng) và các mã đơn thanh toán PayOS gần đây để theo dõi kết quả.',
          'Bộ nhớ phiên (sessionStorage): thông báo phiên hết hạn, lựa chọn đồng ý khi đăng nhập Google và đường dẫn cần quay lại sau khi đăng nhập. Dữ liệu này mất khi đóng tab.',
          'Giao diện sáng/tối và ngôn ngữ chỉ giữ khi trang đang mở, không được lưu lại.',
        ],
      },
      {
        id: 'purpose',
        heading: 'Mục đích',
        paragraphs: [
          'Dữ liệu trên chỉ phục vụ việc đăng nhập, bảo mật và vận hành chức năng. Chúng tôi không dùng cookie quảng cáo hoặc công cụ theo dõi phân tích.',
        ],
      },
      {
        id: 'third',
        heading: 'Bên thứ ba',
        paragraphs: [
          'Trang tải phông chữ từ Google Fonts. Đăng nhập Google và thanh toán PayOS chuyển bạn sang trang của các bên đó, nơi áp dụng chính sách riêng của họ.',
        ],
      },
      {
        id: 'control',
        heading: 'Quản lý',
        paragraphs: [
          'Bạn có thể đăng xuất để xóa phiên, hoặc xóa dữ liệu trang trong cài đặt trình duyệt. Sau khi xóa, bạn cần đăng nhập lại.',
        ],
      },
    ],
  },
  en: {
    title: 'Cookies and Local Storage',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'This page explains the data Orivo keeps in your browser. This is a draft pending owner approval.',
    sections: [
      {
        id: 'what',
        heading: 'What we store',
        items: [
          'Local storage (localStorage): your sign-in session (access token, refresh token and user info) and recent PayOS order codes used to track payment results.',
          'Session storage (sessionStorage): the session-expired notice, your consent choice during Google sign-in and the path to return to after sign-in. It is cleared when the tab closes.',
          'The light/dark theme and language are kept only while the page is open and are not saved.',
        ],
      },
      {
        id: 'purpose',
        heading: 'Purpose',
        paragraphs: [
          'This data is used only for sign-in, security and operating features. We do not use advertising cookies or analytics tracking tools.',
        ],
      },
      {
        id: 'third',
        heading: 'Third parties',
        paragraphs: [
          'The site loads fonts from Google Fonts. Google sign-in and PayOS payment send you to those providers, whose own policies apply.',
        ],
      },
      {
        id: 'control',
        heading: 'Managing it',
        paragraphs: [
          'You can sign out to clear the session, or clear site data in your browser settings. You will need to sign in again afterwards.',
        ],
      },
    ],
  },
}
