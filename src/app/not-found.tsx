import type { Metadata } from "next";
import NotFoundView from "@/components/ui/NotFoundView";

export const metadata: Metadata = { title: "404", robots: { index: false } };

export default function NotFound() {
  return <NotFoundView />;
}
