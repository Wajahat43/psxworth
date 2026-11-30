"use client";

import { cn } from "@/lib/utils";
import * as motion from "motion/react-client";
import { useState } from "react";
import { homeFaqs as faqs } from "./faqItems";

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="relative py-24 md:py-32">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/5 to-transparent" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="text-sm font-medium uppercase tracking-wider text-purple-400">FAQ</span>
          <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">Frequently asked questions</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">Everything you need to know about PsxWorth</p>
        </motion.div>

        {/* FAQ List */}
        <div className="mt-12 space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className={cn(
                  "w-full rounded-xl border border-white/10 bg-slate-900/50 p-6 text-left backdrop-blur-sm transition-all duration-300",
                  openIndex === index
                    ? "border-purple-500/30 bg-slate-800/50"
                    : "hover:border-white/20 hover:bg-slate-800/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="pr-8 text-lg font-medium text-white">{faq.question}</h3>
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-500/10 text-purple-400 transition-transform duration-300",
                      openIndex === index && "rotate-180"
                    )}
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <motion.div
                  initial={false}
                  animate={{
                    height: openIndex === index ? "auto" : 0,
                    opacity: openIndex === index ? 1 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 text-slate-400">{faq.answer}</p>
                </motion.div>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
