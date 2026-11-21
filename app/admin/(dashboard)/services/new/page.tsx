import Link from "next/link";
import { ServiceForm } from "@/components/admin/service-form";
import { requirePermission } from "@/lib/admin-access";

export const dynamic = "force-dynamic";

export default async function NewServicePage() {
  await requirePermission("services.manage");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Link href="/admin/services" className="hover:text-ink">
              Services
            </Link>{" "}
            / New
          </p>
          <h1 className="mt-2 text-3xl">Create a service</h1>
        </div>
        <Link href="/admin/services" className="btn-outline">
          Back to services
        </Link>
      </div>

      <ServiceForm
        mode="create"
        values={{
          name: "",
          slug: "",
          summary: "",
          body: "",
          imageUrl: "",
          seoTitle: "",
          seoDescription: "",
          featured: false,
          sortOrder: 0,
          published: true,
        }}
      />
    </div>
  );
}
