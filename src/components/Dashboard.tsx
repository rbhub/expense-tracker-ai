'use client';

import React, { useState } from 'react';
import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency } from '@/lib/utils';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/lib/constants';
import { ExpenseCategory } from '@/types/expense';
import CloudExportHub from './CloudExportHub';
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  ShoppingCart,
  PieChart,
  Cloud,
  Zap,
  Sparkles
} from 'lucide-react';

export default function Dashboard() {
  const { summary, expenses } = useExpenses();
  const [isCloudExportOpen, setIsCloudExportOpen] = useState(false);

  const topCategories = Object.entries(summary.categoryTotals)
    .filter(([, amount]) => amount > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const SummaryCard = ({ 
    title, 
    value, 
    icon: Icon, 
    color = 'blue',
    subtitle 
  }: {
    title: string;
    value: string;
    icon: React.ComponentType<{ className?: string }>;
    color?: string;
    subtitle?: string;
  }) => {
    const colorClasses = {
      blue: 'bg-blue-500 text-blue-100',
      green: 'bg-green-500 text-green-100',
      purple: 'bg-purple-500 text-purple-100',
      orange: 'bg-orange-500 text-orange-100'
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center">
          <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-4 flex-1">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              {title}
            </h3>
            <p className="text-2xl font-semibold text-gray-900 mt-1">
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-gray-600 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Track your spending habits and financial insights</p>
        </div>
        {expenses.length > 0 && (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsCloudExportOpen(true)}
              className="group relative flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white rounded-2xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 overflow-hidden"
            >
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Content */}
              <div className="relative flex items-center">
                <div className="flex items-center mr-3">
                  <Cloud className="h-5 w-5 mr-1" />
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm">Cloud Export Hub</div>
                  <div className="text-xs opacity-90">Share • Automate • Sync</div>
                </div>
                <Zap className="ml-3 h-4 w-4 opacity-75" />
              </div>

              {/* Shimmer effect */}
              <div className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          icon={DollarSign}
          color="blue"
          subtitle={`${summary.expenseCount} transactions`}
        />
        
        <SummaryCard
          title="This Month"
          value={formatCurrency(summary.monthlyTotal)}
          icon={Calendar}
          color="green"
        />
        
        <SummaryCard
          title="Average Expense"
          value={formatCurrency(summary.averageExpense)}
          icon={TrendingUp}
          color="purple"
        />
        
        <SummaryCard
          title="Categories Used"
          value={topCategories.length.toString()}
          icon={ShoppingCart}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="mr-2 h-5 w-5" />
            Top Categories
          </h3>
          
          {topCategories.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-2">📊</div>
              <p className="text-gray-500">No expense data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topCategories.map(([category, amount]) => {
                const percentage = summary.totalExpenses > 0 
                  ? (amount / summary.totalExpenses) * 100 
                  : 0;
                
                return (
                  <div key={category} className="flex items-center">
                    <div className="flex items-center flex-1">
                      <span className="text-lg mr-3">
                        {CATEGORY_ICONS[category as ExpenseCategory]}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700">
                            {category}
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency(amount)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: CATEGORY_COLORS[category as ExpenseCategory]
                            }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {percentage.toFixed(1)}% of total
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Expenses</h3>
          
          {recentExpenses.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-2">💳</div>
              <p className="text-gray-500">No recent expenses</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentExpenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center">
                    <span className="text-lg mr-3">
                      {CATEGORY_ICONS[expense.category]}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate max-w-32">
                        {expense.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {expense.category} • {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatCurrency(expense.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {expenses.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <TrendingUp className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Get started with expense tracking
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  Start by adding your first expense using the form above. 
                  Once you have some data, you&apos;ll see insights and analytics here to help you understand your spending patterns.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <CloudExportHub
        isOpen={isCloudExportOpen}
        onClose={() => setIsCloudExportOpen(false)}
      />
    </div>
  );
}