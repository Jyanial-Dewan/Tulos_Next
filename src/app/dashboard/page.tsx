"use client";

import * as React from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Layers, Package, ShoppingCart, Tag } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Spinner } from "@/components/ui/spinner";
import { loadData } from "@/utility/httpRequest";
import { endpoints } from "@/variables/variables";

interface SalesPoint {
  date: string;
  sales: number;
}

interface DashboardData {
  totalProducts: number;
  totalOrders: number;
  totalCatalogs: number;
  totalBrands: number;
  sales: SalesPoint[];
}

const chartConfig = {
  sales: {
    label: "Sales",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

const Dashboard = () => {
  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchDashboard = async () => {
      const res = await loadData({
        url: endpoints.Dashboard,
        setLoading: setIsLoading,
      });

      if (res?.data) {
        setDashboard(res.data);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? 0,
      description: "View and manage all products",
      href: "/manage-products",
      icon: Package,
      cardClass: "bg-blue-50/70 dark:bg-blue-950/20",
      barClass: "bg-blue-500",
      iconClass:
        "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300",
    },
    {
      title: "Total Orders",
      value: dashboard?.totalOrders ?? 0,
      description: "View all customer orders",
      href: "/orders",
      icon: ShoppingCart,
      cardClass: "bg-emerald-50/70 dark:bg-emerald-950/20",
      barClass: "bg-emerald-500",
      iconClass:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300",
    },
    {
      title: "Total Catalogs",
      value: dashboard?.totalCatalogs ?? 0,
      description: "Manage all catalog entries",
      href: "/manage-catalogs",
      icon: Layers,
      cardClass: "bg-amber-50/70 dark:bg-amber-950/20",
      barClass: "bg-amber-500",
      iconClass:
        "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300",
    },
    {
      title: "Total Brands",
      value: dashboard?.totalBrands ?? 0,
      description: "Manage all brands",
      href: "/manage-catalogs",
      icon: Tag,
      cardClass: "bg-violet-50/70 dark:bg-violet-950/20",
      barClass: "bg-violet-500",
      iconClass:
        "bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-300",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your store performance.
        </p>
      </div>

      {/* Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card
              className={`relative h-full overflow-hidden ring-1 transition-shadow hover:shadow-md ${card.cardClass}`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 ${card.barClass}`}
              />
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  {card.title}
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${card.iconClass}`}
                  >
                    <card.icon className="h-4 w-4" />
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Spinner />
                ) : (
                  <p className="text-3xl font-bold">{card.value}</p>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {card.description}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Sales Graph */}
      <Card>
        <CardHeader>
          <CardTitle>Sales - Last 7 Days</CardTitle>
          <CardDescription>Daily sales totals from orders.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-[300px] items-center justify-center">
              <Spinner />
            </div>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[300px] w-full"
            >
              <BarChart accessibilityLayer data={dashboard?.sales ?? []}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={formatDay}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => `$${value}`}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => formatDay(String(value))}
                      indicator="dot"
                    />
                  }
                />
                <Bar
                  dataKey="sales"
                  fill="var(--color-sales)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
