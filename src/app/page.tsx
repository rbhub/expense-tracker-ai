'use client';

import React, { useState } from 'react';
import { ExpenseProvider } from '@/contexts/ExpenseContext';
import Navigation from '@/components/Navigation';
import Dashboard from '@/components/Dashboard';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import ExpenseCharts from '@/components/ExpenseCharts';
import EditExpenseModal from '@/components/EditExpenseModal';
import { Expense } from '@/types/expense';

type ViewType = 'dashboard' | 'add' | 'list' | 'charts';

function AppContent() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
  };

  const handleCloseEditModal = () => {
    setEditingExpense(null);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'add':
        return <ExpenseForm />;
      case 'list':
        return <ExpenseList onEditExpense={handleEditExpense} />;
      case 'charts':
        return <ExpenseCharts />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      <EditExpenseModal
        expense={editingExpense}
        isOpen={!!editingExpense}
        onClose={handleCloseEditModal}
      />
    </div>
  );
}

export default function Home() {
  return (
    <ExpenseProvider>
      <AppContent />
    </ExpenseProvider>
  );
}
