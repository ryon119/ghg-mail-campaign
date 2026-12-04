import { CampaignContent } from '../interfaces/campaign-content.interface';

/**
 * Foodorq introduction for restaurant owners. The greeting token is replaced
 * per recipient. Keep every link on https. The renderer escapes every field.
 */
export const defaultCampaignContent: CampaignContent = {
  subject: 'How Much Could Your Restaurant Save with AI-Powered Marketing?',
  preheader:
    'Foodorq helps restaurants manage social media, content, and promotions from one AI platform.',
  eyebrow: 'FOODORQ',
  headline: 'How Much Could Your Restaurant Save with AI-Powered Marketing?',
  greeting: 'Hi {{firstname}},',
  intro: [
    'Imagine managing your restaurant’s entire social media marketing, promotions, content scheduling, and customer engagement with just one click.',
    'That’s the vision behind Foodorq — an all-in-one AI-powered marketing platform built specifically for restaurants and cafés.',
  ],
  capabilitiesIntro: 'We’re building an intelligent AI agent designed to manage:',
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
    'Imagine you’re currently paying someone $25 per hour for 10 hours of social media marketing each week.',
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
  savingsNote:
    'That’s 312 staff hours a year potentially recovered for serving customers and growing your business.',
  savingsTagline: 'Less work. Lower expenses. Higher productivity. More time for your customers.',
  closing: [
    'We’ve developed an initial prototype and are now inviting restaurant owners to help shape our platform around their specific business requirements.',
    'We’re also open to affordable co-development partnerships, allowing you to contribute toward customized AI features that directly benefit your business.',
    'I’d love to have a 15-minute conversation to explore how we could help your restaurant save money and operate more efficiently.',
  ],
  links: [
    { label: 'Explore our product', url: 'https://foodorq-demo.netlify.app/' },
    { label: 'Our company', url: 'https://ghgeneration.com' },
    { label: 'Book a meeting', url: 'https://calendly.com/ghgeneration' },
  ],
  closingLine: 'Let’s build something valuable for your business.',
  signoff: 'Best regards,',
  signature: 'GHG Team',
};
