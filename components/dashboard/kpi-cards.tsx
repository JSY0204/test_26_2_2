import { BookOpen, Users, Percent, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { KpiSummary } from "@/lib/dashboard/aggregate";

export function KpiCards({ kpis }: { kpis: KpiSummary }) {
  const items = [
    {
      title: "총 강좌 수",
      value: `${kpis.totalCourses.toLocaleString("ko-KR")}개`,
      sub: "필터 기준 개설 강좌",
      icon: BookOpen,
    },
    {
      title: "총 수강인원",
      value: `${kpis.totalEnrolled.toLocaleString("ko-KR")}명`,
      sub: "수강인원 합계",
      icon: Users,
    },
    {
      title: "평균 수강률",
      value: `${kpis.avgFillRate.toFixed(1)}%`,
      sub: "정원 0인 강좌 제외",
      icon: Percent,
    },
    {
      title: "원어 강의 비율",
      value: `${kpis.foreignRate.toFixed(1)}%`,
      sub: "전체 강좌 대비 원어강의",
      icon: Globe,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {item.title}
              </CardTitle>
              <Icon className="size-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {item.value}
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {item.sub}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
