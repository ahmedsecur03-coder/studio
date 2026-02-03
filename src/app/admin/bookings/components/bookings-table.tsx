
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
import { doc, orderBy, query, collection } from "firebase/firestore"
import { Loader2 } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useTranslation } from "@/hooks/use-translation"
import type { Booking } from "@/lib/types"
import { useCollection, WithId, updateDocumentNonBlocking, useUser } from "@/firebase"
import { useFirestore, useMemoFirebase } from "@/firebase/provider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

const bookingStatuses: Booking['status'][] = ['Pending', 'Contacted', 'Completed', 'Cancelled'];

export function BookingsTable() {
  const {t, lang} = useTranslation();
  const [sorting, setSorting] = React.useState<SortingState>([])
  const { user, isUserLoading: isUserAuthLoading } = useUser();

  const firestore = useFirestore();
  
  const bookingsQuery = useMemoFirebase(() => {
    if(isUserAuthLoading || !firestore || !user || user.email !== 'admin@gmail.com') return null;
    return query(collection(firestore, 'bookings'), orderBy('createdAt', 'desc'));
  }, [firestore, user, isUserAuthLoading]);

  const { data: bookings, isLoading } = useCollection<Booking>(bookingsQuery);

  const handleStatusChange = (bookingId: string, newStatus: Booking['status']) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'bookings', bookingId);
    updateDocumentNonBlocking(docRef, { status: newStatus });
  };

  const getStatusVariant = (status: Booking['status']) => {
    switch (status) {
        case 'Completed':
            return 'default';
        case 'Cancelled':
            return 'destructive';
        default:
            return 'secondary';
    }
  }

  const columns: ColumnDef<WithId<Booking>>[] = [
    {
      accessorKey: "audioWorkTitle",
      header: t('admin.bookings.table.work_title'),
      cell: ({ row }) => <div className="font-medium">{row.original.audioWorkTitle[lang]}</div>,
    },
    {
      accessorKey: "userEmail",
      header: t('admin.bookings.table.user_email'),
    },
    {
      accessorKey: "createdAt",
      header: t('admin.bookings.table.date'),
      cell: ({ row }) => <div className="text-muted-foreground">{new Date(row.original.createdAt).toLocaleDateString()}</div>,
    },
    {
      accessorKey: "status",
      header: () => <div className="text-start">{t('admin.bookings.table.status')}</div>,
      cell: ({ row }) => {
        return (
          <div className="flex justify-start">
            <Select
                defaultValue={row.original.status}
                onValueChange={(newStatus: Booking['status']) => handleStatusChange(row.original.id, newStatus)}
            >
                <SelectTrigger className="w-36">
                    <SelectValue>
                        <Badge variant={getStatusVariant(row.original.status)}>{row.original.status}</Badge>
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {bookingStatuses.map(status => (
                        <SelectItem key={status} value={status}>
                           <Badge variant={getStatusVariant(status)}>{status}</Badge>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: bookings ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  })

  return (
    <>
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
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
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
    </>
  )
}
