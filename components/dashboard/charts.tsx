"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  CategoryStat,
  ShareStat,
  ProfessorStat,
  DayStat,
  PeriodStat,
} from "@/lib/dashboard/aggregate";

const PALETTE = [
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#14b8a6",
];

function formatNumber(n: number) {
  return n.toLocaleString("ko-KR");
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: { percent?: number; unit?: string };
  }>;
  label?: string;
  unit?: string;
  isShare?: boolean;
}

function ChartTooltip({
  active,
  payload,
  label,
  unit = "개",
  isShare = false,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-md dark:border-zinc-800 dark:bg-zinc-950">
      {label && <p className="mb-1 font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>}
      {payload.map((entry, idx) => {
        const val = typeof entry.value === "number" ? entry.value : 0;
        const pct = entry.payload?.percent;
        return (
          <div key={idx} className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <span
              className="inline-block size-2 rounded-full"
              style={{ backgroundColor: entry.color ?? PALETTE[0] }}
            />
            <span>{entry.name}:</span>
            <span className="font-semibold text-zinc-950 dark:text-zinc-50">
              {formatNumber(val)}
              {unit}
              {isShare && pct !== undefined ? ` (${pct.toFixed(1)}%)` : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardCharts({
  categoryStats,
  methodStats,
  creditStats,
  topProfessors,
  dayStats,
  periodStats,
}: {
  categoryStats: CategoryStat[];
  methodStats: ShareStat[];
  creditStats: ShareStat[];
  topProfessors: ProfessorStat[];
  dayStats: DayStat[];
  periodStats: PeriodStat[];
}) {
  return (
    <div className="space-y-6">
      {/* 3. 이수구분 분석 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>이수구분별 강좌 수</CardTitle>
            <CardDescription>이수구분 기준 개설 강좌 분포</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatNumber} tick={{ fontSize: 12 }} />
                <Tooltip content={<ChartTooltip unit="개" />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="count"
                  name="강좌 수"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
                  activeBar={{ fill: "#1d4ed8" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>이수구분별 평균 수강인원</CardTitle>
            <CardDescription>이수구분별 강좌당 평균 수강인원</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatNumber} tick={{ fontSize: 12 }} />
                <Tooltip content={<ChartTooltip unit="명" />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="avgEnrolled"
                  name="평균 수강인원"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  activeBar={{ fill: "#0284c7" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 4. 구성 비율 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>수업방법 유형 분포</CardTitle>
            <CardDescription>대면/비대면/이론 등 수업유형 비율</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={methodStats}
                  dataKey="value"
                  nameKey="name"
                  cx="38%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={2}
                >
                  {methodStats.map((_, idx) => (
                    <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip unit="개" isShare />} />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  wrapperStyle={{ fontSize: 12, lineHeight: "20px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>학점 구성 비율</CardTitle>
            <CardDescription>1·2·3학점 등 학점별 강좌 비중</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={creditStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {creditStats.map((_, idx) => (
                    <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip unit="개" isShare />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 5. 교수·시간 분석 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>담당 교수별 강좌 수 Top 8</CardTitle>
            <CardDescription>교수명 미입력 강좌 제외</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topProfessors}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e4e4e7" />
                <XAxis type="number" tickFormatter={formatNumber} tick={{ fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="professor"
                  width={72}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<ChartTooltip unit="개" />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="count"
                  name="강좌 수"
                  fill="#10b981"
                  radius={[0, 4, 4, 0]}
                  activeBar={{ fill: "#059669" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>요일별 수업 강좌 수</CardTitle>
            <CardDescription>월~토 요일별 개설 현황</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayStats} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatNumber} tick={{ fontSize: 12 }} />
                <Tooltip content={<ChartTooltip unit="개" />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="count"
                  name="강좌 수"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                  activeBar={{ fill: "#7c3aed" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>수업 시간(교시)별 강좌 수</CardTitle>
            <CardDescription>교시 순서별 수업 분포</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={periodStats} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatNumber} tick={{ fontSize: 12 }} />
                <Tooltip content={<ChartTooltip unit="개" />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="강좌 수"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
