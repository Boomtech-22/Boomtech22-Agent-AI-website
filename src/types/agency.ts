export type ProjectCategory =
  | 'Web Design'
  | 'WordPress'
  | 'Landing Pages'
  | 'SEO'
  | 'Google Ads';

export interface ProjectItem {
  id: string;
  businessName: string;
  domain: string;
  url: string;
  industry: string;
  servicesProvided: string[];
  categories: ProjectCategory[];
  description: string;
  screenshotUrl: string;
  verifiedMetric?: string;
  featured: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  included: string[];
  ctaLabel: string;
  problem: string;
  solution: string;
  whoItIsFor: string;
  featuredOnHome: boolean;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  company: string;
  projectType: string;
  quote: string;
  isPlaceholder: boolean;
}

export type BlogCategory =
  | 'Web Design'
  | 'SEO'
  | 'Google Ads'
  | 'Local SEO'
  | 'Digital Marketing'
  | 'Business Growth';

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  category: BlogCategory;
  excerpt: string;
  content: string[];
  featuredImage: string;
  publishedDate: string;
  readTime: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  subtitle: string;
  customPriceLabel?: string;
  features: string[];
  ctaLabel: string;
  popular: boolean;
}

export interface AgencySettings {
  agencyName: string;
  tagline: string;
  email: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  secondaryPhone: string;
  secondaryPhoneDisplay: string;
  gbpReviewUrl: string;
  startingPriceNote: string;
  showExactStartingPrice: boolean;
  bookingCalendarUrl: string;
  ga4MeasurementId: string;
  gscVerificationToken: string;
  googleAdsConversionId: string;
  metaPixelId: string;
  liveChatOnline: boolean;
  liveChatAgentName: string;
  liveChatWelcome: string;
}

export interface CmsContent {
  projects: ProjectItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  blogPosts: BlogPostItem[];
  faqs: FaqItem[];
  pricingPlans: PricingPlanItem[];
  settings: AgencySettings;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Consultation Booked'
  | 'Proposal Sent'
  | 'Won'
  | 'Lost';

export type LeadSource =
  | 'Consultation Booking'
  | 'Free Website Audit'
  | 'Contact Form'
  | 'Quote Request'
  | 'Live Chat';

export interface LeadSubmission {
  id: string;
  name: string;
  business: string;
  email: string;
  phone: string;
  website: string;
  service: string;
  budget: string;
  message: string;
  preferredDate?: string;
  preferredTime?: string;
  dateSubmitted: string;
  leadSource: LeadSource;
  status: LeadStatus;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'visitor' | 'agent' | 'system';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  visitorName: string;
  visitorEmail: string;
  status: 'active' | 'offline_lead' | 'closed';
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type MilestoneStatus = 'Completed' | 'In Progress' | 'Upcoming';

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: MilestoneStatus;
}

export interface PortalFile {
  id: string;
  name: string;
  category: 'Deliverable' | 'Asset' | 'Report' | 'Contract';
  sizeLabel: string;
  uploadedBy: string;
  uploadedAt: string;
  downloadUrl?: string;
  notes?: string;
}

export interface PortalMessage {
  id: string;
  senderRole: 'client' | 'manager';
  senderName: string;
  text: string;
  sentAt: string;
}

export interface PortalInvoiceLineItem {
  description: string;
  amount: number;
}

export interface PortalInvoice {
  id: string;
  invoiceNumber: string;
  title: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  currency: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  lineItems: PortalInvoiceLineItem[];
}

export interface ClientPortalProject {
  id: string;
  clientEmail: string;
  clientName: string;
  companyName: string;
  projectTitle: string;
  domain: string;
  currentPhase: string;
  progressPercent: number;
  statusUpdateSummary: string;
  targetLaunchDate: string;
  projectManagerName: string;
  projectManagerRole: string;
  projectManagerEmail: string;
  milestones: ProjectMilestone[];
  files: PortalFile[];
  messages: PortalMessage[];
  invoices: PortalInvoice[];
}
