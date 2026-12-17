import { ResultClient } from "@/components/itinerary/ResultClient";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Your outing — Citrip" };

export default async function ResultPage() {
  const user = await getUser();
  return <ResultClient isGuest={!user} />;
}
