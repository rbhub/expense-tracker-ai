'use client';

import React from 'react';
import { Expense } from '@/types/expense';
import ExpenseForm from './ExpenseForm';
import { X } from 'lucide-react';

interface EditExpenseModalProps {
  expense: Expense | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EditExpenseModal({ expense, isOpen, onClose }: EditExpenseModalProps) {
  if (!isOpen || !expense) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Edit Expense
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <ExpenseForm
          initialData={{
            amount: expense.amount.toString(),
            description: expense.description,
            category: expense.category,
            date: expense.date,
          }}
          editMode={true}
          expenseId={expense.id}
          onSubmit={onClose}
        />
      </div>
    </div>
  );
}