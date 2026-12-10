"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { CollegeNode } from "@/lib/dashboard/menu-tree";

interface AppSidebarProps {
  tree: CollegeNode[];
  totalCount: number;
}

export function AppSidebar({ tree, totalCount }: AppSidebarProps) {
  const searchParams = useSearchParams();
  const activeCollege = searchParams.get("college") ?? "";
  const activeDept = searchParams.get("dept") ?? "";

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [openMap, setOpenMap] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const col of tree) {
      initial[col.name] = true; // defaultOpen = true
    }
    return initial;
  });

  const filteredTree = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tree;
    return tree
      .map((col) => {
        const colMatch = col.name.toLowerCase().includes(q);
        const matchingDepts = col.depts.filter((d) =>
          d.name.toLowerCase().includes(q)
        );
        if (colMatch) return col;
        if (matchingDepts.length > 0) {
          return { ...col, depts: matchingDepts };
        }
        return null;
      })
      .filter((c): c is CollegeNode => c !== null);
  }, [tree, searchQuery]);

  const toggleCollege = (name: string) => {
    setOpenMap((prev) => ({
      ...prev,
      [name]: !(prev[name] ?? true),
    }));
  };

  const isAllActive = !activeCollege && !activeDept;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      {/* 1. 상단 로고 + 제목 */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <img
            src="/INU.png"
            alt="INU"
            className="size-7 shrink-0 rounded-lg object-cover"
          />
          <span className="text-sm leading-tight">2026-2학기 교과목 대시보드</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 md:hidden dark:hover:bg-zinc-800"
          aria-label="사이드바 닫기"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* 스크롤 영역 */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {/* 2. 전체 대시보드 + 대학/학과 검색 */}
        <div className="mb-3 space-y-2">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
              isAllActive
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            )}
          >
            <span className="flex items-center gap-2">
              <LayoutDashboard className="size-4" />
              <span>전체 대시보드</span>
            </span>
            <Badge
              variant={isAllActive ? "secondary" : "outline"}
              className={cn(
                "h-5 px-1.5 text-[11px]",
                isAllActive && "bg-zinc-700 text-zinc-100 dark:bg-zinc-800"
              )}
            >
              {totalCount.toLocaleString("ko-KR")}
            </Badge>
          </Link>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="대학 또는 학과 검색..."
              className="h-8 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>
        </div>

        {/* 3. 대학 -> 학과 트리 */}
        <div className="space-y-1">
          <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            소속대학 · 학과
          </p>
          {filteredTree.map((col) => {
            const isOpen = openMap[col.name] ?? true;
            const isColActive = activeCollege === col.name && !activeDept;

            return (
              <div key={col.name} className="space-y-0.5">
                <div
                  className={cn(
                    "flex items-center justify-between rounded-lg pr-2 text-sm transition-colors",
                    isColActive
                      ? "bg-zinc-100 font-semibold text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center">
                    <button
                      type="button"
                      onClick={() => toggleCollege(col.name)}
                      aria-label={`${col.name} 접기/펼치기`}
                      className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {isOpen ? (
                        <ChevronDown className="size-3.5" />
                      ) : (
                        <ChevronRight className="size-3.5" />
                      )}
                    </button>
                    <Link
                      href={`/dashboard?college=${encodeURIComponent(col.name)}`}
                      onClick={() => setMobileOpen(false)}
                      className="truncate py-1.5 pr-2 text-sm"
                    >
                      {col.name}
                    </Link>
                  </div>
                  <Badge variant="secondary" className="h-5 shrink-0 px-1.5 text-[11px]">
                    {col.count.toLocaleString("ko-KR")}
                  </Badge>
                </div>

                {isOpen && (
                  <div className="ml-4 space-y-0.5 border-l border-zinc-200 pl-2.5 dark:border-zinc-800">
                    {col.depts.map((dept) => {
                      const isDeptActive =
                        activeCollege === col.name && activeDept === dept.name;

                      return (
                        <Link
                          key={dept.name}
                          href={`/dashboard?college=${encodeURIComponent(
                            col.name
                          )}&dept=${encodeURIComponent(dept.name)}`}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors",
                            isDeptActive
                              ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                          )}
                        >
                          <span className="truncate pr-2">{dept.name}</span>
                          <Badge
                            variant={isDeptActive ? "secondary" : "outline"}
                            className={cn(
                              "h-4 shrink-0 px-1 text-[10px]",
                              isDeptActive && "bg-zinc-700 text-zinc-100 dark:bg-zinc-800"
                            )}
                          >
                            {dept.count.toLocaleString("ko-KR")}
                          </Badge>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 모바일 상단 햄버거 버튼 */}
      <div className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-zinc-200 bg-white px-4 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-md border border-zinc-200 p-1.5 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300"
          aria-label="메뉴 열기"
        >
          <Menu className="size-4" />
        </button>
        <span className="text-sm font-semibold">2026-2학기 교과목 대시보드</span>
      </div>

      {/* 모바일 Sheet 드로어 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[260px] border-r border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* 데스크톱 고정 사이드바 (260px) */}
      <aside className="hidden h-screen w-[260px] shrink-0 border-r border-zinc-200 md:sticky md:top-0 md:block dark:border-zinc-800">
        {sidebarContent}
      </aside>
    </>
  );
}
