import { COLLEGE_ORDER, DEPT_ORDER } from "@/lib/dashboard/menu-order";
import type { CourseRecord } from "@/lib/dashboard/aggregate";

export interface DeptNode {
  name: string;
  count: number;
}

export interface CollegeNode {
  name: string;
  count: number;
  depts: DeptNode[];
}

function orderByList(items: string[], order: string[], context: string): string[] {
  const orderIndex = new Map(order.map((name, idx) => [name, idx]));
  const inOrder: string[] = [];
  const extra: string[] = [];

  for (const item of items) {
    if (orderIndex.has(item)) {
      inOrder.push(item);
    } else {
      extra.push(item);
      if (order.length > 0) {
        console.warn(`[menu-order] ${context} 순서 배열에 없는 항목: "${item}"`);
      }
    }
  }

  inOrder.sort((a, b) => (orderIndex.get(a) ?? 0) - (orderIndex.get(b) ?? 0));
  return [...inOrder, ...extra];
}

export function buildMenuTree(courses: CourseRecord[]): CollegeNode[] {
  const collegeMap = new Map<string, Map<string, number>>();

  for (const c of courses) {
    const col = c.college?.trim();
    const dept = c.dept?.trim();
    if (!col || !dept) continue;

    let deptMap = collegeMap.get(col);
    if (!deptMap) {
      deptMap = new Map<string, number>();
      collegeMap.set(col, deptMap);
    }
    deptMap.set(dept, (deptMap.get(dept) ?? 0) + 1);
  }

  const orderedColleges = orderByList(
    Array.from(collegeMap.keys()),
    COLLEGE_ORDER,
    "COLLEGE_ORDER"
  );

  return orderedColleges.map((colName) => {
    const deptMap = collegeMap.get(colName)!;
    const deptOrder = DEPT_ORDER[colName] ?? [];
    const orderedDepts = orderByList(
      Array.from(deptMap.keys()),
      deptOrder,
      `DEPT_ORDER["${colName}"]`
    );

    const depts: DeptNode[] = orderedDepts.map((deptName) => ({
      name: deptName,
      count: deptMap.get(deptName) ?? 0,
    }));

    const totalCount = depts.reduce((sum, d) => sum + d.count, 0);

    return {
      name: colName,
      count: totalCount,
      depts,
    };
  });
}
