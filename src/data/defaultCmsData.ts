import type { ClientPortalProject, CmsContent } from '../types/agency.ts';

export const DEFAULT_CMS_CONTENT: CmsContent = {
  settings: {
    agencyName: 'Boomtech22 Agency',
    tagline: 'Web Development, SEO & Google Ads for Businesses Ready to Grow.',
    email: 'onifadeolayinka8@gmail.com',
    whatsappNumber: '2348104365770',
    whatsappDisplay: '+234 810 436 5770',
    secondaryPhone: '+17604135316',
    secondaryPhoneDisplay: '+1 (760) 413-5316',
    gbpReviewUrl: 'https://g.page/r/CdJcOL_FzSsSEBM/review',
    startingPriceNote: 'Projects typically start from $500',
    showExactStartingPrice: true,
    bookingCalendarUrl: '',
    ga4MeasurementId: '',
    gscVerificationToken: '',
    googleAdsConversionId: '',
    metaPixelId: '',
    liveChatOnline: true,
    liveChatAgentName: 'Olayinka — Boomtech22 Strategy Desk',
    liveChatWelcome:
      'Welcome to Boomtech22 Agency. Ask us about website builds, SEO, or Google Ads—or share your website URL for quick feedback.',
  },
  projects: [
    {
      id: 'proj-zaridapay',
      businessName: 'ZaridaPay',
      domain: 'Zaridapay.co.uk',
      url: 'https://zaridapay.co.uk',
      industry: 'Financial Technology',
      servicesProvided: ['Website Design', 'Conversion Copywriting', 'Technical SEO'],
      categories: ['Web Design', 'Landing Pages', 'SEO'],
      description:
        'A clear, trust-led web presence structured to explain cross-border payment workflows and guide prospective business users to register or speak with the team.',
      screenshotUrl: '/src/assets/images/work_zaridapay_ui_1795425045255.jpg',
      verifiedMetric: '',
      featured: true,
    },
    {
      id: 'proj-nemsia',
      businessName: 'Nemsia Studios',
      domain: 'Nemsiastudios.com',
      url: 'https://nemsiastudios.com',
      industry: 'Film & Creative Production',
      servicesProvided: ['Website Design', 'WordPress Development', 'SEO Structure'],
      categories: ['Web Design', 'WordPress', 'SEO'],
      description:
        'An editorial studio showcase built to present film releases, production capabilities, and partner enquiries with fast page loads and clean media hierarchy.',
      screenshotUrl: '/src/assets/images/work_nemsia_studios_1795425046090.jpg',
      verifiedMetric: '',
      featured: true,
    },
    {
      id: 'proj-wheatley',
      businessName: 'Wheatley Capital',
      domain: 'Wheatleycapital.co.uk',
      url: 'https://wheatleycapital.co.uk',
      industry: 'Financial & Capital Advisory',
      servicesProvided: ['Corporate Web Design', 'On-Page SEO', 'Lead Capture'],
      categories: ['Web Design', 'SEO', 'Landing Pages'],
      description:
        'A disciplined corporate website crafted to communicate credibility to UK investors and business partners with straightforward consultation pathways.',
      screenshotUrl: '/src/assets/images/work_wheatley_capital_1795425045239.jpg',
      verifiedMetric: '',
      featured: true,
    },
    {
      id: 'proj-ilemokira',
      businessName: 'Ilemokira',
      domain: 'Ilemokira.Bukihq.com',
      url: 'https://ilemokira.bukihq.com',
      industry: 'Hospitality & Digital Booking',
      servicesProvided: ['Landing Page Design', 'Booking UX', 'Mobile Optimization'],
      categories: ['Web Design', 'Landing Pages', 'Google Ads'],
      description:
        'A mobile-first showcase and booking experience built to turn search and social visitors into direct reservation requests.',
      screenshotUrl: '/src/assets/images/work_ilemokira_platform_1795425045712.jpg',
      verifiedMetric: '',
      featured: true,
    },
    {
      id: 'proj-burke',
      businessName: 'Burke Striping',
      domain: 'Burkestriping.com',
      url: 'https://burkestriping.com',
      industry: 'Commercial Paving & Line Striping',
      servicesProvided: ['Website Redesign', 'WordPress', 'Local SEO', 'Google Ads Landing Pages'],
      categories: ['Web Design', 'WordPress', 'SEO', 'Google Ads'],
      description:
        'A contractor lead-generation website structured around local service areas, clear estimate requests, and fast mobile quote submissions.',
      screenshotUrl: '/src/assets/images/work_contractor_services_1795425046726.jpg',
      verifiedMetric: '',
      featured: true,
    },
    {
      id: 'proj-mcasphalts',
      businessName: 'MC Asphalts',
      domain: 'Mcsaphalts.com',
      url: 'https://mcsaphalts.com',
      industry: 'Asphalt & Paving Services',
      servicesProvided: ['Website Development', 'Local SEO', 'Quote Funnel Optimization'],
      categories: ['Web Design', 'WordPress', 'Landing Pages', 'SEO'],
      description:
        'A service-business website built to establish trust with commercial and residential property owners and capture phone and quote enquiries.',
      screenshotUrl: '/src/assets/images/work_contractor_services_1795425046726.jpg',
      verifiedMetric: '',
      featured: true,
    },
  ],
  services: [
    {
      id: 'srv-web-dev',
      slug: 'website-design-development',
      title: 'Website Design & Development',
      shortDescription:
        'Modern, responsive websites designed around your customers, your brand and your business goals.',
      included: [
        'Custom website design',
        'WordPress development',
        'Responsive design',
        'Conversion-focused layouts',
        'Speed optimization',
        'Contact/booking forms',
      ],
      ctaLabel: 'Explore Web Development',
      problem:
        'Outdated, slow, or confusing websites make credible businesses look untrustworthy and cause potential customers to leave without calling or requesting a quote.',
      solution:
        'We design and build fast, mobile-first websites with clear messaging, intuitive navigation, and obvious conversion paths tailored to how your buyers make decisions.',
      whoItIsFor:
        'Service businesses, contractors, startups, and established companies launching a new site or replacing an underperforming website.',
      featuredOnHome: true,
    },
    {
      id: 'srv-landing-pages',
      slug: 'landing-page-design',
      title: 'Landing Page Design',
      shortDescription:
        'Focused landing pages built to turn advertising and organic traffic into enquiries, calls and bookings.',
      included: [
        'Dedicated campaign layout',
        'Persuasive headline & offer framing',
        'Short, friction-free lead form',
        'Trust & proof positioning',
        'Mobile speed optimization',
        'Conversion tracking readiness',
      ],
      ctaLabel: 'Discuss Landing Pages',
      problem:
        'Sending paid traffic or high-intent visitors to a cluttered homepage dilutes attention and lowers the percentage of visitors who enquire.',
      solution:
        'We craft single-goal landing pages aligned directly with what the visitor searched for, removing distractions and guiding them straight to a call or quote form.',
      whoItIsFor:
        'Businesses running Google Ads, promoting specific high-margin services, or launching targeted regional campaigns.',
      featuredOnHome: true,
    },
    {
      id: 'srv-seo',
      slug: 'seo',
      title: 'SEO',
      shortDescription:
        'Improve your visibility in search engines and build a sustainable source of organic traffic.',
      included: [
        'On-page SEO',
        'Technical SEO',
        'Keyword research',
        'Local SEO',
        'Content strategy',
        'Google Business Profile optimization',
      ],
      ctaLabel: 'Improve Your SEO',
      problem:
        'If your website does not rank for the services your customers actively search on Google, competitors capture those enquiries before buyers ever know you exist.',
      solution:
        'We fix technical bottlenecks, structure service pages around real commercial search intent, and strengthen authority signals so your business shows up consistently.',
      whoItIsFor:
        'Businesses seeking steady, compounding organic enquiries without relying solely on paid advertising.',
      featuredOnHome: true,
    },
    {
      id: 'srv-google-ads',
      slug: 'google-ads',
      title: 'Google Ads',
      shortDescription:
        'Reach people actively searching for your products and services with targeted Google Ads campaigns.',
      included: [
        'Search campaigns',
        'Keyword targeting',
        'Ad copy',
        'Conversion tracking',
        'Landing page optimization',
        'Campaign optimization',
      ],
      ctaLabel: 'Launch Google Ads',
      problem:
        'Poorly structured ad accounts waste budget on irrelevant searches, send clicks to weak pages, and fail to measure which keywords actually produce phone calls or leads.',
      solution:
        'We build tightly focused Search campaigns backed by negative keyword filtering, clear ad copy, dedicated landing pages, and verified conversion tracking.',
      whoItIsFor:
        'Service companies, contractors, and growth-focused businesses that want immediate visibility for high-intent searches.',
      featuredOnHome: true,
    },
    {
      id: 'srv-local-seo',
      slug: 'local-seo',
      title: 'Local SEO',
      shortDescription:
        'Help customers in your service area discover your business when they search for what you offer.',
      included: [
        'Service-area page architecture',
        'Local keyword mapping',
        'Citation & NAP consistency',
        'LocalBusiness schema markup',
        'Map pack visibility alignment',
      ],
      ctaLabel: 'Grow Local Visibility',
      problem:
        'Local buyers search with city names and "near me" modifiers, yet many service businesses only appear for their brand name.',
      solution:
        'We structure your website and local business signals so customers in your target cities and neighborhoods find you first.',
      whoItIsFor:
        'Roofers, landscapers, cleaners, plumbers, paving contractors, clinics, restaurants, and local service providers.',
      featuredOnHome: true,
    },
    {
      id: 'srv-gbp',
      slug: 'google-business-profile-optimization',
      title: 'Google Business Profile Optimization',
      shortDescription:
        'Optimize your Google Business Profile to improve local visibility, trust and customer actions.',
      included: [
        'Primary & secondary category audit',
        'Service & product catalog setup',
        'Profile description & Q&A optimization',
        'Review generation guidance',
        'Call & website click tracking',
      ],
      ctaLabel: 'Optimize Your Profile',
      problem:
        'An incomplete or poorly categorized Google Business Profile pushes your listing down the Map Pack and costs you direct phone calls.',
      solution:
        'We align your profile categories, service listings, descriptions, and media so local searchers choose your business with confidence.',
      whoItIsFor:
        'Local businesses that rely on Google Maps calls, direction requests, and website visits.',
      featuredOnHome: true,
    },
    {
      id: 'srv-copywriting',
      slug: 'copywriting',
      title: 'Copywriting',
      shortDescription:
        'Clear, persuasive website and advertising copy that communicates your value and encourages customers to take action.',
      included: [
        'Homepage & service page messaging',
        'Value proposition refinement',
        'Search-aligned headings',
        'Google Ads headline & description sets',
        'Clear call-to-action microcopy',
      ],
      ctaLabel: 'Sharpen Your Messaging',
      problem:
        'Vague, generic wording forces visitors to guess what you do, who you serve, and why they should choose you over a competitor.',
      solution:
        'We write plain-spoken, customer-focused copy that answers buyer objections and prompts visitors to book or request a quote.',
      whoItIsFor:
        'Founders and business owners who know their craft deeply and want their website to explain it clearly.',
      featuredOnHome: true,
    },
    {
      id: 'srv-maintenance',
      slug: 'website-maintenance-optimization',
      title: 'Website Maintenance & Optimization',
      shortDescription:
        'Keep your website secure, updated, fast and ready to convert.',
      included: [
        'Core, theme & plugin updates',
        'Uptime & form delivery checks',
        'Speed & Core Web Vitals tuning',
        'Regular encrypted backups',
        'Ongoing content & layout refinements',
      ],
      ctaLabel: 'Protect Your Website',
      problem:
        'Neglected websites slowly break, develop security risks, lose speed, or quietly stop delivering lead notifications.',
      solution:
        'We handle routine updates, security monitoring, backups, and iterative conversion tweaks so your site stays dependable.',
      whoItIsFor:
        'Businesses that want a reliable technical partner after launch without hiring an internal web team.',
      featuredOnHome: true,
    },
    {
      id: 'srv-wordpress',
      slug: 'wordpress-development',
      title: 'WordPress Development',
      shortDescription:
        'Custom, lightweight WordPress builds engineered for clean editing, search performance, and long-term reliability.',
      included: [
        'Custom theme & block architecture',
        'Clean CMS editing for your team',
        'Lightweight plugin stack',
        'Technical SEO & schema readiness',
        'Speed & security hardening',
      ],
      ctaLabel: 'Discuss WordPress',
      problem:
        'Bloated page-builder WordPress sites become sluggish, fragile during updates, and difficult for teams to manage cleanly.',
      solution:
        'We build structured, fast-loading WordPress websites that give your team straightforward editing control without sacrificing speed or SEO.',
      whoItIsFor:
        'Growing businesses and marketing teams that prefer WordPress flexibility paired with agency-grade performance.',
      featuredOnHome: false,
    },
  ],
  testimonials: [
    {
      id: 'test-martin',
      clientName: 'Martin Carroll',
      company: 'Wheatley Capital',
      projectType: 'Web Design & SEO',
      quote: '',
      isPlaceholder: true,
    },
    {
      id: 'test-austin',
      clientName: 'Austin Burke',
      company: 'Burke Striping',
      projectType: 'WordPress, Local SEO & Google Ads',
      quote: '',
      isPlaceholder: true,
    },
    {
      id: 'test-javier',
      clientName: 'Javier Gutierrez',
      company: 'MC Asphalts',
      projectType: 'Website Development & Lead Generation',
      quote: '',
      isPlaceholder: true,
    },
  ],
  blogPosts: [
    {
      id: 'blog-website-cost',
      slug: 'how-much-does-a-business-website-cost',
      title: 'How Much Does a Business Website Cost?',
      category: 'Web Design',
      excerpt:
        'A practical breakdown of what drives website pricing, what cheap templates leave out, and how to budget based on business goals.',
      featuredImage: '/src/assets/images/blog_digital_growth_1795425045852.jpg',
      publishedDate: '2026-10-14',
      readTime: '5 min read',
      content: [
        'One of the first questions any business owner asks is simple: what should a professional business website cost? The honest answer depends less on the number of pages and more on what you need the website to accomplish.',
        'A basic brochure site built from an off-the-shelf template costs less upfront, yet often lacks clear messaging, mobile speed optimization, proper SEO structure, and reliable lead capture. When a site fails to convert visitors into calls or quotes, a lower initial price can become expensive in missed enquiries.',
        'At Boomtech22 Agency, projects typically start from $500 for focused starter websites and scale based on custom design scope, landing pages, copywriting, technical SEO setup, and Google Ads integration. Before quoting, we map out what pages and conversion paths will actually drive enquiries for your business.',
      ],
    },
    {
      id: 'blog-not-generating-leads',
      slug: 'why-your-website-isnt-generating-leads',
      title: "Why Your Website Isn't Generating Leads",
      category: 'Business Growth',
      excerpt:
        'If people visit your site and leave without calling or requesting a quote, one of four structural friction points is usually to blame.',
      featuredImage: '/src/assets/images/work_zaridapay_ui_1795425045255.jpg',
      publishedDate: '2026-10-21',
      readTime: '4 min read',
      content: [
        'Many business owners assume that if their website looks decent on a laptop, it is ready to bring in customers. In practice, visual polish alone rarely turns visitors into enquiries.',
        'First, the headline above the fold often talks about the company instead of what problem the customer gets solved. Visitors decide within seconds whether they are in the right place.',
        'Second, contact pathways are frequently buried, broken on mobile, or require too many fields. Making phone numbers tap-friendly, placing a clear consultation CTA in view, and offering a concise quote form removes unnecessary friction.',
      ],
    },
    {
      id: 'blog-seo-vs-google-ads',
      slug: 'seo-vs-google-ads-which-should-your-business-use',
      title: 'SEO vs Google Ads: Which Should Your Business Use?',
      category: 'Digital Marketing',
      excerpt:
        'Understand when immediate search ads make sense, when organic SEO builds stronger long-term margins, and how they work best together.',
      featuredImage: '/src/assets/images/agency_studio_environment_1795425046179.jpg',
      publishedDate: '2026-10-28',
      readTime: '6 min read',
      content: [
        'Choosing between SEO and Google Ads is rarely an either-or decision. Both target buyers who are actively searching for a solution, but they operate on different timelines.',
        'Google Ads places your offer in front of high-intent searchers immediately—ideal when launching a new service, entering a new city, or filling pipeline capacity right away. However, clicks stop the moment ad spend pauses.',
        'SEO takes longer to compound because search engines evaluate site structure, page speed, local authority, and content depth over time. Combining Google Ads for immediate momentum with SEO for sustainable organic visibility gives your business a resilient growth engine.',
      ],
    },
    {
      id: 'blog-local-customers-google',
      slug: 'how-local-businesses-can-get-more-customers-from-google',
      title: 'How Local Businesses Can Get More Customers From Google',
      category: 'Local SEO',
      excerpt:
        'Practical steps for service businesses to appear in local search results and turn map views into real phone calls.',
      featuredImage: '/src/assets/images/work_contractor_services_1795425046726.jpg',
      publishedDate: '2026-11-04',
      readTime: '5 min read',
      content: [
        'When a homeowner or property manager needs a contractor, cleaner, plumber, or paving company, they almost always start on Google. Appearing in both the Google Map Pack and organic listings creates immediate credibility.',
        'Start by completing every section of your Google Business Profile: accurate primary and secondary categories, real project photos, consistent business details, and specific service descriptions.',
        'Next, connect that profile to dedicated local service pages on your website that clearly name the areas you serve and invite visitors to request an estimate or call directly.',
      ],
    },
    {
      id: 'blog-redesign-signs',
      slug: '5-signs-your-business-website-needs-a-redesign',
      title: '5 Signs Your Business Website Needs a Redesign',
      category: 'Web Design',
      excerpt:
        'From slow mobile load times to outdated messaging, learn when a strategic rebuild outperforms minor patching.',
      featuredImage: '/src/assets/images/work_nemsia_studios_1795425046090.jpg',
      publishedDate: '2026-11-09',
      readTime: '4 min read',
      content: [
        'A website does not need to be redesigned just because trends change—it needs a redesign when it stops supporting your business growth.',
        'Key warning signs include awkward mobile formatting, slow loading speeds on cellular connections, outdated services or branding, unclear calls to action, and poor search visibility despite having real-world reputation.',
        'A strategic redesign restructures your pages around customer questions, technical SEO fundamentals, and clear conversion points.',
      ],
    },
    {
      id: 'blog-google-ads-local-services',
      slug: 'how-google-ads-can-help-local-service-businesses',
      title: 'How Google Ads Can Help Local Service Businesses',
      category: 'Google Ads',
      excerpt:
        'How contractors and local service teams can capture high-intent searches without wasting budget on broad, irrelevant clicks.',
      featuredImage: '/src/assets/images/work_wheatley_capital_1795425045239.jpg',
      publishedDate: '2026-11-14',
      readTime: '5 min read',
      content: [
        'Local service businesses have a major advantage on Google Ads: their buyers usually have an urgent, specific need and clear geographic intent.',
        'By restricting targeting to your actual service radius, focusing on exact commercial keywords, maintaining a disciplined negative keyword list, and routing clicks to dedicated service landing pages, Google Ads becomes measurable and accountable.',
        'Every campaign should track real form submissions and phone calls rather than stopping at click counts.',
      ],
    },
    {
      id: 'blog-why-website-still-important',
      slug: 'why-having-a-website-is-still-important-for-local-businesses',
      title: 'Why Having a Website Is Still Important for Local Businesses',
      category: 'SEO',
      excerpt:
        'Social profiles alone cannot replace an owned website when buyers verify trust, compare providers, and search Google.',
      featuredImage: '/src/assets/images/work_ilemokira_platform_1795425045712.jpg',
      publishedDate: '2026-11-19',
      readTime: '4 min read',
      content: [
        'Some local businesses rely exclusively on social media pages or directory listings. While those channels help with discovery, you do not control their algorithms, layout, or visibility rules.',
        'A dedicated business website gives prospects one trusted hub to verify your services, view past projects, read answers to common questions, and submit a quote request on their own schedule.',
        'More importantly, your website is the foundation for both Google SEO and high-converting Google Ads landing pages.',
      ],
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'How long does it take to build a website?',
      answer:
        'Project timelines depend on the size and complexity of the website. Most standard business websites can be completed within a few weeks once content and requirements are finalized.',
    },
    {
      id: 'faq-2',
      question: 'Do you build WordPress websites?',
      answer:
        'Yes. We build and customize professional WordPress websites that are responsive, SEO-friendly and designed around your business goals.',
    },
    {
      id: 'faq-3',
      question: 'Do you offer SEO after building the website?',
      answer:
        'Yes. SEO can be provided as an ongoing service or as part of a broader digital growth strategy.',
    },
    {
      id: 'faq-4',
      question: 'Do you manage Google Ads?',
      answer:
        'Yes. We can help with campaign setup, keyword research, ad copy, conversion tracking, landing pages and ongoing optimization.',
    },
    {
      id: 'faq-5',
      question: 'Can you redesign my existing website?',
      answer:
        'Absolutely. We can review your current website and identify opportunities to improve its design, usability, speed, SEO and conversion performance.',
    },
    {
      id: 'faq-6',
      question: 'Do you work with businesses outside Nigeria?',
      answer: 'Yes. Boomtech22 Agency works with businesses internationally.',
    },
    {
      id: 'faq-7',
      question: "Can you help if I don't know exactly what I need?",
      answer:
        "Yes. Book a consultation and we'll discuss your business, goals and current online presence and identify the most useful starting point.",
    },
    {
      id: 'faq-8',
      question: 'How do I get started?',
      answer:
        "Book a free consultation or request a quote. We'll learn about your business and determine the best next step.",
    },
  ],
  pricingPlans: [
    {
      id: 'plan-starter',
      name: 'Starter Website',
      subtitle: 'For businesses that need a professional online presence.',
      customPriceLabel: '',
      features: [
        'Professional website',
        'Responsive design',
        'Contact form',
        'Basic SEO setup',
        'Mobile optimization',
        'Basic speed optimization',
      ],
      ctaLabel: 'Get Started',
      popular: false,
    },
    {
      id: 'plan-growth',
      name: 'Growth Website',
      subtitle: 'For businesses that want a stronger lead-generation website.',
      customPriceLabel: '',
      features: [
        'Everything in Starter',
        'Conversion-focused design',
        'SEO structure',
        'Landing pages',
        'Advanced contact/booking forms',
        'Google Analytics/Search Console setup',
        'Conversion tracking',
      ],
      ctaLabel: 'Book a Consultation',
      popular: true,
    },
    {
      id: 'plan-marketing',
      name: 'Growth + Marketing',
      subtitle: 'For businesses ready to combine website, SEO and paid advertising.',
      customPriceLabel: '',
      features: [
        'Website development',
        'SEO strategy',
        'Local SEO',
        'Google Business Profile optimization',
        'Google Ads setup',
        'Conversion tracking',
        'Landing page optimization',
        'Ongoing optimization',
      ],
      ctaLabel: "Let's Discuss Your Goals",
      popular: false,
    },
  ],
};

