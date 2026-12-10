import {
  aggregateByCategory,
  aggregateByCollege,
  aggregateByCredit,
  aggregateByDay,
  aggregateByMethod,
  aggregateByPeriod,
  aggregateTopProfessors,
  computeKpis,
  type CourseRecord,
} from "@/lib/dashboard/aggregate";

export const AI_SYSTEM_PROMPT = `당신은 대학 교무·학사 데이터 분석가입니다.
반드시 제공된 통계 수치만 근거로 작성하고, 제공되지 않은 수치를 임의로 만들거나 추측하지 마세요.
한국어 Markdown으로 아래 구조를 정확히 지켜서 작성하세요:

# {분석 대상} 2026-2학기 강의 현황 AI 분석 보고서
## 1. 핵심 요약 (3~5줄)
## 2. 주요 지표 (표)
## 3. 이수구분·학점 구성 분석
## 4. 수업방법·원어강의 분석
## 5. 시간표 분석 (요일·교시 쏠림)
## 6. 수강률 분석 (과밀·저조 강좌)
## 7. 교수 강의 부담 분석
## 8. 개선 제안 (3~5개, 근거 수치 포함)

분석 대상이 "전체"이면 대학별 비교를, 특정 대학이면 학과별 비교를 반드시 포함하세요.`;

export function formatAnalysisTarget(college?: string, dept?: string): string {
  if (college && dept) return `전체 > ${college} > ${dept}`;
  if (college) return `전체 > ${college}`;
  return "전체";
}

export function buildAnalysisPrompt(
  courses: CourseRecord[],
  college?: string,
  dept?: string
): string {
  const target = formatAnalysisTarget(college, dept);
  const kpis = computeKpis(courses);
  const categoryStats = aggregateByCategory(courses);
  const methodStats = aggregateByMethod(courses);
  const creditStats = aggregateByCredit(courses);
  const topProfessors = aggregateTopProfessors(courses, 8);
  const dayStats = aggregateByDay(courses);
  const periodStats = aggregateByPeriod(courses);

  const withFill = courses
    .filter((c) => c.fillRate !== null)
    .sort((a, b) => (b.fillRate ?? 0) - (a.fillRate ?? 0));

  const topFillCourses = withFill.slice(0, 5).map((c) => ({
    name: c.name,
    dept: c.dept,
    professor: c.professor || "-",
    enrolled: c.enrolled,
    capacity: c.capacity,
    fillRate: Number((c.fillRate ?? 0).toFixed(1)),
  }));

  const bottomFillCourses = [...withFill]
    .reverse()
    .slice(0, 5)
    .map((c) => ({
      name: c.name,
      dept: c.dept,
      professor: c.professor || "-",
      enrolled: c.enrolled,
      capacity: c.capacity,
      fillRate: Number((c.fillRate ?? 0).toFixed(1)),
    }));

  let subUnitComparison: unknown[] = [];
  if (!college) {
    subUnitComparison = aggregateByCollege(courses);
  } else if (!dept) {
    const deptMap = new Map<string, CourseRecord[]>();
    for (const c of courses) {
      const list = deptMap.get(c.dept) ?? [];
      list.push(c);
      deptMap.set(c.dept, list);
    }
    subUnitComparison = Array.from(deptMap.entries())
      .map(([d, list]) => ({ dept: d, ...computeKpis(list) }))
      .sort((a, b) => b.totalCourses - a.totalCourses);
  } else {
    subUnitComparison = categoryStats;
  }

  const summaryPayload = {
    target,
    kpis,
    categoryStats,
    methodStats,
    creditStats,
    topProfessors,
    dayStats,
    periodStats,
    topFillCourses,
    bottomFillCourses,
    subUnitComparison,
  };

  return `분석 대상: ${target}

아래는 Supabase에서 조회한 2026-2학기 강의시간표 요약 통계 JSON입니다. 이 수치만을 근거로 보고서를 작성하세요.

\`\`\`json
${JSON.stringify(summaryPayload, null, 2)}
\`\`\``;
}
