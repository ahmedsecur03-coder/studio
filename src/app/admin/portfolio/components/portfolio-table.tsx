"use client"

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
  getSortedRowModel,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { audioWorks } from "@/lib/data"
import { useTranslation } from "@/hooks/use-translation"
import type { AudioWork } from "@/lib/types"
import { Pencil, Trash2 } from "lucide-react"

export function PortfolioTable() {
    const {t, lang} = useTranslation();
    const [sorting, setSorting] = React.useState<SortingState>([])

    const columns: ColumnDef<AudioWork>[] = [
      {
        accessorKey: "title",
        header: t('admin.portfolio.table.title'),
        cell: ({ row }) => <div>{row.original.title[lang]}</div>,
      },
      {
        accessorKey: "category",
        header: t('admin.portfolio.table.category'),
        cell: ({ row }) => <div>{t(`portfolio.filter.${row.original.category.toLowerCase()}` as any)}</div>,
      },
      {
        accessorKey: "language",
        header: t('admin.portfolio.table.language'),
      },
      {
        id: "actions",
        header: () => <div className="text-right">{t('admin.portfolio.table.actions')}</div>,
        cell: ({ row }) => {
          const work = row.original
          return (
            <div className="text-right">
              <Button variant="ghost" size="icon" onClick={() => alert(`Editing: ${work.title[lang]}`)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => alert(`Deleting: ${work.title[lang]}`)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        },
      },
    ]

  const table = useReactTable({
    data: audioWorks,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  })

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
