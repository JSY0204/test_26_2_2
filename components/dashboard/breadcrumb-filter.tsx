"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Select } from "@/components/ui/select";
import { AiAnalysisPanel } from "@/components/dashboard/ai-analysis-panel";
import { cn } from "@/lib/utils";

interface BreadcrumbFilterProps {
  colleges: string[];
  deptsByCollege: Record<string, string[]>;
  selectedCollege?: string;
  selectedDept?: string;
}

export function BreadcrumbFilter({
  colleges,
  deptsByCollege,
  selectedCollege = "",
  selectedDept = "",
}: BreadcrumbFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  const updateQuery = (college: string, dept: string) => {
    const params = new URLSearchParams();
    if (college) params.set("college", college);
    if (dept) params.set("dept", dept);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const availableDepts = selectedCollege
    ? deptsByCollege[selectedCollege] ?? []
    : [];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <button
              type="button"
              onClick={() => updateQuery("", "")}
              className={cn(
                "rounded-md px-2 py-1 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                !selectedCollege
                  ? "text-zinc-950 font-semibold dark:text-zinc-50"
                  : "text-zinc-500 dark:text-zinc-400"
              )}
            >
              전체
            </button>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <Select
              aria-label="소속대학 선택"
              value={selectedCollege}
              onChange={(e) => updateQuery(e.target.value, "")}
              className="min-w-[140px]"
            >
              <option value="">소속대학 전체</option>
              {colleges.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </Select>
          </BreadcrumbItem>

          {selectedCollege && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <Select
                  aria-label="학과 선택"
                  value={selectedDept}
                  onChange={(e) => updateQuery(selectedCollege, e.target.value)}
                  className="min-w-[160px]"
                >
                  <option value="">학과 전체</option>
                  {availableDepts.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </Select>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-3">
        {(selectedCollege || selectedDept) && (
          <button
            type="button"
            onClick={() => updateQuery("", "")}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            필터 초기화
          </button>
        )}
        <AiAnalysisPanel college={selectedCollege} dept={selectedDept} />
      </div>
    </div>
  );
}
