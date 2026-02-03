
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
import { doc } from "firebase/firestore"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/hooks/use-translation"
import type { Category } from "@/lib/types"
import { Pencil, Trash2, Loader2 } from "lucide-react"
import { useCollection, WithId, deleteDocumentNonBlocking } from "@/firebase"
import { useFirestore, useMemoFirebase } from "@/firebase/provider"
import { collection } from "firebase/firestore"
import { CategoryFormDialog } from "./category-form-dialog"
import { DeleteConfirmationDialog } from "../../portfolio/components/delete-confirmation-dialog"

export function CategoriesTable() {
  const {t, lang} = useTranslation();
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState<WithId<Category> | null>(null);

  const firestore = useFirestore();
  
  const categoriesQuery = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);

  const { data: categories, isLoading } = useCollection<Category>(categoriesQuery);

  const handleEdit = (category: WithId<Category>) => {
    setSelectedCategory(category);
    setDialogOpen(true);
  };

  const handleDelete = (category: WithId<Category>) => {
    setSelectedCategory(category);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (selectedCategory && firestore) {
      const docRef = doc(firestore, "categories", selectedCategory.id);
      deleteDocumentNonBlocking(docRef);
      setDeleteDialogOpen(false);
      setSelectedCategory(null);
    }
  };


  const columns: ColumnDef<WithId<Category>>[] = [
    {
      accessorKey: "name",
      header: t('admin.categories.table.name'),
      cell: ({ row }) => <div>{row.original.name[lang]}</div>,
    },
    {
      accessorKey: "description",
      header: t('admin.categories.table.description'),
      cell: ({ row }) => <div className="truncate max-w-sm">{row.original.description[lang]}</div>,
    },
    {
      id: "actions",
      header: () => <div className="text-start">{t('admin.categories.table.actions')}</div>,
      cell: ({ row }) => {
        const category = row.original
        return (
          <div className="flex items-center justify-start">
            <Button variant="ghost" size="icon" onClick={() => handleEdit(category)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(category)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: categories ?? [],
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
      <CategoryFormDialog 
        isOpen={dialogOpen} 
        setIsOpen={setDialogOpen} 
        category={selectedCategory}
        onFinished={() => setSelectedCategory(null)}
      />
      <DeleteConfirmationDialog
        isOpen={deleteDialogOpen}
        setIsOpen={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title={t("admin.categories.delete_confirm_title")}
        description={t("admin.categories.delete_confirm_message")}
      />
    </>
  )
}
