'use client';

import React, { useState, useMemo } from 'react';
import { useExpenses } from '@/contexts/ExpenseContext';
import { ExpenseCategory } from '@/types/expense';
import { formatCurrency } from '@/lib/utils';
import QRCode from 'qrcode';
import {
  X,
  Cloud,
  Send,
  Calendar,
  History,
  Share2,
  Zap,
  Settings,
  Download,
  Mail,
  HardDrive,
  Users,
  BarChart3,
  FileText,
  Calculator,
  PieChart,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wifi,
  WifiOff,
  Eye,
  Copy,
  Globe,
  RefreshCw,
  Loader2,
  Star,
  Activity
} from 'lucide-react';

interface CloudExportHubProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportTemplate = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'custom';
type CloudProvider = 'google-sheets' | 'dropbox' | 'onedrive' | 'email';
type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';

interface ExportHistory {
  id: string;
  template: ExportTemplate;
  provider: CloudProvider;
  createdAt: string;
  status: 'completed' | 'processing' | 'failed';
  recordCount: number;
  sharedWith?: string[];
  downloadCount: number;
}

interface CloudIntegration {
  id: CloudProvider;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  connected: boolean;
  lastSync?: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
}

interface ExportSchedule {
  id: string;
  template: ExportTemplate;
  frequency: ScheduleFrequency;
  providers: CloudProvider[];
  nextRun: string;
  enabled: boolean;
}

interface SmartSuggestion {
  id: string;
  type: 'template' | 'schedule' | 'sharing' | 'integration';
  title: string;
  description: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
}

