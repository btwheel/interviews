// Every role, grouped by the department (room) of the company map it works in. Order is the order on the page.
export const roles = {
  engineering: ['fullstack-engineer', 'mobile-engineer', 'devops-engineer', 'site-reliability-engineer', 'qa-engineer', 'engineering-manager', 'solutions-architect', 'game-developer', 'cto'],
  security: ['security-engineer', 'it-support-specialist'],
  data: ['data-analyst', 'data-scientist', 'data-engineer', 'machine-learning-engineer', 'ai-engineer'],
  product: ['product-manager', 'project-manager', 'business-analyst'],
  design: ['product-designer', 'ux-researcher', 'content-designer', 'brand-designer', 'video-editor', 'interior-designer'],
  growth: ['growth-manager', 'seo-specialist', 'performance-marketer', 'lifecycle-marketer', 'e-commerce-manager'],
  marketing: ['marketing-manager', 'content-marketer', 'social-media-manager', 'product-marketing-manager', 'brand-manager', 'communications-manager', 'copywriter', 'event-manager'],
  sales: ['sales-development-representative', 'account-executive', 'sales-engineer', 'real-estate-agent', 'sales-manager', 'revenue-operations-manager'],
  partnerships: ['partnerships-manager', 'business-development-manager'],
  success: ['customer-success-manager'],
  support: ['customer-support-specialist'],
  community: ['community-manager'],
  finance: ['financial-analyst', 'cfo'],
  accounting: ['accountant'],
  legal: ['legal-counsel', 'compliance-manager'],
  people: ['recruiter', 'hr-business-partner', 'corporate-trainer'],
  operations: ['operations-manager', 'automation-specialist', 'store-manager', 'restaurant-manager', 'construction-project-manager', 'supply-chain-manager', 'procurement-manager', 'healthcare-manager', 'executive-assistant'],
  strategy: ['ceo', 'founder', 'chief-of-staff', 'management-consultant'],
}
export const all = Object.values(roles).flat()
