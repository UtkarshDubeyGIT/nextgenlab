import { createClient } from "@/utils/supabase/server";
import { ProjectCard } from "@/components/admin/ProjectCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; type?: string }>;
}) {
  const resolvedSearchParams = await searchParams
  const supabase = await createClient();

  // Build query for published/active projects only
  // Note: Schema uses 'active' status, but we check for published_at to determine if it's published
  let query = supabase
    .from("projects")
    .select(
      `
      *,
      category:categories(id, name, slug)
    `,
    )
    .eq("status", "active")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  // Apply search filter
  if (resolvedSearchParams.search) {
    query = query.ilike("title", `%${resolvedSearchParams.search}%`);
  }

  // Apply category filter
  if (resolvedSearchParams.category) {
    query = query.eq("category_id", resolvedSearchParams.category);
  }

  // Apply type filter
  if (resolvedSearchParams.type) {
    query = query.eq("project_type", resolvedSearchParams.type);
  }

  const { data: projects, error } = await query;

  // Fetch categories for filter dropdown
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name");

  if (error) {
    console.error("Error fetching projects:", error);
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-6 md:px-8 lg:px-12 pt-24 pb-12 max-w-7xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">Projects</h1>
          <p className="text-lg text-muted-foreground">
            Explore our research projects, publications, and innovations
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <form action="/projects" method="get" className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                name="search"
                type="text"
                placeholder="Search projects..."
                defaultValue={resolvedSearchParams.search}
                className="pl-10"
              />
            </div>
            <select
              name="category"
              defaultValue={resolvedSearchParams.category || ""}
              className="px-4 py-2 rounded-md border border-input bg-background"
            >
              <option value="">All Categories</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              name="type"
              defaultValue={resolvedSearchParams.type || ""}
              className="px-4 py-2 rounded-md border border-input bg-background"
            >
              <option value="">All Types</option>
              <option value="research_paper">Research Paper</option>
              <option value="software">Software</option>
              <option value="dataset">Dataset</option>
              <option value="experiment">Experiment</option>
            </select>
            <Button type="submit">Filter</Button>
          </form>
        </div>

        {/* Projects Grid */}
        {projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No projects found.{" "}
              {resolvedSearchParams.search && "Try a different search term."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
