import { createClient } from "@/utils/supabase/server";
import { PostCard } from "@/components/community/PostCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus } from "lucide-react";
import Link from "next/link";
import { getCurrentUserRole } from "@/utils/roles";

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; sort?: string }>;
}) {
  const resolvedSearchParams = await searchParams
  const supabase = await createClient();
  const userRole = await getCurrentUserRole();
  const canCreatePost = userRole !== null; // Authenticated users can create posts

  // Build query
  let query = supabase
    .from("discussion_posts")
    .select(
      `
      *,
      category:categories(id, name, slug),
      project:projects(id, title, slug)
    `,
    )
    .order("created_at", { ascending: false });

  // Apply sorting
  const sort = resolvedSearchParams.sort || "new";
  if (sort === "hot") {
    query = query.order("vote_score", { ascending: false });
  } else if (sort === "top") {
    query = query.order("vote_score", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  // Apply search filter
  if (resolvedSearchParams.search) {
    query = query.ilike("title", `%${resolvedSearchParams.search}%`);
  }

  // Apply category filter
  if (resolvedSearchParams.category) {
    query = query.eq("category_id", resolvedSearchParams.category);
  }

  const { data: posts, error } = await query;

  // Fetch categories for filter
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name");

  if (error) {
    console.error("Error fetching posts:", error);
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="container mx-auto px-6 md:px-8 lg:px-12 pt-24 pb-12 max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Community</h1>
            <p className="text-lg text-muted-foreground">
              Join discussions, share ideas, and collaborate
            </p>
          </div>
          {canCreatePost && (
            <Link href="/community/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Post
              </Button>
            </Link>
          )}
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <form action="/community" method="get" className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                name="search"
                type="text"
                placeholder="Search discussions..."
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
              name="sort"
              defaultValue={resolvedSearchParams.sort || "new"}
              className="px-4 py-2 rounded-md border border-input bg-background"
            >
              <option value="new">New</option>
              <option value="hot">Hot</option>
              <option value="top">Top</option>
            </select>
            <Button type="submit">Filter</Button>
          </form>
        </div>

        {/* Posts List */}
        {posts && posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              No discussions yet.{" "}
              {canCreatePost && "Be the first to start a discussion!"}
            </p>
            {canCreatePost && (
              <Link href="/community/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Post
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
