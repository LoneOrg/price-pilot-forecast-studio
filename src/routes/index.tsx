import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/analytics/dashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Commercial Dashboard | Airline Pricing & Yield Optimization Suite" },
    { name: "description", content: "Explore airline fare forecasts, price elasticity, route recommendations and real-time revenue simulations." },
    { property: "og:title", content: "Commercial Dashboard | Airline Pricing & Yield Optimization Suite" },
    { property: "og:description", content: "Explore airline fare forecasts, price elasticity, route recommendations and real-time revenue simulations." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});
