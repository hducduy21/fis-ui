export type Lang = 'en' | 'vi'

export const FIS_COPY = {
  en: {
    nav: {
      process: 'How it works',
      pricing: 'Pricing',
      team: 'Team',
      signin: 'Sign in',
      cta: 'Start your project',
    },
    badgeShort: 'AI-native web studio',
    v2: {
      eyebrow: 'AI-native web studio',
      h1a: 'Every business',
      h1b: 'deserves a website',
      h1c: 'that ships.',
      sub: 'Tell us what you need. Our AI drafts the design, our team ships the code. Live site in days, not months.',
      cta1: 'Get my website',
      cta2: 'Talk to a human',
    },
    why: {
      title: 'Built for SMEs that need a real website — fast',
      sub: 'Three reasons businesses pick FIS over freelancers, agencies, or DIY builders.',
      items: [
        { t: 'Ships in days, not quarters', d: 'Our AI build pipeline drafts your site in hours. Senior engineers polish and ship in 5–10 days, end to end.', tag: 'Speed' },
        { t: 'Up to 80% cheaper', d: 'AI does the heavy lifting on layout, copy, and code. You pay for the human polish that actually matters — not for hours of boilerplate.', tag: 'Cost' },
        { t: 'Human quality, every pixel', d: 'A senior designer and engineer own every project. AI accelerates — it does not replace craft, accessibility, or accountability.', tag: 'Quality' },
      ],
    },
    process: {
      title: 'A transparent five-step process',
      sub: 'You see exactly where your project is — every step, every day.',
      steps: [
        { n: '01', t: 'Requirements', d: 'A 20-minute call. We capture goals, audience, content, brand. You can talk; we listen and write it down.' },
        { n: '02', t: 'Design & proposal', d: 'Within 48 hours, you get a clickable design and a fixed quote. Approve, revise, or walk away — no charge.' },
        { n: '03', t: 'Sign-off', d: 'Approve the design. Pay a 50% deposit. We start building immediately.' },
        { n: '04', t: 'Build & deploy', d: 'Senior engineers ship production code on your domain. You watch progress live in your dashboard.' },
        { n: '05', t: 'Handover', d: 'You get the live site, source code, docs, and a 30-day support window. Pay the balance when you accept handover.' },
      ],
    },
    services: {
      title: 'Everything you need after launch',
      sub: 'We do not disappear after handover.',
      items: [
        { t: 'Hosting & infrastructure', d: 'We set up fast, reliable hosting sized for your traffic. From $9 / month.', icon: 'cloud' },
        { t: 'Maintenance & support', d: 'Updates, backups, security patches, and a real human on Slack. From $79 / month.', icon: 'wrench' },
        { t: 'Growth iterations', d: 'Monthly design + copy iterations to improve conversion as you learn. From $299 / month.', icon: 'spark' },
      ],
    },
    pricing: {
      title: 'Fixed prices. No surprises.',
      sub: 'Pick a package or get a custom quote.',
      plans: [
        {
          name: 'Starter',
          price: { usd: '$499', vnd: '12.500.000₫' },
          tag: '5-page brochure site',
          for: 'Shops, restaurants, freelancers',
          features: ['Up to 5 pages', 'Mobile + desktop responsive', 'Custom design (not a template)', 'Contact form + analytics', 'Live in 5 days', '30 days support'],
          cta: 'Start with Starter',
        },
        {
          name: 'Business',
          price: { usd: '$1,490', vnd: '37.500.000₫' },
          tag: 'Most popular',
          for: 'SMEs ready to scale online',
          features: ['Up to 12 pages', 'Blog or product catalog', 'CMS — edit content yourself', 'SEO foundations + sitemap', 'Live in 10 days', '60 days support'],
          cta: 'Start with Business',
          featured: true,
        },
        {
          name: 'Custom',
          price: { usd: 'Quote', vnd: 'Báo giá' },
          tag: 'Tailored build',
          for: 'Booking, payments, dashboards, apps',
          features: ['Unlimited pages', 'Custom integrations & auth', 'Database + admin panel', 'Dedicated PM', 'Timeline by scope', '90 days support'],
          cta: 'Request a quote',
        },
      ],
    },
    trust: { title: 'Built on the same stack the best teams use' },
    testimonials: {
      title: 'Pilot customers, real numbers',
      sub: 'We launched 18 sites in our pilot. Here\'s what they say.',
      items: [
        { q: 'We described our café over coffee. Six days later we had a real website taking online orders. Felt like magic.', name: 'Mai Nguyen', role: 'Owner, Mai\'s Bakery', hue: 20 },
        { q: 'I\'d quoted $6k from an agency for a site I got from FIS for $1,490 — and FIS was faster, with cleaner code.', name: 'Tan Le', role: 'Co-founder, Loop Logistics', hue: 200 },
        { q: 'They actually answer Slack. Two months in, they fixed a bug at midnight before our launch event. Worth every dong.', name: 'Linh Pham', role: 'Marketing lead, Yume Studio', hue: 280 },
      ],
    },
    team: {
      title: 'Built by a founder who ships.',
      sub: 'No layers. No account managers. You work directly with the person who designed and coded this studio.',
      members: [
        {
          name: 'Enzo Hoang',
          role: 'Founder & Full-stack Engineer',
          bio: 'Full-stack engineer and product designer who builds web products end-to-end — from the first wireframe to production deploy. Started FIS to make agency-quality websites accessible to any business, fast.',
          stats: [
            { value: '3+', label: 'Years building' },
            { value: '20+', label: 'Sites shipped' },
            { value: '100%', label: 'In-house work' },
          ],
          skills: ['React', 'TypeScript', 'Node.js', 'UI Design', 'AI Integration'],
        },
      ],
    },
    finalCta: {
      title: 'Ready to launch?',
      sub: 'Tell us what you need. We send back a design and a fixed quote within 48 hours.',
      cta1: 'Start your project',
      note: 'No card. No commitment until you approve the design.',
    },
    footer: {
      tag: 'AI-built websites, human-quality results.',
      cols: [
        { h: 'Product', items: ['Pricing', 'How it works', 'Sample sites', 'Add-ons'] },
        { h: 'Company', items: ['About', 'Team', 'Careers', 'Contact'] },
        { h: 'Legal', items: ['Terms', 'Privacy', 'Security'] },
      ],
      copyright: '© 2026 FIS Studio · Built in Ho Chi Minh City',
    },
  },

  vi: {
    nav: {
      process: 'Quy trình',
      pricing: 'Bảng giá',
      team: 'Đội ngũ',
      signin: 'Đăng nhập',
      cta: 'Bắt đầu dự án',
    },
    badgeShort: 'Studio web ứng dụng AI',
    v2: {
      eyebrow: 'Studio web ứng dụng AI',
      h1a: 'Mọi doanh nghiệp',
      h1b: 'đều xứng đáng',
      h1c: 'có một website chất lượng.',
      sub: 'Mô tả nhu cầu. AI dựng thiết kế. Đội ngũ chúng tôi viết code. Website lên sóng trong vài ngày.',
      cta1: 'Tôi muốn có website',
      cta2: 'Nói chuyện với người thật',
    },
    why: {
      title: 'Dành cho SME cần website thật — và nhanh',
      sub: 'Ba lý do doanh nghiệp chọn FIS thay vì freelancer, agency, hay tự làm.',
      items: [
        { t: 'Giao trong vài ngày', d: 'Pipeline AI dựng bản đầu trong vài giờ. Kỹ sư senior hoàn thiện và bàn giao trong 5–10 ngày.', tag: 'Tốc độ' },
        { t: 'Rẻ hơn tới 80%', d: 'AI lo phần khung, layout và code lặp. Bạn chỉ trả cho phần thật sự cần con người — không trả cho việc cơ bản.', tag: 'Chi phí' },
        { t: 'Chất lượng từng pixel', d: 'Mỗi dự án có một designer và một kỹ sư senior chịu trách nhiệm. AI là công cụ, không thay thế tay nghề.', tag: 'Chất lượng' },
      ],
    },
    process: {
      title: 'Quy trình 5 bước minh bạch',
      sub: 'Bạn biết chính xác dự án đang ở đâu — mỗi ngày, mỗi bước.',
      steps: [
        { n: '01', t: 'Lấy yêu cầu', d: 'Cuộc gọi 20 phút. Chúng tôi ghi nhận mục tiêu, đối tượng, nội dung, thương hiệu.' },
        { n: '02', t: 'Thiết kế & đề xuất', d: 'Trong 48 giờ, bạn nhận thiết kế click được và báo giá cố định. Duyệt, sửa, hoặc dừng — không phí.' },
        { n: '03', t: 'Xác nhận', d: 'Duyệt thiết kế. Đặt cọc 50%. Chúng tôi bắt đầu code ngay.' },
        { n: '04', t: 'Phát triển & triển khai', d: 'Kỹ sư senior viết code production trên domain của bạn. Bạn theo dõi tiến độ trực tiếp.' },
        { n: '05', t: 'Bàn giao', d: 'Bạn nhận website, source code, tài liệu, và 30 ngày hỗ trợ. Thanh toán phần còn lại sau khi nghiệm thu.' },
      ],
    },
    services: {
      title: 'Mọi thứ bạn cần sau khi lên sóng',
      sub: 'Chúng tôi không biến mất sau bàn giao.',
      items: [
        { t: 'Hosting & hạ tầng', d: 'Hosting nhanh, ổn định, vừa với lưu lượng. Từ 220k₫ / tháng.', icon: 'cloud' },
        { t: 'Bảo trì & hỗ trợ', d: 'Cập nhật, sao lưu, vá bảo mật, và người thật trên Slack. Từ 1.9tr₫ / tháng.', icon: 'wrench' },
        { t: 'Tối ưu chuyển đổi', d: 'Tinh chỉnh thiết kế và nội dung hàng tháng để tăng chuyển đổi. Từ 7.4tr₫ / tháng.', icon: 'spark' },
      ],
    },
    pricing: {
      title: 'Giá cố định. Không phát sinh.',
      sub: 'Chọn gói hoặc yêu cầu báo giá riêng.',
      plans: [
        {
          name: 'Khởi đầu',
          price: { usd: '$499', vnd: '12.500.000₫' },
          tag: 'Website 5 trang',
          for: 'Cửa hàng, quán ăn, cá nhân',
          features: ['Tối đa 5 trang', 'Responsive di động + máy tính', 'Thiết kế riêng (không template)', 'Form liên hệ + analytics', 'Lên sóng trong 5 ngày', 'Hỗ trợ 30 ngày'],
          cta: 'Chọn Khởi đầu',
        },
        {
          name: 'Doanh nghiệp',
          price: { usd: '$1,490', vnd: '37.500.000₫' },
          tag: 'Phổ biến nhất',
          for: 'SME muốn mở rộng online',
          features: ['Tối đa 12 trang', 'Blog hoặc catalog sản phẩm', 'CMS — tự sửa nội dung', 'Nền tảng SEO + sitemap', 'Lên sóng trong 10 ngày', 'Hỗ trợ 60 ngày'],
          cta: 'Chọn Doanh nghiệp',
          featured: true,
        },
        {
          name: 'Tuỳ chỉnh',
          price: { usd: 'Báo giá', vnd: 'Báo giá' },
          tag: 'Theo yêu cầu',
          for: 'Đặt hàng, thanh toán, dashboard, app',
          features: ['Không giới hạn trang', 'Tích hợp & xác thực riêng', 'Database + trang quản trị', 'PM riêng', 'Timeline theo phạm vi', 'Hỗ trợ 90 ngày'],
          cta: 'Yêu cầu báo giá',
        },
      ],
    },
    trust: { title: 'Xây trên nền tảng tốt nhất thế giới đang dùng' },
    testimonials: {
      title: 'Khách hàng pilot, con số thật',
      sub: 'Chúng tôi đã lên sóng 18 website trong giai đoạn pilot. Đây là những gì họ nói.',
      items: [
        { q: 'Mình mô tả quán cà phê trong bữa cà phê. Sáu ngày sau có website thật nhận đơn online. Như phép thuật.', name: 'Mai Nguyễn', role: 'Chủ tiệm bánh Mai', hue: 20 },
        { q: 'Agency báo giá 6.000$ cho website mà FIS làm được với 1.490$ — nhanh hơn, code sạch hơn.', name: 'Tân Lê', role: 'Co-founder, Loop Logistics', hue: 200 },
        { q: 'Họ trả lời Slack thật. Sau hai tháng, họ vá bug lúc nửa đêm trước sự kiện. Đáng từng đồng.', name: 'Linh Phạm', role: 'Marketing lead, Yume Studio', hue: 280 },
      ],
    },
    team: {
      title: 'Được xây dựng bởi người trực tiếp làm.',
      sub: 'Không qua trung gian. Bạn làm việc trực tiếp với người đã thiết kế và lập trình nên studio này.',
      members: [
        {
          name: 'Enzo Hoang',
          role: 'Founder & Full-stack Engineer',
          bio: 'Kỹ sư full-stack kiêm product designer, xây dựng sản phẩm web từ A đến Z — từ wireframe đầu tiên đến lúc deploy production. Lập FIS để đưa chất lượng agency đến tay mọi doanh nghiệp, nhanh hơn bao giờ hết.',
          stats: [
            { value: '3+', label: 'Năm kinh nghiệm' },
            { value: '20+', label: 'Website đã ra mắt' },
            { value: '100%', label: 'Làm trực tiếp' },
          ],
          skills: ['React', 'TypeScript', 'Node.js', 'UI Design', 'AI Integration'],
        },
      ],
    },
    finalCta: {
      title: 'Sẵn sàng lên sóng?',
      sub: 'Mô tả nhu cầu của bạn. Chúng tôi gửi lại thiết kế và báo giá cố định trong 48 giờ.',
      cta1: 'Bắt đầu dự án',
      note: 'Không cần thẻ. Không cam kết cho đến khi bạn duyệt thiết kế.',
    },
    footer: {
      tag: 'Website xây bằng AI, chất lượng do con người.',
      cols: [
        { h: 'Sản phẩm', items: ['Bảng giá', 'Quy trình', 'Mẫu site', 'Dịch vụ thêm'] },
        { h: 'Công ty', items: ['Giới thiệu', 'Đội ngũ', 'Tuyển dụng', 'Liên hệ'] },
        { h: 'Pháp lý', items: ['Điều khoản', 'Quyền riêng tư', 'Bảo mật'] },
      ],
      copyright: '© 2026 FIS Studio · Sài Gòn',
    },
  },
} as const
