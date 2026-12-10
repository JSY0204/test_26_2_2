"use client";

import * as React from "react";
import { X, BookOpen, GraduationCap } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import requiredLiberalData from "@/lib/data/required-liberal.json";
import { resolveHandbookDept } from "@/lib/data/dept-alias";
import type { CourseRecord } from "@/lib/dashboard/aggregate";
import { cn } from "@/lib/utils";

interface LiberalCourse {
  과목명: string;
  학점: number;
  시수: number;
  이수학년: number;
  이수학기: string;
  대상학번: string;
  비고: string;
}

export interface MajorCourseItem extends CourseRecord {
  gradeNum: number; // 1~4 (0이면 전학년/미지정)
}

interface GradeGuideProps {
  dept?: string;
  majorCourses: MajorCourseItem[];
  allDeptCourses: CourseRecord[];
}

export function GradeGuide({
  dept,
  majorCourses,
  allDeptCourses,
}: GradeGuideProps) {
  const [selectedCourse, setSelectedCourse] = React.useState<{
    title: string;
    subtitle?: string;
    matches: CourseRecord[];
  } | null>(null);

  if (!dept) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <GraduationCap className="mb-3 size-8 text-zinc-300" />
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            학과를 선택하면 학년별 이수 안내를 볼 수 있습니다
          </p>
        </CardContent>
      </Card>
    );
  }

  const handbookDept = resolveHandbookDept(dept);
  const liberalMap = requiredLiberalData as Record<string, LiberalCourse[]>;
  const liberalList = liberalMap[handbookDept] ?? [];

  const grades = [1, 2, 3, 4];

  const openCourseDialog = (title: string, subtitle?: string) => {
    const normalized = title.replace(/\s+/g, "").toLowerCase();
    const matches = allDeptCourses.filter((c) =>
      c.name.replace(/\s+/g, "").toLowerCase().includes(normalized)
    );
    setSelectedCourse({ title, subtitle, matches });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {grades.map((grade) => {
          const gradeLiberal = liberalList.filter((l) => l.이수학년 === grade);
          const gradeMajor = majorCourses.filter((m) => m.gradeNum === grade);

          return (
            <Card key={grade}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <span>{grade}학년</span>
                  <Badge variant="outline" className="text-[11px]">
                    교양 {gradeLiberal.length} · 전공 {gradeMajor.length}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {dept} {grade}학년 권장 이수 안내
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 구역 1: 필수 교양 */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <BookOpen className="size-3.5 text-blue-600" />
                    <span>필수 교양</span>
                  </div>
                  {gradeLiberal.length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      해당 학년에 편성된 필수 교양이 없습니다.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {gradeLiberal.map((item, idx) => {
                        const isSecondSem = item.이수학기.endsWith("-2");
                        return (
                          <button
                            key={`${item.과목명}-${idx}`}
                            type="button"
                            onClick={() =>
                              openCourseDialog(
                                item.과목명,
                                `${item.학점}학점(${item.시수}시수) · ${item.이수학기}${
                                  item.비고 ? ` · ${item.비고}` : ""
                                }`
                              )
                            }
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900",
                              isSecondSem
                                ? "border-blue-200 bg-blue-50/50 dark:border-blue-900/60 dark:bg-blue-950/20"
                                : "border-zinc-200 dark:border-zinc-800"
                            )}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                                <span className="truncate">{item.과목명}</span>
                                {isSecondSem && (
                                  <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    이번 학기
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] text-zinc-500">
                                {item.학점}학점({item.시수}시수) · {item.대상학번}
                                {item.비고 ? ` · ${item.비고}` : ""}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <Badge variant="outline" className="text-[10px]">
                                {item.이수학기}
                              </Badge>
                              <Badge variant="default" className="text-[10px]">
                                필수
                              </Badge>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 구역 2: 2026-2학기 개설 전공 과목 */}
                <div className="space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    <GraduationCap className="size-3.5 text-emerald-600" />
                    <span>2026-2학기 개설 전공 과목</span>
                  </div>
                  {gradeMajor.length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      이번 학기에 개설된 전공기초·전공핵심 과목이 없습니다.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {gradeMajor.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            setSelectedCourse({
                              title: c.name,
                              subtitle: `${c.category} · ${c.credits}학점`,
                              matches: [c],
                            })
                          }
                          className="flex w-full items-center justify-between rounded-lg border border-emerald-200/70 bg-emerald-50/30 px-3 py-2 text-left text-xs transition-colors hover:bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                              {c.name}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                              {c.professor || "교수 미정"} · {c.credits}학점
                            </p>
                          </div>
                          <Badge variant="secondary" className="shrink-0 text-[10px]">
                            {c.category}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        필수 교양은 2026학년도 2학기 수강신청편람 기준이며, 전공필수 과목은 학과 교육과정표를 확인하세요.
      </p>

      {/* 상세 강좌 정보 Dialog */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSelectedCourse(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
              <div>
                <h3 className="text-base font-semibold">{selectedCourse.title}</h3>
                {selectedCourse.subtitle && (
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {selectedCourse.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                aria-label="닫기"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[320px] space-y-2.5 overflow-y-auto">
              {selectedCourse.matches.length === 0 ? (
                <p className="py-4 text-center text-xs text-zinc-500">
                  이번 학기 개설 강좌 시간표에서 일치하는 분반 정보를 찾지 못했습니다.
                </p>
              ) : (
                selectedCourse.matches.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-zinc-200 p-3 text-xs dark:border-zinc-800"
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span>담당교수: {m.professor || "미정"}</span>
                      <Badge variant="outline">
                        {m.enrolled.toLocaleString("ko-KR")} /{" "}
                        {m.capacity.toLocaleString("ko-KR")}명
                      </Badge>
                    </div>
                    <p className="mt-1 text-zinc-500">
                      요일/시간: {m.scheduleRaw || "시간표 미지정"}
                    </p>
                    <p className="mt-0.5 text-zinc-500">
                      수업방법: {m.method} · {m.credits}학점
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