export default function CloudExportHub({ isOpen, onClose }: CloudExportHubProps) {
  const { expenses } = useExpenses();
  
  const [activeTab, setActiveTab] = useState<'export' | 'history' | 'schedule' | 'integrations' | 'analytics'>('export');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate>('monthly-summary');
  const [selectedProviders, setSelectedProviders] = useState<CloudProvider[]>(['google-sheets']);
  const [isExporting, setIsExporting] = useState(false);
  const [shareableLink, setShareableLink] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);

  const exportTemplates = useMemo(() => [
    {
      id: 'tax-report' as ExportTemplate,
      name: 'Tax Report',
      description: 'Organized for tax filing with deductible categories',
      icon: Calculator,
      color: 'bg-green-500',
      categories: ['Food', 'Transportation', 'Bills'] as ExpenseCategory[],
      popular: true
    },
    {
      id: 'monthly-summary' as ExportTemplate,
      name: 'Monthly Summary',
      description: 'Complete overview of monthly spending patterns',
      icon: BarChart3,
      color: 'bg-blue-500',
      categories: [] as ExpenseCategory[],
      popular: true
    },
    {
      id: 'category-analysis' as ExportTemplate,
      name: 'Category Analysis',
      description: 'Deep dive into spending by category with insights',
      icon: PieChart,
      color: 'bg-purple-500',
      categories: [] as ExpenseCategory[],
      popular: false
    },
    {
      id: 'custom' as ExportTemplate,
      name: 'Custom Export',
      description: 'Build your own export with custom filters',
      icon: Settings,
      color: 'bg-orange-500',
      categories: [] as ExpenseCategory[],
      popular: false
    }
  ], []);

  const cloudIntegrations: CloudIntegration[] = [
    {
      id: 'google-sheets',
      name: 'Google Sheets',
      icon: FileText,
      connected: true,
      lastSync: '2 minutes ago',
      status: 'connected'
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: HardDrive,
      connected: true,
      lastSync: '1 hour ago',
      status: 'connected'
    },
    {
      id: 'onedrive',
      name: 'OneDrive',
      icon: HardDrive,
      connected: false,
      status: 'disconnected'
    },
    {
      id: 'email',
      name: 'Email',
      icon: Mail,
      connected: true,
      lastSync: 'Always available',
      status: 'connected'
    }
  ];

  const exportHistory: ExportHistory[] = [
    {
      id: '1',
      template: 'monthly-summary',
      provider: 'google-sheets',
      createdAt: '2024-01-07T10:30:00Z',
      status: 'completed',
      recordCount: 24,
      sharedWith: ['team@company.com'],
      downloadCount: 3
    },
    {
      id: '2',
      template: 'tax-report',
      provider: 'email',
      createdAt: '2024-01-06T15:45:00Z',
      status: 'completed',
      recordCount: 18,
      downloadCount: 1
    },
    {
      id: '3',
      template: 'category-analysis',
      provider: 'dropbox',
      createdAt: '2024-01-05T09:15:00Z',
      status: 'processing',
      recordCount: 31,
      downloadCount: 0
    }
  ];

  const activeSchedules: ExportSchedule[] = [
    {
      id: '1',
      template: 'monthly-summary',
      frequency: 'monthly',
      providers: ['google-sheets', 'email'],
      nextRun: '2024-02-01T09:00:00Z',
      enabled: true
    },
    {
      id: '2',
      template: 'tax-report',
      frequency: 'weekly',
      providers: ['dropbox'],
      nextRun: '2024-01-14T09:00:00Z',
      enabled: false
    }
  ];

  const smartSuggestions: SmartSuggestion[] = [
    {
      id: '1',
      type: 'template',
      title: 'Try Tax Report Template',
      description: 'Based on your expense categories, this could save you time during tax season',
      action: 'Enable Template',
      priority: 'high'
    },
    {
      id: '2',
      type: 'schedule',
      title: 'Set up Weekly Backups',
      description: 'Never lose your data - automate weekly exports to your cloud storage',
      action: 'Create Schedule',
      priority: 'medium'
    },
    {
      id: '3',
      type: 'sharing',
      title: 'Share with Accountant',
      description: 'Share your tax report directly with your accountant via secure link',
      action: 'Share Now',
      priority: 'medium'
    }
  ];

  const generateShareableLink = () => {
    const randomId = Math.random().toString(36).substr(2, 9);
    return `https://expensetrack.cloud/share/${randomId}`;
  };

  const generateQRCode = async (url: string) => {
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(url, {
        width: 200,
        margin: 1,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      });
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return '';
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Generate shareable link and QR code
    const link = generateShareableLink();
    setShareableLink(link);
    
    const qrCode = await generateQRCode(link);
    setQrCodeUrl(qrCode);
    
    setIsExporting(false);
    setShowShareModal(true);
  };

  const filteredExpenses = useMemo(() => {
    const template = exportTemplates.find(t => t.id === selectedTemplate);
    if (!template || template.categories.length === 0) return expenses;
    
    return expenses.filter(expense => 
      template.categories.includes(expense.category)
    );
  }, [expenses, selectedTemplate, exportTemplates]);

  const exportSummary = useMemo(() => {
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const recordCount = filteredExpenses.length;
    const categoriesUsed = [...new Set(filteredExpenses.map(e => e.category))].length;
    
    return { totalAmount, recordCount, categoriesUsed };
  }, [filteredExpenses]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (!isOpen) return null;

  const TabButton = ({ label, icon: Icon, active, onClick }: {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className={`flex items-center px-4 py-3 rounded-xl font-medium transition-all ${
        active
          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      <Icon className="h-4 w-4 mr-2" />
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-7xl h-[90vh] overflow-hidden border border-gray-200">
        {/* Header with cloud-themed gradient */}
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl">
              <Cloud className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Cloud Export Hub
              </h2>
              <p className="text-gray-600 mt-1">Connect, share, and automate your expense data</p>
            </div>
          </div>
          
          {/* Connection Status Indicator */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm">
              <Wifi className="h-4 w-4 mr-2" />
              Connected
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-6 py-4 bg-gray-50 border-b border-gray-200 space-x-2">
          <TabButton
            label="Smart Export"
            icon={Zap}
            active={activeTab === 'export'}
            onClick={() => setActiveTab('export')}
          />
          <TabButton
            label="Export History"
            icon={History}
            active={activeTab === 'history'}
            onClick={() => setActiveTab('history')}
          />
          <TabButton
            label="Automation"
            icon={Calendar}
            active={activeTab === 'schedule'}
            onClick={() => setActiveTab('schedule')}
          />
          <TabButton
            label="Integrations"
            icon={Globe}
            active={activeTab === 'integrations'}
            onClick={() => setActiveTab('integrations')}
          />
          <TabButton
            label="Analytics"
            icon={Activity}
            active={activeTab === 'analytics'}
            onClick={() => setActiveTab('analytics')}
          />
        </div>

        <div className="flex h-full max-h-[calc(90vh-200px)]">
          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'export' && (
              <div className="space-y-6">
                {/* Smart Suggestions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {smartSuggestions.slice(0, 3).map(suggestion => (
                    <div key={suggestion.id} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                      <div className="flex items-start justify-between mb-2">
                        <Sparkles className="h-5 w-5 text-blue-500 mt-1" />
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          suggestion.priority === 'high' ? 'bg-red-100 text-red-600' :
                          suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {suggestion.priority}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1">{suggestion.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                      <button className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors">
                        {suggestion.action}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Export Templates */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-blue-600" />
                    Export Templates
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {exportTemplates.map(template => {
                      const Icon = template.icon;
                      const isSelected = selectedTemplate === template.id;
                      return (
                        <div
                          key={template.id}
                          onClick={() => setSelectedTemplate(template.id)}
                          className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 shadow-lg transform scale-105'
                              : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                          }`}
                        >
                          {template.popular && (
                            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                              <Star className="h-3 w-3 mr-1" />
                              Popular
                            </div>
                          )}
                          <div className={`p-3 ${template.color} rounded-lg w-fit mb-3`}>
                            <Icon className="h-6 w-6 text-white" />
                          </div>
                          <h4 className="font-semibold text-gray-900 mb-2">{template.name}</h4>
                          <p className="text-sm text-gray-600">{template.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Export Summary */}
                <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                    Export Preview
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{exportSummary.recordCount}</div>
                      <div className="text-sm text-gray-600">Records</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{formatCurrency(exportSummary.totalAmount)}</div>
                      <div className="text-sm text-gray-600">Total Amount</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{exportSummary.categoriesUsed}</div>
                      <div className="text-sm text-gray-600">Categories</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Export History</h3>
                  <button className="flex items-center text-blue-600 hover:text-blue-800">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </button>
                </div>

                <div className="space-y-4">
                  {exportHistory.map(export_ => {
                    const template = exportTemplates.find(t => t.id === export_.template);
                    const provider = cloudIntegrations.find(p => p.id === export_.provider);
                    
                    return (
                      <div key={export_.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 ${template?.color} rounded-lg`}>
                              {template?.icon && <template.icon className="h-4 w-4 text-white" />}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{template?.name}</h4>
                              <div className="flex items-center text-sm text-gray-600 space-x-4">
                                <span className="flex items-center">
                                  {provider?.icon && <provider.icon className="h-3 w-3 mr-1" />}
                                  {provider?.name}
                                </span>
                                <span>{export_.recordCount} records</span>
                                <span>{new Date(export_.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <div className={`flex items-center px-2 py-1 rounded-full text-xs ${
                              export_.status === 'completed' ? 'bg-green-100 text-green-700' :
                              export_.status === 'processing' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {export_.status === 'completed' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                              {export_.status === 'processing' && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                              {export_.status === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
                              {export_.status}
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                <Eye className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                <Share2 className="h-4 w-4" />
                              </button>
                              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                <Download className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        {export_.sharedWith && export_.sharedWith.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center text-sm text-gray-600">
                              <Users className="h-4 w-4 mr-2" />
                              Shared with: {export_.sharedWith.join(', ')}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Automated Exports</h3>
                  <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg flex items-center hover:shadow-lg transition-all">
                    <Calendar className="h-4 w-4 mr-2" />
                    Create Schedule
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeSchedules.map(schedule => {
                    const template = exportTemplates.find(t => t.id === schedule.template);
                    
                    return (
                      <div key={schedule.id} className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 ${template?.color} rounded-lg`}>
                              {template?.icon && <template.icon className="h-4 w-4 text-white" />}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{template?.name}</h4>
                              <p className="text-sm text-gray-600 capitalize">{schedule.frequency} export</p>
                            </div>
                          </div>
                          
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={schedule.enabled}
                              className="sr-only peer"
                              onChange={() => {}}
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-4 w-4 mr-2" />
                            Next run: {new Date(schedule.nextRun).toLocaleDateString()}
                          </div>
                          
                          <div className="flex items-center flex-wrap gap-2">
                            {schedule.providers.map(providerId => {
                              const provider = cloudIntegrations.find(p => p.id === providerId);
                              return provider ? (
                                <div key={providerId} className="flex items-center bg-gray-100 px-2 py-1 rounded-full text-xs">
                                  <provider.icon className="h-3 w-3 mr-1" />
                                  {provider.name}
                                </div>
                              ) : null;
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Connected Services</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {cloudIntegrations.map(integration => {
                    const Icon = integration.icon;
                    
                    return (
                      <div key={integration.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="p-3 bg-gray-100 rounded-xl">
                              <Icon className="h-6 w-6 text-gray-700" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{integration.name}</h4>
                              <p className="text-sm text-gray-600">
                                {integration.connected ? `Last sync: ${integration.lastSync}` : 'Not connected'}
                              </p>
                            </div>
                          </div>
                          
                          <div className={`flex items-center px-3 py-1 rounded-full text-sm ${
                            integration.status === 'connected' ? 'bg-green-100 text-green-700' :
                            integration.status === 'syncing' ? 'bg-blue-100 text-blue-700' :
                            integration.status === 'error' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {integration.status === 'connected' && <CheckCircle2 className="h-4 w-4 mr-1" />}
                            {integration.status === 'syncing' && <RefreshCw className="h-4 w-4 mr-1 animate-spin" />}
                            {integration.status === 'error' && <AlertCircle className="h-4 w-4 mr-1" />}
                            {integration.status === 'disconnected' && <WifiOff className="h-4 w-4 mr-1" />}
                            {integration.status}
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {integration.connected ? (
                            <div className="flex space-x-2">
                              <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
                                Settings
                              </button>
                              <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                                Sync Now
                              </button>
                            </div>
                          ) : (
                            <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all">
                              Connect
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Export Analytics</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Activity className="h-8 w-8 text-blue-600" />
                      <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-full">This Month</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-900">127</div>
                    <div className="text-sm text-blue-700">Total Exports</div>
                    <div className="text-xs text-blue-600 mt-2">↑ 23% from last month</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Share2 className="h-8 w-8 text-green-600" />
                      <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">Shared</span>
                    </div>
                    <div className="text-2xl font-bold text-green-900">43</div>
                    <div className="text-sm text-green-700">Shares</div>
                    <div className="text-xs text-green-600 mt-2">↑ 67% engagement rate</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Zap className="h-8 w-8 text-purple-600" />
                      <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">Automated</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-900">89%</div>
                    <div className="text-sm text-purple-700">Automation Rate</div>
                    <div className="text-xs text-purple-600 mt-2">Saved 12 hours</div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Most Popular Templates</h4>
                  <div className="space-y-3">
                    {exportTemplates.slice(0, 3).map((template, index) => {
                      const Icon = template.icon;
                      const usage = [85, 67, 43][index];
                      
                      return (
                        <div key={template.id} className="flex items-center space-x-3">
                          <div className={`p-2 ${template.color} rounded-lg`}>
                            <Icon className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{template.name}</span>
                              <span className="text-sm text-gray-600">{usage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${usage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar - Cloud Providers */}
          <div className="w-80 bg-gray-50 p-6 border-l border-gray-200 overflow-y-auto">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Cloud className="h-5 w-5 mr-2 text-blue-600" />
              Export Destinations
            </h3>
            
            <div className="space-y-3 mb-6">
              {cloudIntegrations.map(provider => {
                const Icon = provider.icon;
                const isSelected = selectedProviders.includes(provider.id);
                
                return (
                  <button
                    key={provider.id}
                    onClick={() => {
                      if (provider.connected) {
                        setSelectedProviders(prev =>
                          isSelected
                            ? prev.filter(p => p !== provider.id)
                            : [...prev, provider.id]
                        );
                      }
                    }}
                    disabled={!provider.connected}
                    className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                      !provider.connected
                        ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                        : isSelected
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon className="h-5 w-5 text-gray-700" />
                        <div>
                          <div className="font-medium text-gray-900">{provider.name}</div>
                          <div className={`text-xs ${
                            provider.connected ? 'text-green-600' : 'text-gray-500'
                          }`}>
                            {provider.connected ? 'Connected' : 'Not connected'}
                          </div>
                        </div>
                      </div>
                      {provider.connected && isSelected && (
                        <CheckCircle2 className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Export Actions */}
            <div className="space-y-4">
              <button
                onClick={handleExport}
                disabled={isExporting || selectedProviders.length === 0}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Export & Share
                  </>
                )}
              </button>

              <div className="text-xs text-gray-500 text-center">
                {selectedProviders.length > 0 
                  ? `Exporting to ${selectedProviders.length} destination${selectedProviders.length > 1 ? 's' : ''}`
                  : 'Select at least one destination'
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Export Complete!</h3>
              <p className="text-gray-600 mb-6">Your data has been exported and is ready to share</p>
              
              {/* Shareable Link */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Shareable Link</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={shareableLink}
                    readOnly
                    className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() => copyToClipboard(shareableLink)}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* QR Code */}
              {qrCodeUrl && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">QR Code</label>
                  <div className="flex justify-center">
                    <img src={qrCodeUrl} alt="QR Code" className="border border-gray-200 rounded-lg" />
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    // Simulate sharing
                    setShowShareModal(false);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all"
                >
                  Share More
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}