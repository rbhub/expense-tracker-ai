'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Expense, ExpenseFormData, ExpenseFilters, ExpenseSummary, ExpenseCategory } from '@/types/expense';
import { StorageService } from '@/lib/storage';
import { generateId, parseAmount } from '@/lib/utils';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

interface ExpenseState {
  expenses: Expense[];
  filteredExpenses: Expense[];
  filters: ExpenseFilters;
  summary: ExpenseSummary;
  isLoading: boolean;
  error: string | null;
}

type ExpenseAction =
  | { type: 'LOAD_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: ExpenseFormData }
  | { type: 'UPDATE_EXPENSE'; payload: { id: string; data: Partial<ExpenseFormData> } }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_FILTERS'; payload: Partial<ExpenseFilters> }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

interface ExpenseContextType extends ExpenseState {
  addExpense: (data: ExpenseFormData) => void;
  updateExpense: (id: string, data: Partial<ExpenseFormData>) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: Partial<ExpenseFilters>) => void;
  clearFilters: () => void;
  exportExpenses: () => void;
  clearAllExpenses: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

function calculateSummary(expenses: Expense[]): ExpenseSummary {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthlyExpenses = expenses.filter(expense => {
    const expenseDate = parseISO(expense.date);
    return isWithinInterval(expenseDate, { start: monthStart, end: monthEnd });
  });

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalExpenses,
    monthlyTotal,
    categoryTotals: categoryTotals as Record<ExpenseCategory, number>,
    expenseCount: expenses.length,
    averageExpense: expenses.length > 0 ? totalExpenses / expenses.length : 0,
  };
}

function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter(expense => {
    if (filters.category && expense.category !== filters.category) {
      return false;
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (
        !expense.description.toLowerCase().includes(searchLower) &&
        !expense.category.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }

    if (filters.dateFrom) {
      if (expense.date < filters.dateFrom) {
        return false;
      }
    }

    if (filters.dateTo) {
      if (expense.date > filters.dateTo) {
        return false;
      }
    }

    return true;
  });
}

function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'LOAD_EXPENSES': {
      const expenses = action.payload;
      const filteredExpenses = filterExpenses(expenses, state.filters);
      const summary = calculateSummary(expenses);

      return {
        ...state,
        expenses,
        filteredExpenses,
        summary,
        isLoading: false,
      };
    }

    case 'ADD_EXPENSE': {
      const newExpense: Expense = {
        id: generateId(),
        amount: parseAmount(action.payload.amount),
        description: action.payload.description,
        category: action.payload.category,
        date: action.payload.date,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const expenses = [...state.expenses, newExpense];
      const filteredExpenses = filterExpenses(expenses, state.filters);
      const summary = calculateSummary(expenses);

      StorageService.saveExpenses(expenses);

      return {
        ...state,
        expenses,
        filteredExpenses,
        summary,
      };
    }

    case 'UPDATE_EXPENSE': {
      const expenses = state.expenses.map(expense => {
        if (expense.id === action.payload.id) {
          const updatedExpense = { ...expense };
          
          if (action.payload.data.amount) {
            updatedExpense.amount = parseAmount(action.payload.data.amount);
          }
          if (action.payload.data.description) {
            updatedExpense.description = action.payload.data.description;
          }
          if (action.payload.data.category) {
            updatedExpense.category = action.payload.data.category;
          }
          if (action.payload.data.date) {
            updatedExpense.date = action.payload.data.date;
          }
          
          updatedExpense.updatedAt = new Date().toISOString();
          return updatedExpense;
        }
        return expense;
      });

      const filteredExpenses = filterExpenses(expenses, state.filters);
      const summary = calculateSummary(expenses);

      StorageService.saveExpenses(expenses);

      return {
        ...state,
        expenses,
        filteredExpenses,
        summary,
      };
    }

    case 'DELETE_EXPENSE': {
      const expenses = state.expenses.filter(expense => expense.id !== action.payload);
      const filteredExpenses = filterExpenses(expenses, state.filters);
      const summary = calculateSummary(expenses);

      StorageService.saveExpenses(expenses);

      return {
        ...state,
        expenses,
        filteredExpenses,
        summary,
      };
    }

    case 'SET_FILTERS': {
      const filters = { ...state.filters, ...action.payload };
      const filteredExpenses = filterExpenses(state.expenses, filters);

      return {
        ...state,
        filters,
        filteredExpenses,
      };
    }

    case 'CLEAR_FILTERS': {
      const filters: ExpenseFilters = {};
      const filteredExpenses = filterExpenses(state.expenses, filters);

      return {
        ...state,
        filters,
        filteredExpenses,
      };
    }

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    default:
      return state;
  }
}

const initialState: ExpenseState = {
  expenses: [],
  filteredExpenses: [],
  filters: {},
  summary: {
    totalExpenses: 0,
    monthlyTotal: 0,
    categoryTotals: {
      Food: 0,
      Transportation: 0,
      Entertainment: 0,
      Shopping: 0,
      Bills: 0,
      Other: 0,
    },
    expenseCount: 0,
    averageExpense: 0,
  },
  isLoading: true,
  error: null,
};

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const expenses = StorageService.loadExpenses();
        dispatch({ type: 'LOAD_EXPENSES', payload: expenses });
      } catch (error) {
        console.error('Failed to load expenses:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load expenses' });
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadExpenses();
  }, []);

  const addExpense = (data: ExpenseFormData) => {
    dispatch({ type: 'ADD_EXPENSE', payload: data });
  };

  const updateExpense = (id: string, data: Partial<ExpenseFormData>) => {
    dispatch({ type: 'UPDATE_EXPENSE', payload: { id, data } });
  };

  const deleteExpense = (id: string) => {
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  };

  const setFilters = (filters: Partial<ExpenseFilters>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const clearFilters = () => {
    dispatch({ type: 'CLEAR_FILTERS' });
  };

  const exportExpenses = () => {
    StorageService.downloadCsv(state.expenses);
  };

  const clearAllExpenses = () => {
    StorageService.clearAllData();
    dispatch({ type: 'LOAD_EXPENSES', payload: [] });
  };

  const contextValue: ExpenseContextType = {
    ...state,
    addExpense,
    updateExpense,
    deleteExpense,
    setFilters,
    clearFilters,
    exportExpenses,
    clearAllExpenses,
  };

  return (
    <ExpenseContext.Provider value={contextValue}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
}