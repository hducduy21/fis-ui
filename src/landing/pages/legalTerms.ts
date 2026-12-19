import { LEGAL_UPDATED } from './legalTypes'
import type { LegalDocs } from './legalTypes'

export const TERMS: LegalDocs = {
  vi: {
    title: 'Điều khoản dịch vụ',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'Các điều khoản này áp dụng khi bạn tạo tài khoản và đặt dự án trên nền tảng Orivo. Đây là bản dự thảo chờ chủ sở hữu phê duyệt.',
    sections: [
      {
        id: 'accounts',
        heading: 'Tài khoản',
        paragraphs: [
          'Bạn đăng ký bằng email và mật khẩu hoặc đăng nhập bằng Google. Bạn chịu trách nhiệm giữ bí mật thông tin đăng nhập và về hoạt động trong tài khoản.',
          'Tài khoản có thể bị tạm khóa hoặc vô hiệu hóa nếu vi phạm các điều khoản này; khi đó bạn sẽ thấy thông báo tương ứng lúc đăng nhập.',
        ],
      },
      {
        id: 'ordering',
        heading: 'Đặt dự án và xác nhận giá',
        paragraphs: [
          'Bạn gửi yêu cầu dự án (thông tin, tính năng, ngân sách, loại tiền VND hoặc USD, chọn khi tạo dự án). Dự án đi qua các giai đoạn: phân tích yêu cầu, xác nhận (giá và hợp đồng), xây dựng và bàn giao.',
          'Orivo đưa ra giá cho dự án. Bạn có thể xác nhận giá hoặc yêu cầu ước tính lại. Khi bạn xác nhận, giá được khóa và hợp đồng được tạo.',
        ],
      },
      {
        id: 'contract',
        heading: 'Hợp đồng và chữ ký',
        paragraphs: [
          'Hợp đồng được tạo dưới dạng tệp PDF để bạn xem trước khi ký. Bạn ký bằng chữ ký vẽ trên màn hình và xác nhận đồng ý, đồng thời cung cấp thông tin người ký (họ tên, loại và số giấy tờ, số điện thoại, email).',
          'Quản trị viên Orivo xác minh danh tính người ký trước khi Orivo ký. Hợp đồng chỉ có hiệu lực sau khi cả hai bên đã ký. Bạn cam kết thông tin người ký là chính xác.',
        ],
      },
      {
        id: 'payment',
        heading: 'Thanh toán và hóa đơn',
        paragraphs: [
          'Orivo phát hành hóa đơn trên nền tảng, gồm hóa đơn đặt cọc và hóa đơn còn lại. Chi tiết xem tại trang Thanh toán và hoàn tiền.',
        ],
      },
      {
        id: 'change-requests',
        heading: 'Yêu cầu thay đổi',
        paragraphs: [
          'Sau khi dự án vào giai đoạn xây dựng hoặc bàn giao, bạn có thể gửi yêu cầu thay đổi. Mỗi yêu cầu có giá riêng, có thể có khoản đặt cọc, và cần bạn xác nhận giá cùng phụ lục hợp đồng do hai bên ký trước khi thực hiện.',
        ],
      },
      {
        id: 'content',
        heading: 'Nội dung và tệp tải lên',
        paragraphs: [
          'Bạn có thể tải tệp lên (ví dụ tệp đính kèm yêu cầu thay đổi) và trao đổi qua kênh chat trong ứng dụng. Bạn bảo đảm có quyền sử dụng nội dung mình cung cấp và không tải lên nội dung vi phạm pháp luật.',
        ],
      },
      {
        id: 'ip',
        heading: 'Quyền sở hữu trí tuệ',
        paragraphs: [
          'Quyền sở hữu sản phẩm bàn giao và quyền sử dụng được quy định trong hợp đồng dự án đã ký. Nội dung bạn cung cấp vẫn thuộc về bạn. Nền tảng Orivo, thương hiệu và mã nguồn của nền tảng thuộc về Orivo.',
        ],
      },
      {
        id: 'liability',
        heading: 'Giới hạn trách nhiệm',
        paragraphs: [
          'Trong phạm vi pháp luật cho phép, Orivo không chịu trách nhiệm cho thiệt hại gián tiếp phát sinh từ việc sử dụng nền tảng. Phạm vi bảo hành và trách nhiệm của sản phẩm bàn giao được nêu trong hợp đồng dự án.',
        ],
      },
      {
        id: 'termination',
        heading: 'Chấm dứt',
        paragraphs: [
          'Bạn có thể ngừng sử dụng dịch vụ bất cứ lúc nào. Orivo có thể tạm ngừng hoặc chấm dứt tài khoản vi phạm điều khoản. Việc hủy dự án đang thực hiện và các khoản đã phát sinh được xử lý theo hợp đồng.',
        ],
      },
      {
        id: 'law',
        heading: 'Luật áp dụng và giải quyết tranh chấp',
        paragraphs: [
          'Các bên ưu tiên thương lượng. Luật điều chỉnh và cơ quan giải quyết tranh chấp được nêu trong hợp đồng dự án đã ký.',
        ],
      },
      {
        id: 'changes',
        heading: 'Thay đổi điều khoản',
        paragraphs: [
          'Orivo có thể cập nhật các điều khoản này; ngày cập nhật được ghi ở đầu trang. Việc tiếp tục sử dụng dịch vụ sau khi cập nhật nghĩa là bạn chấp nhận bản mới.',
        ],
      },
    ],
  },
  en: {
    title: 'Terms of Service',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'These terms apply when you create an account and order a project on the Orivo platform. This is a draft pending owner approval.',
    sections: [
      {
        id: 'accounts',
        heading: 'Accounts',
        paragraphs: [
          'You register with email and password or sign in with Google. You are responsible for keeping your credentials confidential and for activity in your account.',
          'An account may be suspended or disabled if it breaches these terms; you will see a matching message when signing in.',
        ],
      },
      {
        id: 'ordering',
        heading: 'Ordering and price confirmation',
        paragraphs: [
          'You submit a project request (details, features, budget, and the currency, VND or USD, chosen at creation). A project moves through stages: requirement analysis, confirmation (price and contract), build and handover.',
          'Orivo provides a price for the project. You may confirm it or ask for a re-estimate. Once you confirm, the price is locked and the contract is generated.',
        ],
      },
      {
        id: 'contract',
        heading: 'Contract and signature',
        paragraphs: [
          'The contract is generated as a PDF you can view before signing. You sign with a signature drawn on screen and confirm your agreement, and provide signer details (full name, ID type and number, phone, email).',
          'An Orivo administrator verifies the signer identity before Orivo signs. The contract takes effect only after both parties have signed. You confirm the signer details are accurate.',
        ],
      },
      {
        id: 'payment',
        heading: 'Payment and invoices',
        paragraphs: [
          'Orivo issues invoices on the platform, including a deposit invoice and a balance invoice. See the Payment and refunds page for details.',
        ],
      },
      {
        id: 'change-requests',
        heading: 'Change requests',
        paragraphs: [
          'Once a project is in build or handover you may submit change requests. Each has its own price, may have a deposit, and needs your price confirmation and a contract appendix signed by both parties before work proceeds.',
        ],
      },
      {
        id: 'content',
        heading: 'Content and uploaded files',
        paragraphs: [
          'You may upload files (for example change request attachments) and communicate through the in-app chat. You warrant that you may use the content you provide and will not upload unlawful content.',
        ],
      },
      {
        id: 'ip',
        heading: 'Intellectual property',
        paragraphs: [
          'Ownership and usage rights of delivered work are set out in the signed project contract. Content you provide remains yours. The Orivo platform, brand and its source code belong to Orivo.',
        ],
      },
      {
        id: 'liability',
        heading: 'Limitation of liability',
        paragraphs: [
          'To the extent permitted by law, Orivo is not liable for indirect damages arising from use of the platform. Warranty scope and liability for delivered work are stated in the project contract.',
        ],
      },
      {
        id: 'termination',
        heading: 'Termination',
        paragraphs: [
          'You may stop using the service at any time. Orivo may suspend or terminate accounts that breach these terms. Cancelling a project in progress and amounts already incurred are handled under the contract.',
        ],
      },
      {
        id: 'law',
        heading: 'Governing law and disputes',
        paragraphs: [
          'The parties will first try to resolve disputes by negotiation. The governing law and dispute forum are stated in the signed project contract.',
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to these terms',
        paragraphs: [
          'Orivo may update these terms; the update date is shown at the top. Continued use after an update means you accept the new version.',
        ],
      },
    ],
  },
}
