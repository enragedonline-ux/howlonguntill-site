import type { Metadata } from "next";
import ToolPage from "@/components/ToolPage";
import { meta } from "@/lib/site";

export const metadata: Metadata = meta("How Long Until? Live Countdown to Any Time or Date", "Pick any time or date and see exactly how many days, hours, minutes and seconds are left — live ticking countdown, updated every second. Free, no sign-up.", "/how-long-until");

export default function Page() {
  return <ToolPage title="How Long Until" intro="Choose a date and time to see exactly how long is left, down to the second, with the count updating live." widget="howlong" path="/how-long-until" related={[{ slug: "days-until", name: "Days Until" }, { slug: "time-calculator", name: "Time Calculator" }, { slug: "date-calculator", name: "Date Calculator" }]} />;
}
