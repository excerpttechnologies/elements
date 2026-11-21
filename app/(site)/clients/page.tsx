import type { Metadata } from "next";
import { ClientsShowcase } from "@/components/clients-showcase";
import { getClients, getPageContent } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clients & associations",
  description:
    "Client and consultant names listed in EEPL's company profile. No endorsement or current contract is implied.",
  alternates: { canonical: absoluteUrl("/clients") },
};

export const revalidate = 300;

export default async function ClientsPage() {
  const [clients, content] = await Promise.all([getClients(), getPageContent()]);

  return (
    <ClientsShowcase
      clients={clients}
      headingLevel="h1"
      note={content["clients.note"]?.body}
    />
  );
}
