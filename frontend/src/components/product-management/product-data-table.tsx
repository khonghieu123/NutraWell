'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { ChevronDown, ChevronUp, ArrowUpDown, ImageIcon, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn, formatVND } from '@/lib/utils';
import { ProductManagement } from '@/types/product-management';
import { useProductManagementStore, useFilteredProducts } from '@/store/product-management-store';
import { Checkbox } from '@/components/ui/checkbox';
import { ProductDetailPanel } from './product-detail-panel';
import { TableSkeleton } from './table-skeleton';

function getStockColor(stock: number): string {
  if (stock === 0) return 'text-red-400';
  if (stock < 20) return 'text-amber-600';
  return 'text-emerald-400';
}

const columns: ColumnDef<ProductManagement>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
    size: 40,
  },
  {
    accessorKey: 'thumbnailUrl',
    header: 'Ảnh',
    cell: ({ row }) => (
      <div
        className="w-12 h-12 rounded-lg overflow-hidden bg-white/5 flex items-center justify-center hover:scale-110 transition-transform"
      >
        {row.original.thumbnailUrl ? (
          <img
            src={row.original.thumbnailUrl}
            alt={row.original.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <ImageIcon className="w-5 h-5 text-slate-400" />
        )}
      </div>
    ),
    size: 60,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-emerald-400 transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Tên sản phẩm
        {column.getIsSorted() === 'asc' ? (
          <ChevronUp className="w-4 h-4" />
        ) : column.getIsSorted() === 'desc' ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ArrowUpDown className="w-4 h-4 opacity-50" />
        )}
      </button>
    ),
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-white truncate max-w-[250px]">
          {row.original.name}
        </p>
        <p className="text-xs text-slate-400">ID: {row.original.id}</p>
      </div>
    ),
    size: 250,
  },
  {
    accessorKey: 'categoryName',
    header: 'Danh mục',
    cell: ({ row }) => (
      <span className="text-sm text-slate-300">{row.original.categoryName}</span>
    ),
    size: 140,
  },
  {
    accessorKey: 'price',
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-emerald-400 transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Giá
        {column.getIsSorted() === 'asc' ? (
          <ChevronUp className="w-4 h-4" />
        ) : column.getIsSorted() === 'desc' ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ArrowUpDown className="w-4 h-4 opacity-50" />
        )}
      </button>
    ),
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-white">{formatVND(row.original.price)}</p>
        {row.original.originalPrice && row.original.originalPrice > row.original.price && (
          <p className="text-xs text-slate-400 line-through">{formatVND(row.original.originalPrice)}</p>
        )}
      </div>
    ),
    size: 120,
  },
  {
    accessorKey: 'stock',
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-emerald-400 transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Kho
        {column.getIsSorted() === 'asc' ? (
          <ChevronUp className="w-4 h-4" />
        ) : column.getIsSorted() === 'desc' ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ArrowUpDown className="w-4 h-4 opacity-50" />
        )}
      </button>
    ),
    cell: ({ row }) => (
      <span className={cn('font-medium', getStockColor(row.original.stock))}>
        {row.original.stock}
      </span>
    ),
    size: 80,
  },
  {
    accessorKey: 'aiScore',
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-emerald-400 transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        AI Score
        {column.getIsSorted() === 'asc' ? (
          <ChevronUp className="w-4 h-4" />
        ) : column.getIsSorted() === 'desc' ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ArrowUpDown className="w-4 h-4 opacity-50" />
        )}
      </button>
    ),
    cell: ({ row }) => {
      const score = row.original.aiScore;
      const color = score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-600' : 'text-red-400';
      return <span className={cn('font-semibold', color)}>{score.toFixed(0)}</span>;
    },
    size: 90,
  },
  {
    id: 'expand',
    header: '',
    cell: () => null,
    size: 40,
  },
];

