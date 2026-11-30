import { allFaqs } from "@/components/home/FAQSection/faqItems";
import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PSX Portfolio Tracker FAQs",
  description:
    "Answers to common questions about PsxWorth: AI transaction parsing, PSX dividend and bonus tracking, ETF analysis, historical returns, pricing, and supported stocks.",
  alternates: {
    canonical: "/faqs",
  },
};

export default function FAQPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex w-full justify-center py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="w-full max-w-3xl px-4">
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold text-gray-200">Frequently Asked Questions</h1>
          <p className="text-lg text-gray-400">
            Answers to common questions about tracking your Pakistan Stock Exchange portfolio with PsxWorth.
          </p>
        </div>

        {/*
          Native <details> keeps every answer in the server-rendered HTML.
          The previous Radix accordion unmounted closed answers, so crawlers
          saw only the questions and Google marked the page as a soft 404.
        */}
        <div className="w-full divide-y divide-white/10 border-y border-white/10">
          {allFaqs.map((item) => (
            <details key={item.question} className="group py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-lg font-semibold text-gray-200 hover:underline [&::-webkit-details-marker]:hidden">
                <h2>{item.question}</h2>
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-lg text-gray-300">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-300">
            Couldn&apos;t find what you were looking for?
            <a
              href="/contact"
              className="ml-1 cursor-pointer font-medium text-purple-400 transition-colors duration-300 hover:text-purple-300"
            >
              Contact Us
            </a>{" "}
            for further assistance. We are here to help you with any inquiries.
          </p>
        </div>
      </div>
    </div>
  );
}
