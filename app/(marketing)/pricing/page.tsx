import { redirect } from "next/navigation";

// Closed beta: plans are only shown inside the app.
export default function PricingRedirect() {
  redirect("/");
}
