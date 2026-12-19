import { LEGAL_UPDATED } from './legalTypes'
import type { LegalDocs } from './legalTypes'

export const PAYMENTS: LegalDocs = {
  vi: {
    title: 'Chính sách thanh toán và hoàn tiền',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'Trang này chỉ nêu những quy tắc thanh toán mà nền tảng đang áp dụng. Đây là bản dự thảo chờ chủ sở hữu phê duyệt.',
    sections: [
      {
        id: 'currency',
        heading: 'Loại tiền',
        paragraphs: [
          'Mỗi dự án dùng một loại tiền, VND hoặc USD, chọn khi tạo dự án. Số tiền không được cộng lẫn giữa các loại tiền.',
        ],
      },
      {
        id: 'deposit',
        heading: 'Đặt cọc và thanh toán còn lại',
        paragraphs: [
          'Sau khi bạn xác nhận giá, nền tảng tạo hóa đơn đặt cọc. Với dự án VND, khoản đặt cọc bằng 50% giá (làm tròn), phần còn lại là hóa đơn còn lại. Hạn thanh toán khoản đặt cọc là 15 ngày kể từ khi hóa đơn được tạo.',
        ],
      },
      {
        id: 'methods',
        heading: 'Cách thanh toán',
        items: [
          'Hóa đơn VND: thanh toán bằng mã QR qua PayOS; kết quả được ghi nhận khi PayOS xác nhận.',
          'Hóa đơn USD: chưa hỗ trợ thanh toán QR PayOS; quản trị viên Orivo ghi nhận thanh toán khi đã nhận tiền.',
          'Quản trị viên có thể đánh dấu một hóa đơn là đã thanh toán; hóa đơn cho biết hình thức đã dùng.',
        ],
      },
      {
        id: 'change-requests',
        heading: 'Yêu cầu thay đổi',
        paragraphs: [
          'Mỗi yêu cầu thay đổi có giá riêng và có thể có khoản đặt cọc (mặc định 0, không vượt quá giá). Hóa đơn đặt cọc chỉ được tạo sau khi cả hai bên đã ký phụ lục. Khi yêu cầu hoàn tất, nền tảng tạo hóa đơn cho phần còn lại (giá trừ đặt cọc).',
        ],
      },
      {
        id: 'refunds',
        heading: 'Hoàn tiền',
        paragraphs: [
          'Nền tảng hiện chưa có quy tắc hoàn tiền chung. Khi xác minh danh tính bị hủy, hóa đơn đặt cọc được giữ ở trạng thái chờ thanh toán. Việc hủy và hoàn tiền được xử lý riêng theo hợp đồng dự án và từng trường hợp.',
        ],
      },
    ],
  },
  en: {
    title: 'Payment and Refund Policy',
    lastUpdated: LEGAL_UPDATED,
    intro:
      'This page states only the payment rules the platform currently applies. This is a draft pending owner approval.',
    sections: [
      {
        id: 'currency',
        heading: 'Currency',
        paragraphs: [
          'Each project uses one currency, VND or USD, chosen when the project is created. Amounts in different currencies are never added together.',
        ],
      },
      {
        id: 'deposit',
        heading: 'Deposit and balance',
        paragraphs: [
          'After you confirm the price, the platform creates a deposit invoice. For VND projects the deposit is 50% of the price (rounded) and the remainder is the balance invoice. The deposit is due 15 days after the invoice is created.',
        ],
      },
      {
        id: 'methods',
        heading: 'How to pay',
        items: [
          'VND invoices: pay by QR code through PayOS; the result is recorded when PayOS confirms it.',
          'USD invoices: PayOS QR payment is not supported; an Orivo administrator records the payment once funds are received.',
          'An administrator can mark an invoice as paid; the invoice shows how it was paid.',
        ],
      },
      {
        id: 'change-requests',
        heading: 'Change requests',
        paragraphs: [
          'Each change request has its own price and may have a deposit (default 0, never above the price). The deposit invoice is created only after both parties have signed the appendix. When the request is completed, the platform creates an invoice for the remainder (price minus deposit).',
        ],
      },
      {
        id: 'refunds',
        heading: 'Refunds',
        paragraphs: [
          'The platform does not yet define a general refund rule. If identity verification is cancelled, the deposit invoice stays pending. Cancellation and refunds are handled separately under the project contract and case by case.',
        ],
      },
    ],
  },
}
