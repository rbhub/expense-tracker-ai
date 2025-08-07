import { Expense } from '@/types/expense';

const STORAGE_KEY = 'expense-tracker-data';

export class StorageService {
  static saveExpenses(expenses: Expense[]): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error('Failed to save expenses to localStorage:', error);
    }
  }

  static loadExpenses(): Expense[] {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];

      const expenses = JSON.parse(data);
      return Array.isArray(expenses) ? expenses : [];
    } catch (error) {
      console.error('Failed to load expenses from localStorage:', error);
      return [];
    }
  }

  static exportToCsv(expenses: Expense[]): string {
    const headers = ['Date', 'Category', 'Amount', 'Description'];
    const rows = expenses.map(expense => [
      expense.date,
      expense.category,
      expense.amount.toString(),
      expense.description
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  }

  static downloadCsv(expenses: Expense[], filename: string = 'expenses.csv'): void {
    if (typeof window === 'undefined') return;

    const csvContent = this.exportToCsv(expenses);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  static clearAllData(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear expenses from localStorage:', error);
    }
  }
}