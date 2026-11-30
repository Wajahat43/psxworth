import { LandingPage } from "@/components/home/LandingPage";
import type { Metadata } from "next";

// The site root is the canonical home page. Google already indexes the root
// URL, so `/home` points its canonical here instead of competing with it.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <LandingPage />;
}
