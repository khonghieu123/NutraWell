'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from '@tanstack/react-table';
import { ArrowUpDown, Eye, Printer, Search, Sparkles, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order } from '@/types/order-management';
import { RiskScoreIndicator } from './risk-score-indicator';
import { StatusDropdown } from './status-dropdown';

interface OrderTableProps {
  orders: Order[];
  onOrderSelect: (order: Order) => void;
  onStatusChange: (orderId: string, status: Order['status']) => void;
  onPrintOrder: (order: Order) => void;
}

const columnHelper = createColumnHelper<Order>();

export function OrderTable({
  orders,
  onOrderSelect,
  onStatusChange,
  onPrintOrder,
}: OrderTableProps): React.JSX.Element {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  const filteredOrders = orders.filter(order => {
    if (riskFilter !== 'all' && order.riskLevel !== riskFilter) {
      return false;
    }
    return true;
  });

  const columns = [
    columnHelper.accessor('id', {
      header: ({ column }) => (
        <button
          className="flex items-center gap-1 font-semibold hover:text-cyan-400 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Order ID
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>
      ),
      cell: info => (
        <span className="font-medium text-cyan-400">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor('customer.name', {
      header: ({ column }) => (
        <button
          className="flex items-center gap-1 font-semibold hover:text-cyan-400 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Customer
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>
      ),
      cell: info => (
        <div>
          <p className="font-medium">{info.getValue()}</p>
          <p className="text-xs text-text-muted">{info.row.original.customer.email}</p>
        </div>
      ),
    }),
    columnHelper.accessor('total', {
      header: ({ column }) => (
        <button
          className="flex items-center gap-1 font-semibold hover:text-cyan-400 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Total
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>
      ),
      cell: info => (
        <span className="font-semibold">
          {new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(info.getValue())}
        </span>
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Trạng Thái',
      cell: info => (
        <StatusDropdown
          currentStatus={info.getValue()}
          orderId={info.row.original.id}
          onStatusChange={onStatusChange}
        />
      ),
    }),
    columnHelper.accessor('riskScore', {
      header: ({ column }) => (
        <button
          className="flex items-center gap-1 font-semibold hover:text-cyan-400 transition-colors"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Risk Score (AI)
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>
      ),
      cell: info => (
        <RiskScoreIndicator
          score={info.getValue()}
          level={info.row.original.riskLevel}
          factors={info.row.original.riskFactors}
        />
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Thao Tác',
      cell: info => (
        <div className="flex items-center gap-2">
          <motion.button
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
            onClick={() => onOrderSelect(info.row.original)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="View Details"
          >
            <Eye className="w-4 h-4 text-text-muted" />
          </motion.button>
          <motion.button
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
            onClick={() => onPrintOrder(info.row.original)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Print Invoice"
          >
            <Printer className="w-4 h-4 text-text-muted" />
          </motion.button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: filteredOrders,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search orders..."
            value={globalFilter}
            onChange={e => setGlobalFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-white/10 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <span className="text-sm text-text-muted">Risk:</span>
          {(['all', 'low', 'medium', 'high'] as const).map(level => (
            <motion.button
              key={level}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                riskFilter === level
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-text-muted hover:bg-slate-200'
              )}
              onClick={() => setRiskFilter(level)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {level === 'all' ? 'All' : level.charAt(0).toUpperCase() + level.slice(1)}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/50 rounded-xl border border-white/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-white/10">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-sm text-text-muted"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {table.getRowModel().rows.map((row, idx) => (
                  <motion.tr
                    key={row.id}
                    className={cn(
                      'border-b border-white/5 hover:bg-slate-800/50 transition-colors cursor-pointer',
                      row.original.riskLevel === 'high' && 'bg-red-50/30'
                    )}
                    onClick={() => onOrderSelect(row.original)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: idx * 0.02 }}
                    layout
                  >
                    {row.getVisibleCells().map(cell => (
                      <td
                        key={cell.id}
                        className="px-4 py-4 text-sm"
                        onClick={e => {
                          // Prevent row click when clicking on actions or dropdown
                          if (
                            cell.column.id === 'actions' ||
                            cell.column.id === 'status'
                          ) {
                            e.stopPropagation();
                          }
                        }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-3 bg-slate-800/50 border-t border-white/10 flex items-center justify-between">
          <p className="text-sm text-text-muted">
            Đang hiển thị {table.getRowModel().rows.length} của {orders.length} orders
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-text-muted">Low Risk</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-text-muted">Medium</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-text-muted">Rủi Ro Cao</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
