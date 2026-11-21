import Link from "next/link";
import { requirePermission } from "@/lib/admin-access";
import { prisma } from "@/lib/db";
import { ProjectForm } from "@/components/admin/project-form";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  await requirePermission("projects.manage");
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Link href="/admin/projects" className="hover:text-ink">
              Projects
            </Link>{" "}
            / New
          </p>
          <h1 className="mt-2 text-3xl">Create a project</h1>
        </div>
        <Link href="/admin/projects" className="btn-outline">
          Back to projects
        </Link>
      </div>

      <ProjectForm
        mode="create"
        services={services}
        values={{
          name: "",
          slug: "",
          location: "",
          projectType: "",
          clientName: "",
          status: "COMPLETED",
          description: "",
          seoTitle: "",
          seoDescription: "",
          featured: false,
          published: true,
          sourceDate: new Date().toISOString().slice(0, 10),
          verificationStatus: "VERIFIED",
          verificationNotes: "",
          sortOrder: 0,
          serviceIds: [],
        }}
      />
    </div>
  );
}
