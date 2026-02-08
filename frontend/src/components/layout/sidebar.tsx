import { NewsletterWidget } from "@/components/common/newsletter-widget";
import { TrendingTopics } from "@/components/common/trending-topics";
import { SocialLinks } from "@/components/common/social-links";

export function Sidebar() {
  return (
    <aside className="space-y-6">
      <NewsletterWidget />
      <TrendingTopics />
      <SocialLinks />
    </aside>
  );
}
