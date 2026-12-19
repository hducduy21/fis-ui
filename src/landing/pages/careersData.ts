import type { Lang } from '../../data/copy'

export interface JobOpening {
  id: string
  title: string
}

/** Static and empty on purpose: a later story can feed this from an API. */
export const OPEN_POSITIONS: JobOpening[] = []

interface Card {
  title: string
  text: string
}
export interface CareersCopy {
  heroTitle: string
  heroText: string
  whyTitle: string
  groups: { heading: string; cards: Card[] }[]
  openTitle: string
  emptyTitle: string
  emptyText: string
}

export const CAREERS_COPY: Record<Lang, CareersCopy> = {
  vi: {
    heroTitle: 'Cùng xây Orivo',
    heroText:
      'Orivo là studio outsource web theo hướng AI-native. Chúng tôi tin vào quy trình rõ ràng, giao tiếp thẳng thắn và sản phẩm làm ra phải dùng được.',
    whyTitle: 'Vì sao nên cùng chúng tôi',
    groups: [
      {
        heading: 'Giá trị',
        cards: [
          { title: 'Rõ ràng', text: 'Phạm vi, giá và hợp đồng được nói rõ ngay từ đầu.' },
          {
            title: 'Chịu trách nhiệm',
            text: 'Mỗi người sở hữu phần việc của mình đến khi bàn giao.',
          },
          {
            title: 'Chất lượng',
            text: 'Kiểm thử và rà soát là một phần của công việc, không phải việc làm thêm.',
          },
        ],
      },
      {
        heading: 'Cách làm việc',
        cards: [
          {
            title: 'AI là đồng nghiệp',
            text: 'Con người và AI agent cùng làm việc trong một quy trình chung.',
          },
          {
            title: 'Quy trình theo giai đoạn',
            text: 'Yêu cầu, xác nhận, xây dựng, bàn giao, mỗi bước có người phụ trách.',
          },
          { title: 'Ghi lại để chia sẻ', text: 'Quyết định được viết ra để cả nhóm cùng nắm.' },
        ],
      },
      {
        heading: 'Phúc lợi',
        cards: [
          { title: 'Học liên tục', text: 'Thử công cụ mới và chia sẻ điều học được.' },
          { title: 'Tập trung vào việc quan trọng', text: 'Ít họp, nhiều thời gian để làm sâu.' },
          {
            title: 'Chi tiết sẽ công bố',
            text: 'Thông tin phúc lợi cụ thể sẽ được cập nhật khi mở vị trí.',
          },
        ],
      },
    ],
    openTitle: 'Vị trí đang tuyển',
    emptyTitle: 'Hiện chưa có vị trí nào đang mở',
    emptyText:
      'Nếu bạn thấy mình phù hợp, hãy gửi CV cho chúng tôi. Kênh nhận hồ sơ sẽ được công bố ngay tại trang này khi sẵn sàng.',
  },
  en: {
    heroTitle: 'Build Orivo with us',
    heroText:
      'Orivo is an AI-native web outsourcing studio. We believe in a clear process, direct communication and shipping things that actually work.',
    whyTitle: 'Why join us',
    groups: [
      {
        heading: 'Values',
        cards: [
          { title: 'Clarity', text: 'Scope, price and contract are stated up front.' },
          { title: 'Ownership', text: 'Everyone owns their work through to handover.' },
          { title: 'Quality', text: 'Testing and review are part of the job, not extra work.' },
        ],
      },
      {
        heading: 'Ways of working',
        cards: [
          { title: 'AI as teammates', text: 'People and AI agents work in one shared process.' },
          {
            title: 'Staged delivery',
            text: 'Requirements, confirmation, build, handover, each with an owner.',
          },
          {
            title: 'Write it down',
            text: 'Decisions are recorded so the whole team stays aligned.',
          },
        ],
      },
      {
        heading: 'Benefits',
        cards: [
          { title: 'Keep learning', text: 'Try new tools and share what you learn.' },
          { title: 'Focus on what matters', text: 'Fewer meetings, more time for deep work.' },
          {
            title: 'Details to come',
            text: 'Specific benefits will be published when roles open.',
          },
        ],
      },
    ],
    openTitle: 'Open positions',
    emptyTitle: 'No open positions yet',
    emptyText:
      'If you think you would be a good fit, send us your CV. How to submit it will be announced on this page when ready.',
  },
}
