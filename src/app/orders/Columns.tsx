import { Column, ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";

export interface IOrder {
  order_id: number;
  customer_id: number;
  customer_name?: string | null;
  total_amount: string;
  payment_status: string;
  payment_method?: string | null;
  delivery_address?: string | null;
  notes?: string | null;
  created_at?: string | null;
  order_items?: unknown;
}

const SortableHeader = ({
  column,
  label,
}: {
  column: Column<IOrder, unknown>;
  label: string;
}) => (
  <div
    className="min-w-max cursor-pointer"
    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
  >
    {label}
    <ArrowUpDown className="ml-2 h-4 w-4 cursor-pointer inline-block" />
  </div>
);

export const getColumns = (): ColumnDef<IOrder>[] => [
  {
    accessorKey: "order_id",
    size: 90,
    header: ({ column }) => (
      <SortableHeader column={column} label="Order ID" />
    ),
    cell: ({ row }) => <div className="p-1">{row.getValue("order_id")}</div>,
  },
  {
    accessorKey: "customer_name",
    enableResizing: true,
    header: ({ column }) => (
      <SortableHeader column={column} label="Customer" />
    ),
    cell: ({ row }) => (
      <div className="p-1">{row.getValue("customer_name") || "-"}</div>
    ),
  },
  {
    accessorKey: "total_amount",
    size: 100,
    header: ({ column }) => <SortableHeader column={column} label="Total" />,
    cell: ({ row }) => (
      <div className="p-1">
        ${Number(row.getValue("total_amount")).toFixed(2)}
      </div>
    ),
  },
  {
    accessorKey: "payment_status",
    size: 130,
    header: ({ column }) => (
      <SortableHeader column={column} label="Payment Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("payment_status") as string | null;

      return (
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            status?.toUpperCase() === "PAID"
              ? "bg-green-100 text-green-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {status || "-"}
        </span>
      );
    },
  },
  {
    accessorKey: "payment_method",
    size: 130,
    header: ({ column }) => (
      <SortableHeader column={column} label="Payment Method" />
    ),
    cell: ({ row }) => (
      <div className="p-1">{row.getValue("payment_method") || "-"}</div>
    ),
  },
  {
    id: "items",
    accessorFn: (row) =>
      Array.isArray(row.order_items) ? row.order_items.length : 0,
    size: 80,
    header: ({ column }) => <SortableHeader column={column} label="Items" />,
    cell: ({ row }) => <div className="p-1">{row.getValue("items")}</div>,
  },
  {
    accessorKey: "created_at",
    size: 170,
    sortingFn: (rowA, rowB, columnId) => {
      const a = new Date(rowA.getValue(columnId) ?? 0).getTime();
      const b = new Date(rowB.getValue(columnId) ?? 0).getTime();

      return a - b;
    },
    header: ({ column }) => <SortableHeader column={column} label="Date" />,
    cell: ({ row }) => {
      const value = row.getValue("created_at") as string | null;

      return (
        <div className="p-1">
          {value ? new Date(value).toLocaleString() : "-"}
        </div>
      );
    },
  },
];
