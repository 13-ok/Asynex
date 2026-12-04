import React, { useState } from 'react';
import { store } from '../services/store';
import { BillingInvoice, PaymentMethod, PaymentStatus, School } from '../types';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Receipt,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Filter,
  Plus,
  Printer,
  Download,
  Building2,
  Sparkles,
  Percent,
  Landmark,
  ArrowUpRight,
  Send,
  XCircle,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ASYNEX_LOGO } from '../assets/logo';

export const AsynexBillingDashboard: React.FC = () => {
  const [invoices, setInvoices] = useState<BillingInvoice[]>(store.getInvoices());
  const [schools, setSchools] = useState<School[]>(store.getSchools());
  const [summary, setSummary] = useState(store.getFinancialSummary());

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'due' | 'overdue'>('all');
  const [planFilter, setPlanFilter] = useState<'all' | 'basic' | 'standard' | 'enterprise'>('all');

  // Modal states
  const [selectedInvoice, setSelectedInvoice] = useState<BillingInvoice | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<BillingInvoice | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  // Create Invoice Form states
  const [createSchoolId, setCreateSchoolId] = useState(schools[0]?.id || '');
  const [createPlan, setCreatePlan] = useState<'basic' | 'standard' | 'enterprise'>('standard');
  const [createCustomAmount, setCreateCustomAmount] = useState<number>(50000);
  const [createIssueDate, setCreateIssueDate] = useState('2081-01-01');
  const [createDueDate, setCreateDueDate] = useState('2081-01-30');
  const [createStatus, setCreateStatus] = useState<PaymentStatus>('due');
  const [createDescription, setCreateDescription] = useState('Asynex Siksha CAS Annual Platform Subscription');
  const [createNotes, setCreateNotes] = useState('');

  // Toast / Copy helper
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const refreshAll = () => {
    setInvoices(store.getInvoices());
    setSchools(store.getSchools());
    setSummary(store.getFinancialSummary());
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const showNotification = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Filtered invoices
  const filteredInvoices = invoices.filter((inv) => {
    if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
    if (planFilter !== 'all' && inv.plan !== planFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNo = inv.invoiceNumber?.toLowerCase().includes(q);
      const matchSchool = inv.schoolName?.toLowerCase().includes(q);
      const matchMuni = inv.municipality?.toLowerCase().includes(q);
      const matchContact = inv.billingContactEmail?.toLowerCase().includes(q) || inv.billingContactName?.toLowerCase().includes(q);
      return matchNo || matchSchool || matchMuni || matchContact;
    }
    return true;
  });

  // Handle Mark as Paid
  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;

    store.markInvoicePaid(paymentModalInvoice.id, paymentMethod, paymentReference.trim() || undefined);
    refreshAll();
    setPaymentModalInvoice(null);
    setPaymentReference('');
    showNotification(`Payment recorded for Invoice ${paymentModalInvoice.invoiceNumber}. School access verified.`);
  };

  // Handle Create Invoice
  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSchool = schools.find((s) => s.id === createSchoolId);
    if (!targetSchool) return;

    const price = Number(createCustomAmount) || 50000;
    const invNo = `INV-2081-${Math.floor(100 + Math.random() * 900)}`;

    store.createInvoice({
      invoiceNumber: invNo,
      schoolId: targetSchool.id,
      schoolName: targetSchool.name,
      schoolCode: targetSchool.schoolCode,
      municipality: targetSchool.municipality,
      plan: createPlan,
      amount: price,
      taxAmount: 0,
      totalAmount: price,
      issueDate: createIssueDate,
      dueDate: createDueDate,
      status: createStatus,
      items: [
        {
          id: `item-${Date.now()}`,
          description: createDescription,
          quantity: 1,
          unitPrice: price,
          total: price,
        },
      ],
      billingContactName: targetSchool.principalName,
      billingContactEmail: targetSchool.principalEmail,
      billingContactPhone: targetSchool.contact,
      notes: createNotes || `Official invoice for ${targetSchool.name}`,
    });

    refreshAll();
    setShowCreateModal(false);
    showNotification(`Generated invoice ${invNo} for ${targetSchool.name}.`);
  };

  // Export Financial CSV
  const handleExportCSV = () => {
    let csv = `InvoiceNumber,SchoolName,Municipality,Plan,TotalAmountNPR,Status,IssueDate,DueDate,PaidDate,PaymentMethod,Reference\n`;
    invoices.forEach((inv) => {
      csv += `"${inv.invoiceNumber}","${inv.schoolName}","${inv.municipality || 'N/A'}","${inv.plan}",${inv.totalAmount},"${inv.status}","${inv.issueDate}","${inv.dueDate}","${inv.paidDate || ''}","${inv.paymentMethod || ''}","${inv.paymentReference || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `asynex_cas_financial_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Financial ledger exported to CSV successfully.');
  };

  return (
    <div className="space-y-6">

      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="font-medium">{actionNotice}</span>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Superadmin Confidential
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-medium">Fiscal Year 2081/82 BS</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Finance & Institutional Billing Intelligence</span>
            </h2>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Real-time multi-tenant SaaS subscription contracts, revenue recognition, institutional collection pipeline, and VAT invoicing for Asynex Siksha CAS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-10 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Ledger (.CSV)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-sm"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Issue New Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Executive Financial Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Gross Contract ARR */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gross ARR</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-slate-900 mt-2 font-mono">
            रु {summary.totalGrossARR.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span>Contracted annual value</span>
          </div>
        </div>

        {/* Realized Collected */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Cash Collected</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-emerald-700 mt-2 font-mono">
            रु {summary.totalCollected.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1">
            {summary.paidInvoicesCount} invoices cleared
          </div>
        </div>

        {/* Pending Receivables */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Pending Due</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-amber-700 mt-2 font-mono">
            रु {summary.totalDue.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-600 mt-1">
            {summary.dueInvoicesCount} awaiting payment
          </div>
        </div>

        {/* Overdue at Risk */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Overdue</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-rose-600 mt-2 font-mono">
            रु {summary.totalOverdue.toLocaleString()}
          </div>
          <div className="text-[11px] text-rose-500 mt-1">
            {summary.overdueInvoicesCount} past grace period
          </div>
        </div>

        {/* Monthly Run Rate (MRR) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">Monthly MRR</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-bold text-indigo-950 mt-2 font-mono">
            रु {summary.mrr.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            SaaS monthly run-rate
          </div>
        </div>

        {/* Collection Efficiency Rate */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Collection Rate</span>
              <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            <div className="text-lg sm:text-xl font-bold text-slate-900 mt-2 font-mono">
              {summary.collectionRate}%
            </div>
          </div>
          
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, summary.collectionRate)}%` }}
            />
          </div>
        </div>

      </div>

      {/* Section 2: Plan Breakdown & Regional Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Plan Performance (Col 1 & 2) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Subscription Tier Revenue Contribution</h3>
              <p className="text-xs text-slate-500">Breakdown of active school plans and recurring revenue generation.</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Total Enrolled: {schools.length} Schools
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            
            {/* Basic Plan */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] uppercase">
                  Basic Tier
                </span>
                <span className="text-xs font-bold text-slate-900 font-mono">
                  {summary.planBreakdown.basic.count} Schools
                </span>
              </div>
              <div>
                <div className="text-lg font-bold text-slate-900 font-mono">
                  रु {summary.planBreakdown.basic.revenue.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500">रु 25,000 / school / yr • &lt;100 students</div>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-slate-700 h-1.5 rounded-full"
                  style={{
                    width: `${summary.totalGrossARR > 0 ? (summary.planBreakdown.basic.revenue / summary.totalGrossARR) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Standard Plan */}
            <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] uppercase">
                  Standard Tier
                </span>
                <span className="text-xs font-bold text-blue-900 font-mono">
                  {summary.planBreakdown.standard.count} Schools
                </span>
              </div>
              <div>
                <div className="text-lg font-bold text-blue-900 font-mono">
                  रु {summary.planBreakdown.standard.revenue.toLocaleString()}
                </div>
                <div className="text-[11px] text-blue-700">रु 50,000 / school / yr • 100-300 students</div>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{
                    width: `${summary.totalGrossARR > 0 ? (summary.planBreakdown.standard.revenue / summary.totalGrossARR) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold text-[10px] uppercase">
                  Enterprise Tier
                </span>
                <span className="text-xs font-bold text-purple-900 font-mono">
                  {summary.planBreakdown.enterprise.count} Schools
                </span>
              </div>
              <div>
                <div className="text-lg font-bold text-purple-900 font-mono">
                  रु {summary.planBreakdown.enterprise.revenue.toLocaleString()}
                </div>
                <div className="text-[11px] text-purple-700">रु 95,000 / school / yr • Unlimited + Branding</div>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-purple-600 h-1.5 rounded-full"
                  style={{
                    width: `${summary.totalGrossARR > 0 ? (summary.planBreakdown.enterprise.revenue / summary.totalGrossARR) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

          </div>

          {/* Collection Status Summary Bar */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                Collected: रु {summary.totalCollected.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                Pending: रु {summary.totalDue.toLocaleString()}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                Overdue: रु {summary.totalOverdue.toLocaleString()}
              </span>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-2 flex overflow-hidden">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${summary.totalGrossARR > 0 ? (summary.totalCollected / summary.totalGrossARR) * 100 : 0}%` }}
                title="Paid"
              />
              <div
                className="bg-amber-500 h-full"
                style={{ width: `${summary.totalGrossARR > 0 ? (summary.totalDue / summary.totalGrossARR) * 100 : 0}%` }}
                title="Due"
              />
              <div
                className="bg-rose-500 h-full"
                style={{ width: `${summary.totalGrossARR > 0 ? (summary.totalOverdue / summary.totalGrossARR) * 100 : 0}%` }}
                title="Overdue"
              />
            </div>
          </div>
        </div>

        {/* Municipality / Regional Breakdown (Col 3) */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Municipal Revenue Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500">Distribution across local government municipalities.</p>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] pr-1">
            {summary.municipalBreakdown.map((muni, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 truncate max-w-[150px]">{muni.municipality}</span>
                  <span className="font-mono font-bold text-slate-800">रु {muni.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{muni.schoolCount} {muni.schoolCount === 1 ? 'school' : 'schools'}</span>
                  <span className="text-emerald-700 font-medium">Cleared: रु {muni.collectedAmount.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Corporate PAN / VAT: <strong>609823412</strong></span>
            <span className="font-semibold text-blue-700">Asynex Technologies</span>
          </div>
        </div>

      </div>

      {/* Section 3: Invoicing Ledger & Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        
        {/* Ledger Header & Search/Filter Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Institutional Invoices & Billing Ledger</h3>
              <p className="text-xs text-slate-500">Complete record of school subscription invoices, clearance dates, and payment methods.</p>
            </div>

            {/* Status Segmented Filter */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 text-xs font-semibold self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  statusFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({invoices.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('paid')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  statusFilter === 'paid' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paid ({summary.paidInvoicesCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('due')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  statusFilter === 'due' ? 'bg-white text-amber-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pending Due ({summary.dueInvoicesCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('overdue')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  statusFilter === 'overdue' ? 'bg-white text-rose-800 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Overdue ({summary.overdueInvoicesCount})
              </button>
            </div>
          </div>

          {/* Search Bar & Secondary Plan Filter */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by invoice number, school name, municipality, or principal email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as any)}
                className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
              >
                <option value="all">All Plan Tiers</option>
                <option value="basic">Basic (रु 25,000)</option>
                <option value="standard">Standard (रु 50,000)</option>
                <option value="enterprise">Enterprise (रु 95,000)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="p-3.5 pl-6 font-semibold">Invoice #</th>
                <th className="p-3.5 font-semibold">School & Contact</th>
                <th className="p-3.5 font-semibold">Tier</th>
                <th className="p-3.5 font-semibold">Amount (NPR)</th>
                <th className="p-3.5 font-semibold">Dates (BS)</th>
                <th className="p-3.5 font-semibold">Billing Status</th>
                <th className="p-3.5 font-semibold">Payment Clearance</th>
                <th className="p-3.5 pr-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 italic">
                    No billing invoices match the active filters.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isPaid = inv.status === 'paid';
                  const isOverdue = inv.status === 'overdue';
                  const isDue = inv.status === 'due';

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/60 transition">
                      
                      {/* Invoice No */}
                      <td className="p-3.5 pl-6">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-slate-900 select-all">{inv.invoiceNumber}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(inv.id, inv.invoiceNumber)}
                            title="Copy Invoice Number"
                            className="text-slate-400 hover:text-slate-700 p-0.5 rounded transition"
                          >
                            {copiedKey === inv.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                        <div className="text-[10px] text-slate-400">{inv.schoolCode ? `EMIS: ${inv.schoolCode}` : 'SaaS Billing'}</div>
                      </td>

                      {/* School & Contact */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{inv.schoolName}</div>
                        <div className="text-[11px] text-slate-500">{inv.municipality || 'Municipality'} • {inv.billingContactEmail || 'billing@school.edu.np'}</div>
                      </td>

                      {/* Plan Tier */}
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          inv.plan === 'enterprise'
                            ? 'bg-purple-100 text-purple-800'
                            : inv.plan === 'standard'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {inv.plan}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="p-3.5">
                        <span className="font-mono font-bold text-slate-900 text-xs">
                          रु {Number(inv.totalAmount).toLocaleString()}
                        </span>
                      </td>

                      {/* Dates */}
                      <td className="p-3.5 text-slate-600">
                        <div className="text-[11px]">Issued: <strong className="font-mono">{inv.issueDate}</strong></div>
                        <div className="text-[11px] text-slate-400">Due: <span className="font-mono">{inv.dueDate}</span></div>
                      </td>

                      {/* Billing Status */}
                      <td className="p-3.5">
                        {isPaid && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Paid</span>
                          </span>
                        )}
                        {isDue && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Pending Due</span>
                          </span>
                        )}
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold animate-pulse">
                            <AlertCircle className="w-3 h-3 text-rose-600" />
                            <span>Overdue</span>
                          </span>
                        )}
                      </td>

                      {/* Payment Clearance */}
                      <td className="p-3.5 text-slate-600">
                        {isPaid ? (
                          <div>
                            <div className="font-semibold text-slate-800 text-[11px] capitalize">
                              {inv.paymentMethod ? inv.paymentMethod.replace('_', ' ') : 'Bank Transfer'}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {inv.paymentReference || `Paid on ${inv.paidDate || inv.dueDate}`}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Awaiting clearance</span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="p-3.5 pr-6 text-right space-x-1.5 whitespace-nowrap">
                        
                        {/* Official Receipt / Invoice Modal */}
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(inv)}
                          className="h-8 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 transition"
                          title="View Official Corporate Invoice Receipt"
                        >
                          <Receipt className="w-3.5 h-3.5 text-slate-500" />
                          <span>View Invoice</span>
                        </button>

                        {/* Record Payment (if not paid) */}
                        {!isPaid ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentModalInvoice(inv);
                              setPaymentReference('');
                            }}
                            className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition shadow-2xs"
                            title="Record Payment as Paid"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Record Payment</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Reset status of invoice ${inv.invoiceNumber} to PENDING DUE?`)) {
                                store.updateInvoiceStatus(inv.id, 'due');
                                refreshAll();
                                showNotification(`Invoice ${inv.invoiceNumber} reset to DUE.`);
                              }
                            }}
                            className="h-8 px-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 text-[11px] inline-flex items-center transition"
                            title="Reset to Pending"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}

                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: OFFICIAL CORPORATE INVOICE RECEIPT (PRINTABLE / SHAREABLE)        */}
      {/* ========================================================================= */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            
            {/* Modal Actions Header (Hidden in Print) */}
            <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-xs uppercase tracking-wider">Official Invoice Document • {selectedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Official Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white transition"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet Body */}
            <div className="p-8 space-y-6 text-slate-900 text-xs">
              
              {/* Corporate Brand Header */}
              <div className="flex items-start justify-between border-b border-slate-200 pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <img src={ASYNEX_LOGO} alt="Asynex" className="w-8 h-8 rounded-lg shadow-2xs" />
                    <div>
                      <div className="font-bold text-slate-900 text-base tracking-tight leading-tight">Asynex Technologies Pvt. Ltd.</div>
                      <div className="text-[11px] text-slate-500">Educational Cloud & Institutional Assessment Solutions</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                    Corporate PAN / VAT: <strong>609823412</strong> • Reg. No: 198273/076/077<br />
                    Bardaghat, Nepal • Email: asynex.catalyst@gmail.com • Phone: 9821439813 / 9828631698
                  </div>
                </div>

                {/* Status Stamp */}
                <div className="text-right">
                  <div className="font-mono font-bold text-lg text-slate-900">{selectedInvoice.invoiceNumber}</div>
                  <div className="text-[11px] text-slate-500">Date: {selectedInvoice.issueDate} BS</div>
                  <div className="mt-2">
                    {selectedInvoice.status === 'paid' ? (
                      <span className="inline-block px-3 py-1 rounded-lg border-2 border-emerald-600 text-emerald-700 font-bold uppercase tracking-widest text-xs rotate-[-2deg] bg-emerald-50/50">
                        ✓ PAID IN FULL
                      </span>
                    ) : selectedInvoice.status === 'overdue' ? (
                      <span className="inline-block px-3 py-1 rounded-lg border-2 border-rose-600 text-rose-700 font-bold uppercase tracking-widest text-xs rotate-[-2deg] bg-rose-50/50">
                        ! OVERDUE
                      </span>
                    ) : (
                      <span className="inline-block px-3 py-1 rounded-lg border-2 border-amber-600 text-amber-700 font-bold uppercase tracking-widest text-xs rotate-[-2deg] bg-amber-50/50">
                        PAYMENT DUE
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Billed To & School Information */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">BILLED TO (विद्यालय विवरण)</div>
                  <div className="font-bold text-slate-900 text-sm">{selectedInvoice.schoolName}</div>
                  <div className="text-slate-600">{selectedInvoice.municipality || 'Municipality'} • EMIS: {selectedInvoice.schoolCode || '270450012'}</div>
                  <div className="text-slate-500 font-mono text-[11px]">{selectedInvoice.billingContactEmail}</div>
                  {selectedInvoice.billingContactPhone && (
                    <div className="text-slate-500 text-[11px]">{selectedInvoice.billingContactPhone}</div>
                  )}
                </div>

                <div className="space-y-1 text-right">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">INVOICE SPECIFICATIONS</div>
                  <div className="text-slate-700">Service Plan: <strong className="uppercase">{selectedInvoice.plan} Tier</strong></div>
                  <div className="text-slate-700">Due Date: <strong className="font-mono">{selectedInvoice.dueDate} BS</strong></div>
                  {selectedInvoice.paidDate && (
                    <div className="text-emerald-700 font-semibold">Payment Cleared: {selectedInvoice.paidDate} BS</div>
                  )}
                  {selectedInvoice.paymentReference && (
                    <div className="text-slate-500 font-mono text-[11px]">Txn Ref: {selectedInvoice.paymentReference}</div>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <th className="p-3 pl-4">Description / Service Item</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Rate (NPR)</th>
                      <th className="p-3 pr-4 text-right">Total (NPR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                      selectedInvoice.items.map((item, i) => (
                        <tr key={i}>
                          <td className="p-3 pl-4">
                            <div className="font-bold text-slate-900">{item.description}</div>
                            <div className="text-[11px] text-slate-500">Continuous Assessment System (CAS Grade 1-5) Cloud SaaS Platform</div>
                          </td>
                          <td className="p-3 text-center font-mono">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">रु {Number(item.unitPrice).toLocaleString()}</td>
                          <td className="p-3 pr-4 text-right font-mono font-bold text-slate-900">
                            रु {Number(item.total).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="p-3 pl-4 font-bold text-slate-900">
                          Asynex Siksha CAS Annual Platform Subscription ({selectedInvoice.plan.toUpperCase()} Tier)
                        </td>
                        <td className="p-3 text-center font-mono">1</td>
                        <td className="p-3 text-right font-mono">रु {Number(selectedInvoice.amount).toLocaleString()}</td>
                        <td className="p-3 pr-4 text-right font-mono font-bold text-slate-900">
                          रु {Number(selectedInvoice.totalAmount).toLocaleString()}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals & Calculations */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-slate-600 text-xs">
                    <span>Subtotal:</span>
                    <span className="font-mono">रु {Number(selectedInvoice.amount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-xs">
                    <span>VAT (13%):</span>
                    <span className="font-mono">{selectedInvoice.taxAmount > 0 ? `रु ${selectedInvoice.taxAmount.toLocaleString()}` : 'Exempt (Edu. Non-Profit)'}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 text-sm pt-2 border-t border-slate-200">
                    <span>Total Payable:</span>
                    <span className="font-mono text-emerald-800">रु {Number(selectedInvoice.totalAmount).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Corporate Banking & Remittance Details */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-[11px]">
                <div className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                  <Landmark className="w-3.5 h-3.5 text-blue-600" />
                  <span>Corporate Bank Transfer & Digital Clearance Details</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-slate-600">
                  <div>
                    Bank: <strong>Nabil Bank Limited</strong><br />
                    Account Name: <strong>Asynex Technologies Pvt. Ltd.</strong><br />
                    Account Number: <strong className="font-mono select-all">00100175000000</strong>
                  </div>
                  <div>
                    Branch: <strong>Bardaghat Branch, Nepal</strong><br />
                    eSewa / Khalti Merchant: <strong>asynex_siksha</strong><br />
                    Swift Code: <strong>NABILNPKA</strong>
                  </div>
                </div>
              </div>

              {/* Authorized Signature Footer */}
              <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <div>
                  Generated electronically by Asynex Platform Engine.<br />
                  Valid without physical signature under Electronic Transactions Act 2063.
                </div>
                <div className="text-right">
                  <div className="font-serif italic font-bold text-slate-900 text-sm">Asynex Finance Comptroller</div>
                  <div className="text-[10px] text-slate-400">Head of Institutional Billing</div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between print:hidden">
              <span className="text-[11px] text-slate-500">
                School ID: <code>{selectedInvoice.schoolId}</code>
              </span>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-xs text-slate-700"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: RECORD PAYMENT (CLEAR INVOICE AS PAID)                           */}
      {/* ========================================================================= */}
      {paymentModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Record Subscription Payment</h3>
                  <p className="text-[11px] text-slate-500">{paymentModalInvoice.invoiceNumber} • {paymentModalInvoice.schoolName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalInvoice(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3.5 text-xs">
              <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <span className="text-emerald-900 font-semibold">Payable Amount:</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">
                  रु {Number(paymentModalInvoice.totalAmount).toLocaleString()}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  required
                >
                  <option value="bank_transfer">Bank Wire / Transfer (Nabil, Global IME, etc.)</option>
                  <option value="esewa">eSewa Mobile Wallet</option>
                  <option value="khalti">Khalti Digital Wallet</option>
                  <option value="cheque">Official School Cheque</option>
                  <option value="cash">Direct Cash Clearance</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transaction Reference / Cheque No.</label>
                <input
                  type="text"
                  placeholder="e.g. NABIL-TXN-984712 or CHQ-0029148"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Bank transaction reference or receipt code for audit trail.</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Clearance Date (BS / AD)</label>
                <input
                  type="text"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPaymentModalInvoice(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm Clearance & Mark Paid</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ISSUE NEW INVOICE                                                */}
      {/* ========================================================================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Issue Institutional Subscription Invoice</h3>
                  <p className="text-[11px] text-slate-500">Generate a billing invoice for school onboarding or annual renewal.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3.5 text-xs">
              
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Participating School</label>
                <select
                  value={createSchoolId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    setCreateSchoolId(sid);
                    const sc = schools.find((s) => s.id === sid);
                    if (sc) {
                      setCreatePlan(sc.plan || 'standard');
                      const planPrices = { basic: 25000, standard: 50000, enterprise: 95000 };
                      setCreateCustomAmount(planPrices[sc.plan] || 50000);
                    }
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  required
                >
                  {schools.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name} ({sc.municipality}) • Plan: {sc.plan?.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Plan Tier</label>
                  <select
                    value={createPlan}
                    onChange={(e) => {
                      const p = e.target.value as any;
                      setCreatePlan(p);
                      const planPrices = { basic: 25000, standard: 50000, enterprise: 95000 };
                      setCreateCustomAmount(planPrices[p] || 50000);
                    }}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option value="basic">Basic (रु 25,000 / yr)</option>
                    <option value="standard">Standard (रु 50,000 / yr)</option>
                    <option value="enterprise">Enterprise (रु 95,000 / yr)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Invoice Total Amount (NPR)</label>
                  <input
                    type="number"
                    value={createCustomAmount}
                    onChange={(e) => setCreateCustomAmount(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Issue Date (BS)</label>
                  <input
                    type="text"
                    value={createIssueDate}
                    onChange={(e) => setCreateIssueDate(e.target.value)}
                    placeholder="2081-01-01"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Due Date (BS)</label>
                  <input
                    type="text"
                    value={createDueDate}
                    onChange={(e) => setCreateDueDate(e.target.value)}
                    placeholder="2081-01-30"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Line Item Description</label>
                <input
                  type="text"
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Initial Status</label>
                <select
                  value={createStatus}
                  onChange={(e) => setCreateStatus(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                >
                  <option value="due">Pending Due (Default)</option>
                  <option value="paid">Already Paid (Cleared)</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Generate & Save Invoice</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

