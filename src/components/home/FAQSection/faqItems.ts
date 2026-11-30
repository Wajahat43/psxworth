export interface FaqItem {
  question: string;
  answer: string;
}

export const homeFaqs: FaqItem[] = [
  {
    question: "What is the best portfolio tracking app for PSX?",
    answer:
      "PsxWorth is an AI-powered portfolio tracking platform built for Pakistan Stock Exchange (PSX) investors. Track portfolio performance, sector weightage, and historical returns - plus AI transaction parsing for broker and CDC statements, dividend and bonus tracking, and ETF holdings analysis. No other PSX tracker offers this combination.",
  },
  {
    question: "How does PsxWorth's AI transaction parser work?",
    answer:
      "AI transaction parsing lets you seamlessly import your portfolio from any source very quickly. No other PSX tracker offers this.",
  },
  {
    question: "Can I track PSX dividends and bonus shares?",
    answer:
      "Yes. PsxWorth is a comprehensive PSX dividend, bonus, split, and right issue tracker. It tracks all upcoming corporate actions for your holdings with book closure dates and payment schedules, so you never miss an entitlement.",
  },
  {
    question: "Does PsxWorth support ETF analysis?",
    answer:
      "Yes. PsxWorth provides ETF holdings and underlying stock weightage for PSX ETFs. When you add an ETF to your portfolio, you can see exactly which stocks are inside and their weightage, helping you understand your true exposure.",
  },
  {
    question: "How do I track historical returns on PsxWorth?",
    answer:
      "PsxWorth offers historical portfolio returns tracking for PSX investors. View your performance over time with interactive charts showing daily, weekly, monthly, and yearly returns. Track your investment journey from your first transaction.",
  },
  {
    question: "What portfolio analytics does PsxWorth provide?",
    answer:
      "PsxWorth provides comprehensive portfolio analytics for PSX investors: sector allocation, individual stock weightage, realized vs unrealized gains, average cost per share, dividend yield, and total returns - everything you need for data-driven investment decisions.",
  },
  {
    question: "Which PSX stocks and ETFs are supported?",
    answer:
      "PsxWorth supports all stocks and ETFs listed on the Pakistan Stock Exchange (PSX). Prices are updated in real-time during market hours. Import your portfolio from any source with AI transaction parsing - no other PSX tracker offers this.",
  },
  {
    question: "Is PsxWorth free to use?",
    answer:
      "Yes! During early access, PsxWorth is completely free with full access to all features including the AI transaction parser, dividend tracking, ETF analysis, and historical returns. No credit card required.",
  },
];

/** Extra questions shown only on the /faqs page, after the home page questions. */
export const extraFaqs: FaqItem[] = [
  {
    question: "How often are stock prices updated?",
    answer: "Stock prices are updated every 5 minutes during Pakistan Stock Exchange market hours.",
  },
  {
    question: "Can I track multiple portfolios?",
    answer:
      "Yes. You can create and manage multiple portfolios to organize your investments. Each portfolio tracks performance independently, so you can separate different investment strategies or track investments for family members.",
  },
];

export const allFaqs: FaqItem[] = [...homeFaqs, ...extraFaqs];
