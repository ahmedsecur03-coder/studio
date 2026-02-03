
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
import type { AudioWork, Category } from "@/lib/types"
import { Pencil, Trash2, Bot, Loader2 } from "lucide-react"
import { useCollection, WithId, deleteDocumentNonBlocking } from "@/firebase"
import { useFirestore, useMemoFirebase } from "@/firebase/provider"
import { collection } from "firebase/firestore"
import { PortfolioFormDialog } from "./portfolio-form-dialog"
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog"
import { ViewScriptDialog } from "./view-script-dialog"

export function PortfolioTable() {
  const {t, lang} = useTranslation();
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedWork, setSelectedWork] = React.useState<WithId<AudioWork> | null>(null);
  const [scriptDialogOpen, setScriptDialogOpen] = React.useState(false);
  const [selectedScriptId, setSelectedScriptId] = React.useState<string | null>(null);

  const firestore = useFirestore();
  
  const audioWorksQuery = useMemoFirebase(() => {
    if(!firestore) return null;
    return collection(firestore, 'audio_files');
  }, [firestore]);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'categories');
  }, [firestore]);

  const { data: audioWorks, isLoading: isLoadingWorks } = useCollection<AudioWork>(audioWorksQuery);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const isLoading = isLoadingWorks || isLoadingCategories;

  const handleEdit = (work: WithId<AudioWork>) => {
    setSelectedWork(work);
    setDialogOpen(true);
  };

  const handleDelete = (work: WithId<AudioWork>) => {
    setSelectedWork(work);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (selectedWork && firestore) {
      const docRef = doc(firestore, "audio_files", selectedWork.id);
      deleteDocumentNonBlocking(docRef);
      setDeleteDialogOpen(false);
      setSelectedWork(null);
    }
  };

  const handleViewScript = (scriptId: string) => {
    setSelectedScriptId(scriptId);
    setScriptDialogOpen(true);
  };


  const columns: ColumnDef<WithId<AudioWork>>[] = [
    {
      accessorKey: "title",
      header: t('admin.portfolio.table.title'),
      cell: ({ row }) => <div>{row.original.title[lang]}</div>,
    },
    {
      accessorKey: "category",
      header: t('admin.portfolio.table.category'),
      cell: ({ row }) => {
        const category = categories?.find(c => c.id === row.original.category);
        return <div>{category ? category.name[lang] : row.original.category}</div>;
      },
    },
    {
      accessorKey: "language",
      header: t('admin.portfolio.table.language'),
    },
    {
      id: "actions",
      header: () => <div className="text-start">{t('admin.portfolio.table.actions')}</div>,
      cell: ({ row }) => {
        const work = row.original
        return (
          <div className="flex items-center justify-start">
            {work.aiGeneratedScriptId && (
                <Button variant="ghost" size="icon" title={t('admin.portfolio.view_ai_script')} onClick={() => handleViewScript(work.aiGeneratedScriptId!)}>
                    <Bot className="h-4 w-4" />
                </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => handleEdit(work)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(work)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: audioWorks ?? [],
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
      <PortfolioFormDialog 
        isOpen={dialogOpen} 
        setIsOpen={setDialogOpen} 
        work={selectedWork}
        onFinished={() => setSelectedWork(null)}
      />
      <DeleteConfirmationDialog
        isOpen={deleteDialogOpen}
        setIsOpen={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title={t("admin.portfolio.delete_confirm_title")}
        description={t("admin.portfolio.delete_confirm_message")}
      />
       <ViewScriptDialog 
        isOpen={scriptDialogOpen}
        setIsOpen={setScriptDialogOpen}
        scriptId={selectedScriptId}
      />
    </>
  )
}
