import { CampaignContent } from '../interfaces/campaign-content.interface';

/**
 * Foodorq introduction for restaurant owners. The greeting token is replaced
 * per recipient. Keep every link on https. The renderer escapes every field.
 * A newline in the headline becomes a line break.
 */
export const defaultCampaignContent: CampaignContent = {
  subject: 'Less marketing work. More time for customers.',
  preheader: 'Discover how Foodorq could help your restaurant recover 312 staff hours a year.',
  productName: 'Foodorq',
  eyebrow: 'AI MARKETING FOR RESTAURANTS',
  headline: 'Less marketing work.\nMore time for customers.',
  heroSubtitle: "One intelligent platform for your restaurant's marketing.",
  greeting: 'Hi {{firstname}},',
  intro: [
    "Imagine managing your restaurant's entire social media marketing, promotions, content scheduling, and customer engagement with just one click.",
    "That's the vision behind Foodorq — an all-in-one AI-powered marketing platform built specifically for restaurants and cafés.",
  ],
  capabilitiesHeading: 'Your marketing, simplified.',
  capabilitiesIntro: "We're building an intelligent AI agent designed to manage:",
  capabilities: [
    {
      title: 'Social Media',
      description: 'Manage multiple social accounts from one platform.',
    },
    {
      title: 'Content Creation',
      description: 'Generate professional captions, promotional images, and videos.',
    },
    {
      title: 'Smart Scheduling',
      description: 'Automatically schedule daily specials and promotions.',
    },
    {
      title: 'Customer Management',
      description: 'Simplify customer interactions and engagement.',
    },
    {
      title: 'Marketing Automation',
      description: 'Let AI handle repetitive marketing tasks.',
    },
  ],
  savingsHeading: 'How much could your restaurant save?',
  savingsIntro:
    "Imagine you're currently paying someone $25 per hour for 10 hours of social media marketing each week.",
  savings: [
    { label: 'Current marketing labor cost', value: '$13,000/year' },
    { label: 'Potential workload reduction', value: '60%' },
    { label: 'Proposed Foodorq subscription', value: '$49/month' },
    {
      label: 'Potential annual net productivity value',
      value: '$7,212',
      featured: true,
    },
  ],
  savingsHighlight: '312 staff hours',
  savingsNote: 'a year potentially recovered for serving customers and growing your business.',
  savingsDisclaimer:
    'Illustrative estimate based on 52 weeks and a 60% workload reduction, less the proposed subscription cost. Actual results may vary; recovered staff time does not necessarily translate into cash savings.',
  savingsTagline: 'Less work. Lower expenses. Higher productivity. More time for your customers.',
  closingHeading: 'Help shape the future of Foodorq.',
  closing: [
    "We've developed an initial prototype and are now inviting restaurant owners to help shape our platform around their specific business requirements.",
    "We're also open to affordable co-development partnerships, allowing you to contribute toward customized AI features that directly benefit your business.",
    "I'd love to have a 15-minute conversation to explore how we could help your restaurant save money and operate more efficiently.",
  ],
  links: [
    { label: 'Book a 15-minute meeting', url: 'https://calendly.com/ghgeneration' },
    {
      label: 'Explore the Foodorq prototype',
      url: 'https://foodorq-demo.netlify.app/',
      secondary: true,
    },
  ],
  closingLine: "Let's build something valuable for your business.",
  signoff: 'Best regards,',
  signature: 'GHG Team',
  footerLinks: [
    { label: 'Our company', url: 'https://ghgeneration.com' },
    { label: 'Product demo', url: 'https://foodorq-demo.netlify.app/' },
  ],
};
