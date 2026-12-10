import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { fetchAllCourses } from "@/lib/dashboard/fetch-courses";
import {
  aggregateByCategory,
  aggregateByCollege,
  aggregateByCredit,
  aggregateByDay,
  aggregateByMethod,
  aggregateByPeriod,
  aggregateTopProfessors,
  computeKpis,
  filterCourses,
  normalizeCourseRow,
} from "@/lib/dashboard/aggregate";
import { BreadcrumbFilter } from "@/components/dashboard/breadcrumb-filter";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { DashboardCharts } from "@/components/dashboard/charts";
import {
  CollegeSummaryTable,
  CourseDetailTable,
} from "@/components/dashboard/tables";
import { GradeGuide, type MajorCourseItem } from "@/components/dashboard/grade-guide";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface PageProps {
  searchParams: Promise<{ college?: string; dept?: string }>;
}

export default function DashboardPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-zinc-50/70 p-4 md:p-8 dark:bg-zinc-950">
          <div className="mx-auto max-w-7xl text-sm text-zinc-500">
            대시보드 데이터를 불러오는 중...
          </div>
        </main>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const selectedCollege = params.college?.trim() || "";
  const selectedDept = params.dept?.trim() || "";

  const supabase = await createClient();
  const { rows, usedTable, error: fetchError } = await fetchAllCourses(supabase);

  const allCourses = rows.map((row, idx) => normalizeCourseRow(row, idx));
  const gradeById = new Map<string, number>();
  rows.forEach((row, idx) => {
    const id = String(row["순번"] ?? row["학수번호"] ?? idx + 1);
    const g = Number(String(row["학년"] ?? "").replace(/[^0-9]/g, ""));
    gradeById.set(id, Number.isFinite(g) && g >= 1 && g <= 4 ? g : 0);
  });

  const filteredCourses = filterCourses(
    allCourses,
    selectedCollege || undefined,
    selectedDept || undefined
  );

  const majorCourses: MajorCourseItem[] = filteredCourses
    .filter((c) => c.category === "전공기초" || c.category === "전공핵심")
    .map((c) => ({
      ...c,
      gradeNum: gradeById.get(c.id) ?? 0,
    }));

  const colleges = Array.from(new Set(allCourses.map((c) => c.college))).sort(
    (a, b) => a.localeCompare(b, "ko")
  );
  const deptsByCollege: Record<string, string[]> = {};
  for (const col of colleges) {
    deptsByCollege[col] = Array.from(
      new Set(allCourses.filter((c) => c.college === col).map((c) => c.dept))
    ).sort((a, b) => a.localeCompare(b, "ko"));
  }

  const kpis = computeKpis(filteredCourses);
  const categoryStats = aggregateByCategory(filteredCourses);
  const methodStats = aggregateByMethod(filteredCourses);
  const creditStats = aggregateByCredit(filteredCourses);
  const topProfessors = aggregateTopProfessors(filteredCourses, 8);
  const dayStats = aggregateByDay(filteredCourses);
  const periodStats = aggregateByPeriod(filteredCourses);
  const collegeSummary = aggregateByCollege(allCourses);

  return (
    <main className="min-h-screen bg-zinc-50/70 p-4 md:p-8 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            2026-2학기 강의시간표 분석 대시보드
          </h1>
        </div>

        {fetchError && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">데이터 조회 오류: {fetchError}</p>
            <p className="mt-1 text-xs">
              RLS 또는 권한 설정 문제일 수 있습니다. Supabase SQL Editor에서 아래 SQL을 실행해 주세요:
            </p>
            <pre className="mt-2 overflow-x-auto rounded-md bg-zinc-900 p-3 text-xs text-zinc-100">
              {`GRANT SELECT ON TABLE public.${usedTable} TO anon, authenticated;\nALTER TABLE public.${usedTable} ENABLE ROW LEVEL SECURITY;\nCREATE POLICY "Allow authenticated read" ON public.${usedTable} FOR SELECT TO authenticated USING (true);`}
            </pre>
          </div>
        )}

        <BreadcrumbFilter
          colleges={colleges}
          deptsByCollege={deptsByCollege}
          selectedCollege={selectedCollege}
          selectedDept={selectedDept}
        />

        <Tabs defaultValue="dashboard">
          <TabsList>
            <TabsTrigger value="dashboard">대시보드</TabsTrigger>
            <TabsTrigger value="guide">학년별 이수 안내</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <KpiCards kpis={kpis} />

            <DashboardCharts
              categoryStats={categoryStats}
              methodStats={methodStats}
              creditStats={creditStats}
              topProfessors={topProfessors}
              dayStats={dayStats}
              periodStats={periodStats}
            />

            <CollegeSummaryTable data={collegeSummary} />

            <CourseDetailTable courses={filteredCourses} />
          </TabsContent>

          <TabsContent value="guide">
            <GradeGuide
              dept={selectedDept || undefined}
              majorCourses={majorCourses}
              allDeptCourses={filteredCourses}
            />
          </TabsContent>
        </Tabs>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-zinc-200 pt-6 pb-4 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-400">
          <span>made by Jung Sung Yoon</span>
          <div className="flex items-center gap-4">
            <a
              href="https://www.inu.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              인천대학교 홈페이지
            </a>
            <a
              href="https://portal.inu.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              INU 포털
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
