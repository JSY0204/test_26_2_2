import { NextResponse } from "next/server";
import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { fetchAllCourses } from "@/lib/dashboard/fetch-courses";
import { filterCourses, normalizeCourseRow } from "@/lib/dashboard/aggregate";
import { AI_MODEL_ID } from "@/lib/ai/model";
import { AI_SYSTEM_PROMPT, buildAnalysisPrompt } from "@/lib/ai/prompt";

const RequestSchema = z.object({
  college: z.string().optional(),
  dept: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: "GOOGLE_GENERATIVE_AI_API_KEY 환경변수가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "잘못된 요청 형식입니다." },
        { status: 400 }
      );
    }

    const college = parsed.data.college?.trim() || undefined;
    const dept = parsed.data.dept?.trim() || undefined;

    const supabase = await createClient();
    const { rows, error } = await fetchAllCourses(supabase);
    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    const allCourses = rows.map((row, idx) => normalizeCourseRow(row, idx));
    const filtered = filterCourses(allCourses, college, dept);

    if (filtered.length === 0) {
      return NextResponse.json(
        { error: "선택한 범위에 해당하는 강좌 데이터가 0건입니다." },
        { status: 404 }
      );
    }

    const prompt = buildAnalysisPrompt(filtered, college, dept);

    const result = streamText({
      model: google(AI_MODEL_ID),
      system: AI_SYSTEM_PROMPT,
      prompt,
    });

    return result.toTextStreamResponse();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI 분석 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
