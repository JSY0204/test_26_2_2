"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { ArrowUpDown, Search } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { CollegeSummary, CourseRecord } from "@/lib/dashboard/aggregate";

function formatNumber(n: number) {
  return n.toLocaleString("ko-KR");
}

type CollegeSortKey = keyof CollegeSummary;

export function CollegeSummaryTable({
  data,
}: {
  data: CollegeSummary[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sortKey, setSortKey] = React.useState<CollegeSortKey | null>(null);
  const [sortAsc, setSortAsc] = React.useState(false);

  const handleSort = (key: CollegeSortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const sorted = React.useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") {
        return sortAsc ? av - bv : bv - av;
      }
      return sortAsc
        ? String(av).localeCompare(String(bv), "ko")
        : String(bv).localeCompare(String(av), "ko");
    });
  }, [data, sortKey, sortAsc]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>대학별 강좌 분석 요약</CardTitle>
        <CardDescription>
          열 제목을 클릭하면 정렬되며, 행을 클릭하면 해당 소속대학으로 필터링됩니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {(
                [
                  ["college", "소속대학"],
                  ["courseCount", "강좌 수"],
                  ["totalEnrolled", "총 수강인원"],
                  ["avgFillRate", "평균 수강률"],
                  ["foreignRate", "원어강의 비율"],
                ] as [CollegeSortKey, string][]
              ).map(([key, label]) => (
                <TableHead key={key}>
                  <button
                    type="button"
                    onClick={() => handleSort(key)}
                    className="inline-flex items-center gap-1 font-medium hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    {label}
                    <ArrowUpDown className="size-3" />
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row) => (
              <TableRow
                key={row.college}
                onClick={() =>
                  router.push(`${pathname}?college=${encodeURIComponent(row.college)}`)
                }
                className="cursor-pointer"
              >
                <TableCell className="font-medium">{row.college}</TableCell>
                <TableCell>{formatNumber(row.courseCount)}개</TableCell>
                <TableCell>{formatNumber(row.totalEnrolled)}명</TableCell>
                <TableCell>{row.avgFillRate.toFixed(1)}%</TableCell>
                <TableCell>{row.foreignRate.toFixed(1)}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

type CourseSortKey =
  | "name"
  | "college"
  | "dept"
  | "grade"
  | "category"
  | "credits"
  | "professor"
  | "method"
  | "enrolled"
  | "fillRate";

const PAGE_SIZE = 20;

export function CourseDetailTable({ courses }: { courses: CourseRecord[] }) {
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [sortKey, setSortKey] = React.useState<CourseSortKey>("name");
  const [sortAsc, setSortAsc] = React.useState(true);

  React.useEffect(() => {
    setPage(1);
  }, [query, courses]);

  const handleSort = (key: CourseSortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.professor.toLowerCase().includes(q)
    );
  }, [courses, query]);

  const sorted = React.useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? -1;
      const bv = b[sortKey] ?? -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sortAsc ? av - bv : bv - av;
      }
      return sortAsc
        ? String(av).localeCompare(String(bv), "ko")
        : String(bv).localeCompare(String(av), "ko");
    });
  }, [filtered, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const renderFillBadge = (fillRate: number | null) => {
    if (fillRate === null) {
      return <Badge variant="secondary">-</Badge>;
    }
    const label = `${fillRate.toFixed(1)}%`;
    if (fillRate >= 90) {
      return <Badge variant="destructive">{label}</Badge>;
    }
    if (fillRate >= 50) {
      return <Badge variant="default">{label}</Badge>;
    }
    return <Badge variant="secondary">{label}</Badge>;
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>상세 강좌 정보</CardTitle>
          <CardDescription>
            총 {formatNumber(filtered.length)}개 강좌 (페이지당 {PAGE_SIZE}개)
          </CardDescription>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="교과목명 또는 교수명 검색..."
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {(
                [
                  ["name", "교과목명"],
                  ["college", "소속대학"],
                  ["dept", "학과"],
                  ["grade", "학년"],
                  ["category", "이수구분"],
                  ["credits", "학점"],
                  ["professor", "담당교수"],
                  ["method", "수업방법"],
                ] as [CourseSortKey, string][]
              ).map(([key, label]) => (
                <TableHead key={key}>
                  <button
                    type="button"
                    onClick={() => handleSort(key)}
                    className="inline-flex items-center gap-1 font-medium hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    {label}
                    <ArrowUpDown className="size-3" />
                  </button>
                </TableHead>
              ))}
              <TableHead>요일/시간</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => handleSort("enrolled")}
                  className="inline-flex items-center gap-1 font-medium hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  수강인원/정원
                  <ArrowUpDown className="size-3" />
                </button>
              </TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => handleSort("fillRate")}
                  className="inline-flex items-center gap-1 font-medium hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  수강률
                  <ArrowUpDown className="size-3" />
                </button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="py-8 text-center text-zinc-500">
                  검색 결과가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.college}</TableCell>
                  <TableCell>{c.dept}</TableCell>
                  <TableCell>{c.grade}</TableCell>
                  <TableCell>{c.category}</TableCell>
                  <TableCell>{c.credits}</TableCell>
                  <TableCell>{c.professor || "-"}</TableCell>
                  <TableCell>{c.method}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-xs text-zinc-500">
                    {c.scheduleRaw || "-"}
                  </TableCell>
                  <TableCell>
                    {formatNumber(c.enrolled)} / {formatNumber(c.capacity)}
                  </TableCell>
                  <TableCell>{renderFillBadge(c.fillRate)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
          <span>
            {currentPage} / {totalPages} 페이지
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-zinc-200 px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300"
            >
              이전
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-zinc-200 px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300"
            >
              다음
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
