"use client";

import * as React from "react";
import { useCompletion } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import {
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { AI_MODEL_ID } from "@/lib/ai/model";

interface AiAnalysisPanelProps {
  college?: string;
  dept?: string;
}

function formatTarget(college?: string, dept?: string): string {
  if (college && dept) return `전체 > ${college} > ${dept}`;
  if (college) return `전체 > ${college}`;
  return "전체";
}

function sanitizeFilenamePart(part: string): string {
  return part.replace(/[\\/:*?"<>|\s]+/g, "_");
}

function getTodayYYYYMMDD(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export function AiAnalysisPanel({ college, dept }: AiAnalysisPanelProps) {
  const [open, setOpen] = React.useState(false);

  const {
    completion,
    setCompletion,
    complete,
    stop,
    isLoading,
    error,
  } = useCompletion({
    api: "/api/ai-analysis",
    streamProtocol: "text",
  });

  const targetLabel = formatTarget(college, dept);

  const runAnalysis = React.useCallback(() => {
    setCompletion("");
    void complete("", {
      body: {
        college: college || undefined,
        dept: dept || undefined,
      },
    });
  }, [college, dept, complete, setCompletion]);

  // 범위(college, dept)가 바뀌면 이전 결과 초기화
  React.useEffect(() => {
    setCompletion("");
  }, [college, dept, setCompletion]);

  // 사이드바 버튼에서 열기 이벤트 수신
  React.useEffect(() => {
    const handler = () => {
      setOpen(true);
      if (!isLoading && !completion) {
        runAnalysis();
      }
    };
    window.addEventListener("open-ai-analysis", handler);
    return () => window.removeEventListener("open-ai-analysis", handler);
  }, [isLoading, completion, runAnalysis]);

  const handleOpenClick = () => {
    setOpen(true);
    if (!isLoading && !completion) {
      runAnalysis();
    }
  };

  const handleDownloadMd = () => {
    if (!completion || isLoading) return;

    const nowStr = new Date().toLocaleString("ko-KR");
    const metaHeader = [
      "---",
      `분석 대상: ${targetLabel}`,
      `생성 일시: ${nowStr}`,
      `사용 모델: ${AI_MODEL_ID}`,
      "---",
      "",
    ].join("\n");

    const fullContent = `${metaHeader}${completion}`;
    const blob = new Blob([fullContent], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);

    const dateStr = getTodayYYYYMMDD();
    const scopePart = college
      ? dept
        ? `${sanitizeFilenamePart(college)}_${sanitizeFilenamePart(dept)}`
        : sanitizeFilenamePart(college)
      : "전체";
    const filename = `AI강의분석_2026-2_${scopePart}_${dateStr}.md`;

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success("다운로드되었습니다");
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenClick}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        <Sparkles className="size-3.5" />
        <span>AI 강의 분석</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            {/* 헤더 */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-blue-600" />
                  <h2 className="text-base font-semibold">AI 강의 현황 분석</h2>
                </div>
                <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                  분석 대상: <span className="font-medium text-zinc-800 dark:text-zinc-200">{targetLabel}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadMd}
                  disabled={!completion || isLoading}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <Download className="size-3.5" />
                  <span>MD 파일 다운로드</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  aria-label="닫기"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* 액션 바 */}
            <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-5 py-2.5 dark:border-zinc-800/80 dark:bg-zinc-900/40">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                {isLoading ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin text-blue-600" />
                    <span>Gemini가 강의 데이터를 분석하고 있습니다...</span>
                  </>
                ) : completion ? (
                  <span>분석이 완료되었습니다.</span>
                ) : (
                  <span>분석을 시작하려면 아래 버튼을 눌러주세요.</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isLoading ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100"
                  >
                    <Square className="size-3 fill-current" />
                    <span>중지</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={runAnalysis}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <RotateCcw className="size-3" />
                    <span>{completion ? "다시 분석" : "분석 시작"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 본문 */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  오류가 발생했습니다: {error.message}
                </div>
              )}

              {completion ? (
                <article className="prose prose-sm max-w-none text-zinc-800 dark:prose-invert dark:text-zinc-200 [&_h1]:mb-3 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:border-b [&_h2]:border-zinc-200 [&_h2]:pb-1 [&_h2]:text-sm [&_h2]:font-semibold [&_p]:my-2 [&_p]:leading-relaxed [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-100 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-zinc-200 [&_td]:px-2.5 [&_td]:py-1.5 dark:[&_th]:border-zinc-800 dark:[&_th]:bg-zinc-900 dark:[&_td]:border-zinc-800">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {completion}
                  </ReactMarkdown>
                </article>
              ) : (
                !isLoading &&
                !error && (
                  <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                    상단의 &quot;분석 시작&quot; 버튼을 누르면 AI 분석이 시작됩니다.
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
