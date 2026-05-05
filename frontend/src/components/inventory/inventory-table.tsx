'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Package, ArrowUpDown, ChevronUp, ChevronDown, Warehouse } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LotRow } from './lot-row';
import { getAIRiskPrediction } from '@/data/inventory-mock';
import type { LotItem, InventoryFilters } from '@/types/inventory';

interface InventoryTableProps {
  lots: LotItem[];
  filters: InventoryFilters;
  onSuggestSale: (lot: LotItem) => void;
}

type SortField = 'lotNumber' | 'product' | 'productionDate' | 'expiryDate' | 'quantity' | 'status';
type SortDirection = 'asc' | 'desc';

const tableHeaders: { key: SortField; label: string; sortable: boolean }[] = [
  { key: 'lotNumber', label: 'Số Lô', sortable: true },
  { key: 'product', label: 'Sản Phẩm', sortable: true },
  { key: 'productionDate', label: 'Ngày Sản Xuất', sortable: true },
  { key: 'expiryDate', label: 'Ngày Hết Hạn', sortable: true },
  { key: 'quantity', label: 'Số Lượng', sortable: true },
  { key: 'status', label: 'Trạng Thái', sortable: true },
];

export function InventoryTable({ lots, filters, onSuggestSale }: InventoryTableProps) {
  const [sortField, setSortField] = React.useState<SortField>('expiryDate');
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Apply filters
  const filteredLots = React.useMemo(() => {
    return lots.filter((lot) => {
      // Search filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesSearch =
          lot.lotNumber.toLowerCase().includes(query) ||
          lot.product.toLowerCase().includes(query) ||
          lot.productCategory.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Stock level filter
      if (filters.stockLevels.length > 0 && !filters.stockLevels.includes(lot.status)) {
        return false;
      }

      // Expiry range filter
      const prediction = getAIRiskPrediction(lot);
      if (
        prediction.daysUntilExpiry < filters.expiryRange[0] ||
        prediction.daysUntilExpiry > filters.expiryRange[1]
      ) {
        return false;
      }

      return true;
    });
  }, [lots, filters]);

  // Apply sorting
  const sortedLots = React.useMemo(() => {
    return [...filteredLots].sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      switch (sortField) {
        case 'lotNumber':
          aVal = a.lotNumber;
          bVal = b.lotNumber;
          break;
        case 'product':
          aVal = a.product;
          bVal = b.product;
          break;
        case 'productionDate':
          aVal = new Date(a.productionDate).getTime();
          bVal = new Date(b.productionDate).getTime();
          break;
        case 'expiryDate':
          aVal = new Date(a.expiryDate).getTime();
          bVal = new Date(b.expiryDate).getTime();
          break;
        case 'quantity':
          aVal = a.quantity;
          bVal = b.quantity;
          break;
        case 'status':
          aVal = a.status;
          bVal = b.status;
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredLots, sortField, sortDirection]);

  // Precompute predictions
  const lotsWithPredictions = React.useMemo(() => {
    return sortedLots.map((lot) => ({
      lot,
      prediction: getAIRiskPrediction(lot),
    }));
  }, [sortedLots]);

  // Stats
  const stats = React.useMemo(() => {
    const criticalCount = lotsWithPredictions.filter((l) => l.prediction.riskLevel === 'critical').length;
    const highRiskCount = lotsWithPredictions.filter((l) => l.prediction.riskLevel === 'high').length;
    const totalQuantity = filteredLots.reduce((sum, l) => sum + l.quantity, 0);
    return { criticalCount, highRiskCount, totalQuantity };
  }, [lotsWithPredictions, filteredLots]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* Table Header Stats */}
      <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100/50 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Warehouse className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Inventory Lots</h3>
              <p className="text-sm text-slate-500">
                Đang hiển thị {filteredLots.length} của {lots.length} lots
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {stats.criticalCount > 0 && (
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-lg"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-sm font-medium text-red-700">{stats.criticalCount} Critical</span>
              </motion.div>
            )}
            {stats.highRiskCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-sm font-medium text-orange-700">{stats.highRiskCount} High Risk</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-600">
                <span className="font-semibold">{stats.totalQuantity.toLocaleString()}</span> total units
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-200">
              {tableHeaders.map((header) => (
                <th
                  key={header.key}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider',
                    header.sortable && 'cursor-pointer select-none hover:text-slate-700 transition-colors'
                  )}
                  onClick={() => header.sortable && handleSort(header.key)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{header.label}</span>
                    {header.sortable && (
                      <span className="flex flex-col">
                        {sortField === header.key ? (
                          sortDirection === 'asc' ? (
                            <ChevronUp className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-slate-300" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                AI Risk
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {lotsWithPredictions.length > 0 ? (
              lotsWithPredictions.map(({ lot, prediction }, index) => (
                <LotRow
                  key={lot.id}
                  lot={lot}
                  prediction={prediction}
                  onSuggestSale={onSuggestSale}
                  index={index}
                />
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Package className="w-12 h-12 text-slate-300" />
                    <div>
                      <p className="text-slate-600 font-medium">No lots found</p>
                      <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
