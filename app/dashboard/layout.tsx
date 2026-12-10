import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { fetchAllCourses } from "@/lib/dashboard/fetch-courses";
import { normalizeCourseRow } from "@/lib/dashboard/aggregate";
import { buildMenuTree } from "@/lib/dashboard/menu-tree";
import { AppSidebar } from "@/components/dashboard/app-sidebar";

async function SidebarLoader() {
  const supabase = await createClient();
  const { rows } = await fetchAllCourses(supabase);

  const courses = rows.map((row, idx) => normalizeCourseRow(row, idx));
  const tree = buildMenuTree(courses);

  return <AppSidebar tree={tree} totalCount={courses.length} />;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Suspense
        fallback={
          <aside className="hidden h-screen w-[260px] shrink-0 border-r border-zinc-200 bg-white p-4 text-xs text-zinc-400 md:block dark:border-zinc-800 dark:bg-zinc-950">
            메뉴 불러오는 중...
          </aside>
        }
      >
        <SidebarLoader />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
