import type { SupabaseClient } from "@supabase/supabase-js";

const PAGE_SIZE = 1000;

export async function fetchAllCourses(supabase: SupabaseClient): Promise<{
  rows: Record<string, unknown>[];
  usedTable: string;
  error: string | null;
}> {
  const tables = ["testcsv", "종합강의시간표_26_2학기"];

  for (const table of tables) {
    const allRows: Record<string, unknown>[] = [];
    let from = 0;
    let tableError: string | null = null;

    while (true) {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        tableError = error.message;
        break;
      }

      if (!data || data.length === 0) {
        break;
      }

      allRows.push(...(data as Record<string, unknown>[]));

      if (data.length < PAGE_SIZE) {
        break;
      }
      from += PAGE_SIZE;
    }

    if (!tableError) {
      return { rows: allRows, usedTable: table, error: null };
    }
  }

  return {
    rows: [],
    usedTable: "testcsv",
    error: "데이터를 불러오지 못했습니다.",
  };
}
