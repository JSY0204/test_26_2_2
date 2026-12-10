export const DAYS_ORDER = ["월", "화", "수", "목", "금", "토"] as const;
export type DayOfWeek = (typeof DAYS_ORDER)[number];

export interface ParsedSchedule {
  days: DayOfWeek[];
  periods: string[];
}

/**
 * 요일·시간 문자열(예: "월1,2 수3" 또는 "[12-203:수(2)(3)(4)]", "[12-108:수(야1-2A)(야2B-3)]")에서
 * 요일(월~토)과 교시 목록을 추출합니다.
 */
export function parseSchedule(raw: string | null | undefined): ParsedSchedule {
  if (!raw || typeof raw !== "string") {
    return { days: [], periods: [] };
  }

  const daySet = new Set<DayOfWeek>();
  const periodSet = new Set<string>();

  // 1. 요일 추출 (월~토)
  const dayMatches = raw.match(/[월화수목금토]/g);
  if (dayMatches) {
    for (const d of dayMatches) {
      daySet.add(d as DayOfWeek);
    }
  }

  // 2. 괄호 형태 교시 추출: (2)(3)(4), (야1-2A) 등
  const parenMatches = raw.match(/\(([^)]+)\)/g);
  if (parenMatches && parenMatches.length > 0) {
    for (const m of parenMatches) {
      const inner = m.slice(1, -1).trim();
      if (inner) {
        periodSet.add(`${inner}교시`);
      }
    }
  } else {
    // 3. "월1,2 수3" 형태 교시 추출
    const tokens = raw.split(/\s+/);
    for (const token of tokens) {
      const match = token.match(/[월화수목금토](.+)/);
      if (match && match[1]) {
        const parts = match[1].split(",");
        for (const p of parts) {
          const trimmed = p.trim();
          if (trimmed) {
            periodSet.add(`${trimmed}교시`);
          }
        }
      }
    }
  }

  return {
    days: DAYS_ORDER.filter((d) => daySet.has(d)),
    periods: Array.from(periodSet),
  };
}

export function sortPeriods(periods: string[]): string[] {
  return [...periods].sort((a, b) => {
    const numA = parseInt(a.replace(/[^0-9]/g, ""), 10);
    const numB = parseInt(b.replace(/[^0-9]/g, ""), 10);
    const isNightA = a.includes("야");
    const isNightB = b.includes("야");
    if (isNightA !== isNightB) return isNightA ? 1 : -1;
    if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
      return numA - numB;
    }
    return a.localeCompare(b, "ko");
  });
}
