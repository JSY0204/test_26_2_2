import { DAYS_ORDER, parseSchedule, sortPeriods } from "@/lib/utils/schedule";
import { COLLEGE_ORDER } from "@/lib/dashboard/menu-order";

export interface CourseRecord {
  id: string;
  college: string; // 소속대학 (courses 테이블에서는 이수구분으로 매핑)
  dept: string; // 학과 (courses 테이블에서는 이수영역으로 매핑)
  name: string; // 교과목명
  grade: string; // 학년
  category: string; // 이수구분
  credits: number; // 학점
  professor: string; // 담당교수
  method: string; // 수업방법
  isForeign: boolean; // 원어강의 여부
  scheduleRaw: string; // 요일·시간(강의시간)
  enrolled: number; // 수강인원
  capacity: number; // 수강정원
  fillRate: number | null; // 수강률 (정원이 0이면 null)
}

function toNumber(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function toText(val: unknown, fallback = ""): string {
  if (val === null || val === undefined) return fallback;
  const s = String(val).trim();
  return s.length > 0 ? s : fallback;
}

export function normalizeCourseRow(
  row: Record<string, unknown>,
  index: number
): CourseRecord {
  const college = toText(
    row["소속대학"] ?? row["대학(원)"] ?? row["이수구분"],
    "미지정"
  );
  const dept = toText(
    row["학과"] ?? row["학과(부)"] ?? row["이수영역"],
    "기타"
  );
  const name = toText(row["교과목명"], "과목명 없음");
  const grade = toText(row["학년"], "-");
  const category = toText(row["이수구분"], "기타");
  const credits = toNumber(row["학점"]);
  const professor = toText(row["담당교수"], "");
  const method = toText(row["수업방법"] ?? row["수업유형"] ?? row["수업구분"], "기타");

  const foreignRaw = toText(row["원어강의 여부"] ?? row["원어강의"], "N").toUpperCase();
  const isForeign =
    foreignRaw === "Y" ||
    foreignRaw === "YES" ||
    foreignRaw === "TRUE" ||
    foreignRaw === "1" ||
    foreignRaw.includes("원어");

  const scheduleRaw = toText(
    row["요일·시간"] ?? row["강의시간"] ?? row["시간표(교시)"],
    ""
  );
  const enrolled = toNumber(row["수강인원"] ?? row["수강"]);
  const capacity = toNumber(row["수강정원"] ?? row["정원"]);
  const fillRate = capacity > 0 ? (enrolled / capacity) * 100 : null;

  return {
    id: toText(row["순번"] ?? row["학수번호"], String(index + 1)),
    college,
    dept,
    name,
    grade,
    category,
    credits,
    professor,
    method,
    isForeign,
    scheduleRaw,
    enrolled,
    capacity,
    fillRate,
  };
}

export function filterCourses(
  courses: CourseRecord[],
  college?: string,
  dept?: string
): CourseRecord[] {
  return courses.filter((c) => {
    if (college && c.college !== college) return false;
    if (dept && c.dept !== dept) return false;
    return true;
  });
}

export interface KpiSummary {
  totalCourses: number;
  totalEnrolled: number;
  avgFillRate: number;
  foreignRate: number;
}

export function computeKpis(courses: CourseRecord[]): KpiSummary {
  const totalCourses = courses.length;
  const totalEnrolled = courses.reduce((sum, c) => sum + c.enrolled, 0);

  const validForFill = courses.filter((c) => c.capacity > 0);
  const avgFillRate =
    validForFill.length > 0
      ? Number(
          (
            validForFill.reduce(
              (sum, c) => sum + (c.enrolled / c.capacity) * 100,
              0
            ) / validForFill.length
          ).toFixed(1)
        )
      : 0;

  const foreignCount = courses.filter((c) => c.isForeign).length;
  const foreignRate =
    totalCourses > 0
      ? Number(((foreignCount / totalCourses) * 100).toFixed(1))
      : 0;

  return {
    totalCourses,
    totalEnrolled,
    avgFillRate,
    foreignRate,
  };
}

export interface CategoryStat {
  category: string;
  count: number;
  avgEnrolled: number;
}

export function aggregateByCategory(courses: CourseRecord[]): CategoryStat[] {
  const map = new Map<string, { count: number; enrolledSum: number }>();
  for (const c of courses) {
    const prev = map.get(c.category) ?? { count: 0, enrolledSum: 0 };
    prev.count += 1;
    prev.enrolledSum += c.enrolled;
    map.set(c.category, prev);
  }
  return Array.from(map.entries())
    .map(([category, v]) => ({
      category,
      count: v.count,
      avgEnrolled: Number((v.enrolledSum / v.count).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count);
}

export interface ShareStat {
  name: string;
  value: number;
  percent: number;
}

export function aggregateByMethod(courses: CourseRecord[]): ShareStat[] {
  const total = courses.length;
  const map = new Map<string, number>();
  for (const c of courses) {
    map.set(c.method, (map.get(c.method) ?? 0) + 1);
  }
  const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 6);
  const restCount = sorted.slice(6).reduce((sum, [, v]) => sum + v, 0);
  if (restCount > 0) {
    top.push(["기타", restCount]);
  }
  return top.map(([name, value]) => ({
    name,
    value,
    percent: total > 0 ? Number(((value / total) * 100).toFixed(1)) : 0,
  }));
}

export function aggregateByCredit(courses: CourseRecord[]): ShareStat[] {
  const total = courses.length;
  const map = new Map<number, number>();
  for (const c of courses) {
    map.set(c.credits, (map.get(c.credits) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([credit, value]) => ({
      name: `${credit}학점`,
      value,
      percent: total > 0 ? Number(((value / total) * 100).toFixed(1)) : 0,
    }));
}

export interface ProfessorStat {
  professor: string;
  count: number;
}

export function aggregateTopProfessors(
  courses: CourseRecord[],
  limit = 8
): ProfessorStat[] {
  const map = new Map<string, number>();
  for (const c of courses) {
    if (!c.professor) continue;
    map.set(c.professor, (map.get(c.professor) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([professor, count]) => ({ professor, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export interface DayStat {
  day: string;
  count: number;
}

export function aggregateByDay(courses: CourseRecord[]): DayStat[] {
  const map = new Map<string, number>(DAYS_ORDER.map((d) => [d, 0]));
  for (const c of courses) {
    const { days } = parseSchedule(c.scheduleRaw);
    for (const d of days) {
      map.set(d, (map.get(d) ?? 0) + 1);
    }
  }
  return DAYS_ORDER.map((day) => ({
    day,
    count: map.get(day) ?? 0,
  }));
}

export interface PeriodStat {
  period: string;
  count: number;
}

export function aggregateByPeriod(courses: CourseRecord[]): PeriodStat[] {
  const map = new Map<string, number>();
  for (const c of courses) {
    const { periods } = parseSchedule(c.scheduleRaw);
    for (const p of periods) {
      map.set(p, (map.get(p) ?? 0) + 1);
    }
  }
  const sortedKeys = sortPeriods(Array.from(map.keys()));
  return sortedKeys.map((period) => ({
    period,
    count: map.get(period) ?? 0,
  }));
}

export interface CollegeSummary {
  college: string;
  courseCount: number;
  totalEnrolled: number;
  avgFillRate: number;
  foreignRate: number;
}

export function aggregateByCollege(courses: CourseRecord[]): CollegeSummary[] {
  const map = new Map<string, CourseRecord[]>();
  for (const c of courses) {
    const list = map.get(c.college) ?? [];
    list.push(c);
    map.set(c.college, list);
  }
  const orderIndex = new Map(COLLEGE_ORDER.map((name, idx) => [name, idx]));

  return Array.from(map.entries())
    .map(([college, list]) => {
      const kpis = computeKpis(list);
      return {
        college,
        courseCount: kpis.totalCourses,
        totalEnrolled: kpis.totalEnrolled,
        avgFillRate: kpis.avgFillRate,
        foreignRate: kpis.foreignRate,
      };
    })
    .sort((a, b) => {
      const idxA = orderIndex.get(a.college) ?? Number.MAX_SAFE_INTEGER;
      const idxB = orderIndex.get(b.college) ?? Number.MAX_SAFE_INTEGER;
      return idxA - idxB;
    });
}
