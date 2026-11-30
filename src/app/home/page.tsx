import { LandingPage } from "@/components/home/LandingPage";
import type { Metadata } from "next";

// Kept so signed-in users can still reach the landing page (the proxy sends
// them from `/` to their last portfolio). The canonical URL is the site root.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return <LandingPage />;
}
