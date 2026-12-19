import { LEGAL_UPDATED } from './legalTypes'
import type { LegalDocs } from './legalTypes'

export const PRIVACY: LegalDocs = {
  vi: {
    title: 'Chính sách quyền riêng tư',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'Chính sách này mô tả dữ liệu cá nhân Orivo thu thập và xử lý khi bạn dùng nền tảng, phù hợp Nghị định 13/2023/NĐ-CP. Đây là bản dự thảo chờ chủ sở hữu phê duyệt.',
    sections: [
      {
        id: 'data',
        heading: 'Dữ liệu chúng tôi thu thập',
        items: [
          'Dữ liệu tài khoản: họ tên, email, số điện thoại, ảnh đại diện, mật khẩu hoặc danh tính đăng nhập Google.',
          'Thông tin thực thể và người ký: thông tin doanh nghiệp/cá nhân của dự án, họ tên, loại và số giấy tờ (CCCD, hộ chiếu hoặc loại khác), số điện thoại, email, chữ ký vẽ trên màn hình.',
          'Dữ liệu dự án và hợp đồng: yêu cầu, tính năng, ngân sách, giá, hợp đồng PDF, yêu cầu thay đổi và tiến độ.',
          'Hóa đơn và thanh toán: hóa đơn, trạng thái, số tiền, loại tiền, phương thức thanh toán đã dùng.',
          'Nội dung trao đổi: tin nhắn chat và tệp tải lên (ví dụ tệp đính kèm yêu cầu thay đổi).',
          'Cài đặt: tùy chọn thông báo và ngôn ngữ email, sự đồng ý chính sách quyền riêng tư.',
          'Dữ liệu kỹ thuật: token đăng nhập và dữ liệu lưu trên trình duyệt (xem trang Cookie và lưu trữ cục bộ).',
        ],
      },
      {
        id: 'purposes',
        heading: 'Mục đích sử dụng',
        items: [
          'Tạo, xác thực và quản lý tài khoản.',
          'Thực hiện dự án: lập hợp đồng, xác minh danh tính người ký, phát hành và ghi nhận thanh toán, xử lý yêu cầu thay đổi.',
          'Liên lạc: chat trong ứng dụng, thông báo trong ứng dụng và email theo tùy chọn của bạn.',
          'Bảo mật và tuân thủ nghĩa vụ pháp lý.',
        ],
      },
      {
        id: 'processors',
        heading: 'Bên xử lý thứ ba',
        paragraphs: [
          'Orivo dùng một số bên cung cấp dịch vụ để vận hành nền tảng và chỉ chia sẻ dữ liệu cần thiết:',
        ],
        items: [
          'PayOS: tạo liên kết/mã QR thanh toán cho hóa đơn VND và gửi kết quả thanh toán về Orivo.',
          'Google: đăng nhập bằng Google (OAuth) và phông chữ Google Fonts tải khi mở trang.',
          'Dịch vụ lưu trữ tệp riêng tư để lưu hợp đồng và tệp đính kèm; dịch vụ gửi email để gửi thông báo.',
        ],
      },
      {
        id: 'retention',
        heading: 'Thời gian lưu trữ',
        paragraphs: [
          'Chúng tôi lưu dữ liệu trong thời gian tài khoản còn hoạt động và trong thời gian cần thiết để thực hiện hợp đồng, nghĩa vụ kế toán và pháp lý. Thời hạn cụ thể sẽ được công bố khi được phê duyệt.',
        ],
      },
      {
        id: 'rights',
        heading: 'Quyền của bạn',
        paragraphs: [
          'Bạn có quyền xem và chỉnh sửa thông tin cá nhân, rút lại sự đồng ý và yêu cầu xóa dữ liệu theo quy định pháp luật.',
        ],
        items: [
          'Xem và cập nhật hồ sơ, ảnh đại diện và tùy chọn thông báo trong mục Cài đặt của ứng dụng.',
          'Rút lại sự đồng ý xử lý dữ liệu khi ứng dụng yêu cầu xác nhận; nếu không xác nhận, Orivo tạm ngừng hỗ trợ bạn tiếp tục sử dụng nền tảng.',
          'Các yêu cầu khác (như xóa dữ liệu) được gửi qua kênh hỗ trợ trong ứng dụng.',
        ],
      },
      {
        id: 'security',
        heading: 'Bảo mật',
        paragraphs: [
          'Tệp hợp đồng và đính kèm được lưu ở nơi lưu trữ riêng tư và chỉ tải về qua yêu cầu đã xác thực. Quyền truy cập được kiểm tra ở phía máy chủ.',
        ],
      },
      {
        id: 'children',
        heading: 'Người dưới độ tuổi quy định',
        paragraphs: [
          'Dịch vụ dành cho khách hàng doanh nghiệp và cá nhân có năng lực hành vi dân sự đầy đủ.',
        ],
      },
      {
        id: 'changes',
        heading: 'Thay đổi chính sách',
        paragraphs: [
          'Chúng tôi có thể cập nhật chính sách này; ngày cập nhật được ghi ở đầu trang.',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'This policy describes the personal data Orivo collects and processes when you use the platform, in line with Vietnam Decree 13/2023/ND-CP. This is a draft pending owner approval.',
    sections: [
      {
        id: 'data',
        heading: 'Data we collect',
        items: [
          'Account data: full name, email, phone number, avatar, password or Google sign-in identity.',
          'Entity and signer information: company/individual details of the project, full name, ID type and number (national ID, passport or other), phone, email, on-screen drawn signature.',
          'Project and contract data: requirements, features, budget, price, contract PDFs, change requests and progress.',
          'Invoice and payment records: invoices, status, amounts, currency, payment method used.',
          'Communication content: chat messages and uploaded files (for example change request attachments).',
          'Settings: notification preferences and email language, privacy policy consent.',
          'Technical data: sign-in tokens and data kept in your browser (see the Cookies and local storage page).',
        ],
      },
      {
        id: 'purposes',
        heading: 'How we use it',
        items: [
          'Creating, authenticating and managing accounts.',
          'Delivering projects: generating contracts, verifying signer identity, issuing and recording payments, handling change requests.',
          'Communication: in-app chat, in-app notifications and email according to your preferences.',
          'Security and legal compliance.',
        ],
      },
      {
        id: 'processors',
        heading: 'Third-party processors',
        paragraphs: [
          'Orivo uses service providers to run the platform and shares only the data needed:',
        ],
        items: [
          'PayOS: creates the payment link/QR for VND invoices and reports payment results to Orivo.',
          'Google: Google sign-in (OAuth) and Google Fonts loaded when a page opens.',
          'A private file storage service for contracts and attachments; an email delivery service for notifications.',
        ],
      },
      {
        id: 'retention',
        heading: 'Retention',
        paragraphs: [
          'We keep data while your account is active and for as long as needed to perform contracts and meet accounting and legal obligations. Specific periods will be published once approved.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your rights',
        paragraphs: [
          'You may view and correct your personal data, withdraw consent and request deletion as provided by law.',
        ],
        items: [
          'View and update your profile, avatar and notification preferences in the app Settings.',
          'Withdraw consent to data processing when the app asks you to confirm; if you do not confirm, Orivo pauses support for your continued use of the platform.',
          'Other requests (such as deletion) are sent through the in-app support channel.',
        ],
      },
      {
        id: 'security',
        heading: 'Security',
        paragraphs: [
          'Contract and attachment files are kept in private storage and downloaded only through authenticated requests. Access is checked on the server.',
        ],
      },
      {
        id: 'children',
        heading: 'Minors',
        paragraphs: [
          'The service is for business customers and individuals with full legal capacity.',
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to this policy',
        paragraphs: ['We may update this policy; the update date is shown at the top.'],
      },
    ],
  },
}
