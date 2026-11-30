import { OpportunityContent } from "@/components/opportunity-content";
import { getApprovedTestimonies } from "@/lib/testimonies";

// Read the approved list on every visit so new approvals show up right away
export const dynamic = "force-dynamic";

export default async function OpportunityPage() {
  const testimonies = await getApprovedTestimonies();
  return <OpportunityContent vipHref="/vip" testimonies={testimonies} />;
}