export const DEFAULT_PORTAL_PROJECTS: ClientPortalProject[] = [
  {
    id: 'portal-wheatley',
    clientEmail: 'martin@wheatleycapital.co.uk',
    clientName: 'Martin Carroll',
    companyName: 'Wheatley Capital',
    projectTitle: 'Corporate Website & Search Architecture',
    domain: 'Wheatleycapital.co.uk',
    currentPhase: 'Technical SEO & Analytics Verification',
    progressPercent: 80,
    statusUpdateSummary:
      'Core pages are live on staging. We are finalizing Search Console sitemap indexing and conversion event verification before sign-off.',
    targetLaunchDate: '2026-12-05',
    projectManagerName: 'Olayinka Onifade',
    projectManagerRole: 'Lead Web & Growth Strategist',
    projectManagerEmail: 'onifadeolayinka8@gmail.com',
    milestones: [
      {
        id: 'ms-1',
        title: 'Discovery & Architecture Blueprint',
        description: 'Competitor review, navigation hierarchy, and investor inquiry flow.',
        dueDate: '2026-10-28',
        status: 'Completed',
      },
      {
        id: 'ms-2',
        title: 'UI Design & Messaging Sign-off',
        description: 'Desktop and mobile high-contrast layouts with conversion copy.',
        dueDate: '2026-11-08',
        status: 'Completed',
      },
      {
        id: 'ms-3',
        title: 'Responsive Build & On-Page SEO',
        description: 'Production build, schema markup, and page speed optimization.',
        dueDate: '2026-11-22',
        status: 'Completed',
      },
      {
        id: 'ms-4',
        title: 'Tracking QA & Production Launch',
        description: 'GA4 verification, form routing tests, and DNS cutover.',
        dueDate: '2026-12-05',
        status: 'In Progress',
      },
    ],
    files: [
      {
        id: 'file-1',
        name: 'Wheatley-Sitemap-and-Wireframes.pdf',
        category: 'Deliverable',
        sizeLabel: '2.4 MB',
        uploadedBy: 'Olayinka Onifade',
        uploadedAt: '2026-11-06',
        downloadUrl: '/src/assets/images/work_wheatley_capital_1795425045239.jpg',
        notes: 'Approved homepage and advisory services page wireframe deck.',
      },
      {
        id: 'file-2',
        name: 'On-Page-SEO-Checklist-v2.txt',
        category: 'Report',
        sizeLabel: '18 KB',
        uploadedBy: 'Olayinka Onifade',
        uploadedAt: '2026-11-20',
        notes: 'Metadata, canonical URLs, and schema implementation checklist.',
      },
    ],
    messages: [
      {
        id: 'msg-1',
        senderRole: 'manager',
        senderName: 'Olayinka Onifade',
        text: 'Hi Martin, staging build v2 is ready for review. Please check the Consultation booking flow and let us know if any copy tweaks are needed.',
        sentAt: '2026-11-21T10:15:00.000Z',
      },
      {
        id: 'msg-2',
        senderRole: 'client',
        senderName: 'Martin Carroll',
        text: 'Looks sharp on desktop and mobile. We will upload our updated compliance footer note here today.',
        sentAt: '2026-11-21T14:40:00.000Z',
      },
    ],
    invoices: [
      {
        id: 'inv-1',
        invoiceNumber: 'B22-2026-104',
        title: 'Phase 1 — Discovery & Website Design Deposit (50%)',
        issueDate: '2026-10-20',
        dueDate: '2026-10-27',
        amount: 950,
        currency: 'USD',
        status: 'Paid',
        lineItems: [
          { description: 'Website UX Architecture & Wireframing', amount: 450 },
          { description: 'Corporate Visual Design & Copy Structuring', amount: 500 },
        ],
      },
      {
        id: 'inv-2',
        invoiceNumber: 'B22-2026-118',
        title: 'Phase 2 — Development, Technical SEO & Launch Balance (50%)',
        issueDate: '2026-11-20',
        dueDate: '2026-12-04',
        amount: 950,
        currency: 'USD',
        status: 'Pending',
        lineItems: [
          { description: 'Responsive Frontend & Form Integration', amount: 600 },
          { description: 'Technical SEO, Schema & Analytics Setup', amount: 350 },
        ],
      },
    ],
  },
  {
    id: 'portal-burke',
    clientEmail: 'austin@burkestriping.com',
    clientName: 'Austin Burke',
    companyName: 'Burke Striping',
    projectTitle: 'WordPress Redesign, Local SEO & Google Ads',
    domain: 'Burkestriping.com',
    currentPhase: 'Google Ads Landing Page & Call Tracking',
    progressPercent: 65,
    statusUpdateSummary:
      'WordPress service pages are built. Currently configuring regional Google Ads keyword groups and dedicated estimate landing page.',
    targetLaunchDate: '2026-12-12',
    projectManagerName: 'Olayinka Onifade',
    projectManagerRole: 'Lead Web & Growth Strategist',
    projectManagerEmail: 'onifadeolayinka8@gmail.com',
    milestones: [
      {
        id: 'ms-b1',
        title: 'Local Keyword & Competitor Audit',
        description: 'Service area mapping for commercial line striping and pavement marking.',
        dueDate: '2026-11-04',
        status: 'Completed',
      },
      {
        id: 'ms-b2',
        title: 'WordPress Service Pages & Estimate Form',
        description: 'Fast mobile-ready estimate capture and project gallery.',
        dueDate: '2026-11-18',
        status: 'Completed',
      },
      {
        id: 'ms-b3',
        title: 'Google Ads Search Campaign & Conversion Tracking',
        description: 'Targeted search ad groups, negative keywords, and call/form tracking.',
        dueDate: '2026-12-03',
        status: 'In Progress',
      },
      {
        id: 'ms-b4',
        title: 'Google Business Profile Sync & Launch',
        description: 'Service catalog updates and full campaign launch.',
        dueDate: '2026-12-12',
        status: 'Upcoming',
      },
    ],
    files: [
      {
        id: 'file-b1',
        name: 'Burke-Striping-Ads-Structure.pdf',
        category: 'Deliverable',
        sizeLabel: '1.1 MB',
        uploadedBy: 'Olayinka Onifade',
        uploadedAt: '2026-11-19',
        downloadUrl: '/src/assets/images/work_contractor_services_1795425046726.jpg',
        notes: 'Search campaign ad groups and negative keyword exclusions.',
      },
    ],
    messages: [
      {
        id: 'msg-b1',
        senderRole: 'manager',
        senderName: 'Olayinka Onifade',
        text: 'Austin, we finished the WordPress estimate form layout. Can you confirm your preferred service radius zip codes for the Google Ads launch?',
        sentAt: '2026-11-22T09:30:00.000Z',
      },
    ],
    invoices: [
      {
        id: 'inv-b1',
        invoiceNumber: 'B22-2026-111',
        title: 'WordPress Rebuild & Local SEO Package',
        issueDate: '2026-11-05',
        dueDate: '2026-11-15',
        amount: 1200,
        currency: 'USD',
        status: 'Paid',
        lineItems: [
          { description: 'WordPress Custom Service Architecture', amount: 800 },
          { description: 'Local SEO & Google Business Profile Setup', amount: 400 },
        ],
      },
    ],
  },
];
