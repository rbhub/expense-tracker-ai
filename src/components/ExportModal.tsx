'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useExpenses } from '@/contexts/ExpenseContext';
import { Expense, ExpenseCategory } from '@/types/expense';
import { formatCurrency } from '@/lib/utils';
import { CATEGORY_ICONS } from '@/lib/constants';
import jsPDF from 'jspdf';
import {
  X,
  Download,
  FileText,
  Database,
  Calendar,
  Filter,
  Eye,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export type ExportFormat = 'csv' | 'json' | 'pdf';

interface ExportFilters {
  dateFrom: string;
  dateTo: string;
  categories: ExpenseCategory[];
}

interface ExportOptions {
  format: ExportFormat;
  filename: string;
  filters: ExportFilters;
}

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { expenses } = useExpenses();
  
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'csv',
    filename: `expenses-${new Date().toISOString().split('T')[0]}`,
    filters: {
      dateFrom: '',
      dateTo: '',
      categories: []
    }
  });

  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const allCategories: ExpenseCategory[] = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'];

  // Filter expenses based on current options
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Date filtering
      if (exportOptions.filters.dateFrom && expense.date < exportOptions.filters.dateFrom) {
        return false;
      }
      if (exportOptions.filters.dateTo && expense.date > exportOptions.filters.dateTo) {
        return false;
      }
      
      // Category filtering
      if (exportOptions.filters.categories.length > 0 && 
          !exportOptions.filters.categories.includes(expense.category)) {
        return false;
      }
      
      return true;
    });
  }, [expenses, exportOptions.filters]);

  // Export summary statistics
  const exportSummary = useMemo(() => {
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const categoryBreakdown = filteredExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<ExpenseCategory, number>);

    return {
      recordCount: filteredExpenses.length,
      totalAmount,
      dateRange: {
        earliest: filteredExpenses.length > 0 ? 
          new Date(Math.min(...filteredExpenses.map(e => new Date(e.date).getTime()))) : null,
        latest: filteredExpenses.length > 0 ? 
          new Date(Math.max(...filteredExpenses.map(e => new Date(e.date).getTime()))) : null
      },
      categoryBreakdown
    };
  }, [filteredExpenses]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setExportSuccess(false);
      setExportError(null);
      setShowPreview(false);
    }
  }, [isOpen]);

  const handleCategoryToggle = (category: ExpenseCategory) => {
    setExportOptions(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        categories: prev.filters.categories.includes(category)
          ? prev.filters.categories.filter(c => c !== category)
          : [...prev.filters.categories, category]
      }
    }));
  };

  const generateCSV = (data: Expense[]): string => {
    const headers = ['Date', 'Category', 'Amount', 'Description'];
    const rows = data.map(expense => [
      expense.date,
      expense.category,
      expense.amount.toString(),
      `"${expense.description.replace(/"/g, '""')}"`
    ]);

    return [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');
  };

  const generateJSON = (data: Expense[]): string => {
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        recordCount: data.length,
        totalAmount: data.reduce((sum, expense) => sum + expense.amount, 0),
        filters: exportOptions.filters
      },
      expenses: data.map(expense => ({
        id: expense.id,
        date: expense.date,
        category: expense.category,
        amount: expense.amount,
        description: expense.description,
        createdAt: expense.createdAt,
        updatedAt: expense.updatedAt
      }))
    };

    return JSON.stringify(exportData, null, 2);
  };

  const generatePDF = (data: Expense[]): jsPDF => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Expense Report', 20, 20);
    
    // Export info
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
    doc.text(`Records: ${data.length}`, 20, 45);
    doc.text(`Total: ${formatCurrency(exportSummary.totalAmount)}`, 20, 55);
    
    // Table header
    doc.setFontSize(10);
    let yPos = 75;
    doc.text('Date', 20, yPos);
    doc.text('Category', 60, yPos);
    doc.text('Amount', 110, yPos);
    doc.text('Description', 140, yPos);
    
    // Underline header
    doc.line(20, yPos + 2, 190, yPos + 2);
    yPos += 10;
    
    // Data rows
    data.forEach(expense => {
      if (yPos > 280) { // New page if needed
        doc.addPage();
        yPos = 20;
      }
      
      doc.text(expense.date, 20, yPos);
      doc.text(expense.category, 60, yPos);
      doc.text(formatCurrency(expense.amount), 110, yPos);
      doc.text(expense.description.substring(0, 30) + (expense.description.length > 30 ? '...' : ''), 140, yPos);
      yPos += 8;
    });

    return doc;
  };

  const downloadFile = (content: string | jsPDF, filename: string, mimeType: string) => {
    if (content instanceof jsPDF) {
      content.save(filename);
    } else {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);

    try {
      // Simulate processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));

      let content: string | jsPDF;
      let mimeType: string;
      let fileExtension: string;

      switch (exportOptions.format) {
        case 'csv':
          content = generateCSV(filteredExpenses);
          mimeType = 'text/csv';
          fileExtension = '.csv';
          break;
        case 'json':
          content = generateJSON(filteredExpenses);
          mimeType = 'application/json';
          fileExtension = '.json';
          break;
        case 'pdf':
          content = generatePDF(filteredExpenses);
          mimeType = 'application/pdf';
          fileExtension = '.pdf';
          break;
        default:
          throw new Error('Invalid export format');
      }

      const filename = exportOptions.filename + (exportOptions.filename.endsWith(fileExtension) ? '' : fileExtension);
      downloadFile(content, filename, mimeType);
      
      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 2000);

    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Advanced Data Export</h2>
            <p className="text-gray-600 mt-1">Configure and export your expense data with powerful filtering options</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex h-full max-h-[calc(90vh-88px)]">
          {/* Left Panel - Configuration */}
          <div className="w-1/2 p-6 border-r border-gray-200 overflow-y-auto">
            <div className="space-y-6">
              {/* Export Format */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { format: 'csv', icon: FileText, label: 'CSV', desc: 'Spreadsheet format' },
                    { format: 'json', icon: Database, label: 'JSON', desc: 'Structured data' },
                    { format: 'pdf', icon: FileText, label: 'PDF', desc: 'Print-ready report' }
                  ].map(({ format, icon: Icon, label, desc }) => (
                    <button
                      key={format}
                      onClick={() => setExportOptions(prev => ({ ...prev, format: format as ExportFormat }))}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        exportOptions.format === format
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <Icon className="h-6 w-6 mx-auto mb-1" />
                      <div className="text-sm font-medium">{label}</div>
                      <div className="text-xs text-gray-500">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filename */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filename</label>
                <input
                  type="text"
                  value={exportOptions.filename}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, filename: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter filename"
                />
              </div>

              {/* Date Range Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Date Range Filter
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">From Date</label>
                    <input
                      type="date"
                      value={exportOptions.filters.dateFrom}
                      onChange={(e) => setExportOptions(prev => ({
                        ...prev,
                        filters: { ...prev.filters, dateFrom: e.target.value }
                      }))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">To Date</label>
                    <input
                      type="date"
                      value={exportOptions.filters.dateTo}
                      onChange={(e) => setExportOptions(prev => ({
                        ...prev,
                        filters: { ...prev.filters, dateTo: e.target.value }
                      }))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Category Filter
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {allCategories.map(category => (
                    <button
                      key={category}
                      onClick={() => handleCategoryToggle(category)}
                      className={`flex items-center p-2 rounded-lg text-sm transition-all ${
                        exportOptions.filters.categories.includes(category)
                          ? 'bg-blue-100 border-2 border-blue-300 text-blue-700'
                          : 'bg-gray-50 border-2 border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="mr-2">{CATEGORY_ICONS[category]}</span>
                      {category}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setExportOptions(prev => ({
                      ...prev,
                      filters: { ...prev.filters, categories: [...allCategories] }
                    }))}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    Select All
                  </button>
                  <button
                    onClick={() => setExportOptions(prev => ({
                      ...prev,
                      filters: { ...prev.filters, categories: [] }
                    }))}
                    className="text-xs text-gray-600 hover:text-gray-800"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Preview & Summary */}
          <div className="w-1/2 p-6 overflow-y-auto">
            {/* Export Summary */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Export Summary</h3>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Records to export:</span>
                  <span className="font-semibold text-blue-700">{exportSummary.recordCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total amount:</span>
                  <span className="font-semibold text-green-700">{formatCurrency(exportSummary.totalAmount)}</span>
                </div>
                {exportSummary.dateRange.earliest && exportSummary.dateRange.latest && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Date range:</span>
                    <span className="text-sm font-medium text-gray-700">
                      {exportSummary.dateRange.earliest.toLocaleDateString()} - {exportSummary.dateRange.latest.toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Preview Toggle */}
            <div className="mb-4">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
              >
                <Eye className="h-4 w-4 mr-2" />
                {showPreview ? 'Hide' : 'Show'} Data Preview
              </button>
            </div>

            {/* Data Preview */}
            {showPreview && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Data Preview</h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="max-h-60 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-700">Date</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700">Category</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700">Amount</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-700">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredExpenses.slice(0, 50).map((expense, index) => (
                          <tr key={expense.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-3 py-2">{expense.date}</td>
                            <td className="px-3 py-2">
                              <span className="flex items-center">
                                <span className="mr-1">{CATEGORY_ICONS[expense.category]}</span>
                                {expense.category}
                              </span>
                            </td>
                            <td className="px-3 py-2 font-medium">{formatCurrency(expense.amount)}</td>
                            <td className="px-3 py-2 truncate max-w-32" title={expense.description}>
                              {expense.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {filteredExpenses.length > 50 && (
                    <div className="px-3 py-2 bg-gray-50 text-sm text-gray-600 text-center">
                      Showing first 50 of {filteredExpenses.length} records
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Export Status */}
            {exportError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-700 text-sm">{exportError}</span>
              </div>
            )}

            {exportSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-700 text-sm">Export completed successfully!</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {filteredExpenses.length === 0 ? (
              <span className="text-orange-600 font-medium">No records match your filters</span>
            ) : (
              <span>Ready to export {filteredExpenses.length} record{filteredExpenses.length !== 1 ? 's' : ''}</span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={filteredExpenses.length === 0 || isExporting || !exportOptions.filename.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export {exportOptions.format.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}