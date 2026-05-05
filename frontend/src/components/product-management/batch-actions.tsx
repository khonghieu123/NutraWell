'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProductManagementStore } from '@/store/product-management-store';
import { Button } from '@/components/ui/button';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  variant?: 'danger' | 'warning';
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Xác nhận',
  variant = 'danger',
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={onClose}
        />
      )}
      {isOpen && (
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-slate-900/50 rounded-xl shadow-xl p-6"
        >
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'p-3 rounded-full',
                  variant === 'danger' ? 'bg-red-500/20' : 'bg-amber-100'
                )}
              >
                <AlertTriangle
                  className={cn(
                    'w-6 h-6',
                    variant === 'danger' ? 'text-red-400' : 'text-amber-600'
                  )}
                />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="text-sm text-slate-400 mt-1">{description}</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-white/5 transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="ghost" onClick={onClose}>
                Hủy
              </Button>
              <Button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={cn(
                  variant === 'danger' && 'bg-red-600 hover:bg-red-700'
                )}
              >
                {confirmText}
              </Button>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
}

// BatchUpdateModal kept as placeholder export for index.ts compatibility
export function BatchUpdateModal(_props: { isOpen: boolean; onClose: () => void; selectedCount?: number }) {
  return null;
}

export function BatchActionsBar() {
  const { selectedProducts, clearSelection, deleteProducts } = useProductManagementStore();
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);

  if (selectedProducts.length === 0) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
      >
        <div className="flex items-center gap-4 px-6 py-3 bg-slate-900 rounded-full shadow-xl">
          <span className="text-sm text-white">
            <span className="font-semibold">{selectedProducts.length}</span> đã chọn
          </span>

          <div className="w-px h-6 bg-slate-700" />

          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-4 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-full text-sm font-medium transition-all hover:scale-105 active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            Xóa
          </button>

          <button
            onClick={clearSelection}
            className="p-1.5 hover:bg-white/10 text-white/60 hover:text-white rounded-full transition-all hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => deleteProducts(selectedProducts)}
        title="Xóa sản phẩm"
        description={`Bạn có chắc chắn muốn xóa ${selectedProducts.length} sản phẩm? Hành động này không thể hoàn tác.`}
        confirmText="Xóa"
        variant="danger"
      />
    </>
  );
}