export function ProductDataTable() {
  const { paginated, totalItems, totalPages, startIndex, endIndex } = useFilteredProducts();
  const {
    selectedProducts,
    toggleSelectProduct,
    toggleSelectAll,
    expandedProduct,
    setExpandedProduct,
    isLoading,
    currentPage,
    itemsPerPage,
    setPage,
    setItemsPerPage,
  } = useProductManagementStore();

  const [sorting, setSorting] = React.useState<SortingState>([]);

  // Memoize the rowSelection object to prevent unnecessary re-renders
  const rowSelection = React.useMemo(() => {
    return selectedProducts.reduce(
      (acc, id) => ({ ...acc, [String(id)]: true }),
      {} as Record<string, boolean>
    );
  }, [selectedProducts]);

  const table = useReactTable({
    data: paginated,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    initialState: {
      pagination: {
        pageSize: 50,
      },
    },
    state: {
      sorting,
      rowSelection,
    },
    getRowId: (row) => String(row.id),
    onRowSelectionChange: (updater) => {
      if (typeof updater === 'function') {
        const next = updater(rowSelection);
        const nextIds = Object.keys(next).filter((id) => next[id]).map(Number);

        if (nextIds.length === paginated.length) {
          toggleSelectAll();
        } else if (nextIds.length === 0) {
          toggleSelectAll();
        } else {
          const added = nextIds.find((id) => !selectedProducts.includes(id));
          const removed = selectedProducts.find((id) => !nextIds.includes(id));
          if (added) toggleSelectProduct(added);
          if (removed) toggleSelectProduct(removed);
        }
      }
    },
  });

  if (isLoading) {
    return <TableSkeleton rows={5} columns={7} />;
  }

  return (
    <div className="w-full overflow-hidden rounded-lg border border-white/10 bg-slate-900/50 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-800/50 border-b border-white/10">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <p className="text-slate-400">Không tìm thấy sản phẩm</p>
                  <p className="text-sm text-slate-400 mt-1">Thử thay đổi bộ lọc</p>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => {
                const isExpanded = expandedProduct === row.original.id;

                return (
                  <React.Fragment key={row.id}>
                    <tr
                      className={cn(
                        'group border-b border-white/5 cursor-pointer transition-colors duration-200',
                        isExpanded
                          ? 'bg-primary/5'
                          : 'hover:bg-slate-800/50',
                        row.getIsSelected() && 'bg-primary/5'
                      )}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest('label')) return;
                        setExpandedProduct(isExpanded ? null : row.original.id);
                      }}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className="px-4 py-4"
                          onClick={(e) => {
                            if (cell.column.id === 'select') {
                              e.stopPropagation();
                            }
                          }}
                        >
                          {cell.column.id === 'expand' ? (
                            <div
                              className={cn(
                                'transition-transform duration-200',
                                isExpanded && 'rotate-180'
                              )}
                            >
                              <ChevronDown className="w-5 h-5 text-slate-400" />
                            </div>
                          ) : (
                            flexRender(cell.column.columnDef.cell, cell.getContext())
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Expandable Detail Panel */}
                    <tr>
                      <td colSpan={columns.length} className="p-0">
                        <ProductDetailPanel
                          product={row.original}
                          isExpanded={isExpanded}
                          onToggle={() => setExpandedProduct(isExpanded ? null : row.original.id)}
                        />
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-white/10 bg-slate-900/50">
        <div className="text-sm text-slate-400">
          Hiển thị {startIndex}–{endIndex} / {totalItems} sản phẩm
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <p className="text-sm text-slate-400">Mỗi trang:</p>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
              }}
              className="p-1 border border-white/10 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {[10, 20, 30, 50].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>
          <p className="text-sm text-slate-400">
            Trang {currentPage} / {totalPages || 1}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={currentPage === 1}
              className="p-1 rounded hover:bg-white/5 disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded hover:bg-white/5 disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              className="p-1 rounded hover:bg-white/5 disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={currentPage >= totalPages}
              className="p-1 rounded hover:bg-white/5 disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
