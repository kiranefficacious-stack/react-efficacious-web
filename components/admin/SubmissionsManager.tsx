import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail, Briefcase, User, Phone, MapPin, Search, RefreshCw,
  Trash2, Download, FileText, Clock, ExternalLink, Inbox,
  X, Copy, CheckCircle2, MessageSquare
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  mobile: string;
  address: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface CareerAppItem {
  id: number;
  name: string;
  email: string;
  mobile: string;
  address: string;
  position: string;
  message: string;
  resumeName: string;
  resumeSize: string;
  createdAt: string;
}

type UnifiedSubmission = {
  uid: string;
  sourceId: number;
  kind: 'inquiry' | 'career';
  categoryLabel: string;
  name: string;
  email: string;
  mobile: string;
  address: string;
  title: string; // Subject or Applied Position
  message: string;
  resumeName?: string;
  resumeSize?: string;
  createdAt: string;
};

const SubmissionsManager: React.FC = () => {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [careers, setCareers] = useState<CareerAppItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'inquiry' | 'career'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<UnifiedSubmission | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [inqData, carData] = await Promise.all([
        api.getInquiries(),
        api.getCareers(),
      ]);
      setInquiries(Array.isArray(inqData) ? inqData : []);
      setCareers(Array.isArray(carData) ? carData : []);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to load form submissions.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, []);

  const unifiedList: UnifiedSubmission[] = useMemo(() => {
    const mappedInquiries: UnifiedSubmission[] = inquiries.map((inq) => {
      const subjLower = (inq.subject || '').toLowerCase();
      let categoryLabel = 'Contact Inquiry';
      if (subjLower.includes('outsourcing') || subjLower.includes('mvp') || subjLower.includes('scope')) {
        categoryLabel = 'Outsourcing Lead';
      } else if (
        subjLower.includes('demo') ||
        subjLower.includes('school') ||
        subjLower.includes('restaurant') ||
        subjLower.includes('queue') ||
        subjLower.includes('inquiry:')
      ) {
        categoryLabel = 'Product / Demo Lead';
      }

      return {
        uid: `inq-${inq.id}`,
        sourceId: inq.id,
        kind: 'inquiry',
        categoryLabel,
        name: inq.name || 'Visitor',
        email: inq.email || '',
        mobile: inq.mobile || '',
        address: inq.address || '',
        title: inq.subject || 'General Inquiry',
        message: inq.message || '',
        createdAt: inq.createdAt,
      };
    });

    const mappedCareers: UnifiedSubmission[] = careers.map((app) => ({
      uid: `car-${app.id}`,
      sourceId: app.id,
      kind: 'career',
      categoryLabel: 'Job Candidate',
      name: app.name || 'Candidate',
      email: app.email || '',
      mobile: app.mobile || '',
      address: app.address || '',
      title: app.position || 'Open Role',
      message: app.message || '',
      resumeName: app.resumeName || '',
      resumeSize: app.resumeSize || '',
      createdAt: app.createdAt,
    }));

    return [...mappedInquiries, ...mappedCareers].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [inquiries, careers]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedList.filter((item) => {
      if (filterTab !== 'all' && item.kind !== filterTab) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [unifiedList, filterTab, searchQuery]);

  const handleDelete = async (item: UnifiedSubmission) => {
    if (!window.confirm(`Delete submission from "${item.name}"? This cannot be undone.`)) {
      return;
    }

    setDeletingUid(item.uid);
    try {
      if (item.kind === 'inquiry') {
        await api.deleteInquiry(item.sourceId);
        setInquiries((prev) => prev.filter((x) => x.id !== item.sourceId));
      } else {
        await api.deleteCareerApplication(item.sourceId);
        setCareers((prev) => prev.filter((x) => x.id !== item.sourceId));
      }
      if (selectedItem?.uid === item.uid) setSelectedItem(null);
      showToast('success', 'Submission deleted.');
    } catch {
      showToast('error', 'Failed to delete record.');
    } finally {
      setDeletingUid(null);
    }
  };

  const handleExportCsv = () => {
    if (filteredList.length === 0) {
      showToast('warning', 'No records to export.');
      return;
    }

    const esc = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const headers = ['Type', 'Category', 'Name', 'Email', 'Mobile', 'Location/Company', 'Subject/Position', 'Resume', 'Message', 'Submitted At'];
    const rows = filteredList.map((r) => [
      esc(r.kind),
      esc(r.categoryLabel),
      esc(r.name),
      esc(r.email),
      esc(r.mobile),
      esc(r.address),
      esc(r.title),
      esc(r.resumeName ? `${r.resumeName} (${r.resumeSize || ''})` : ''),
      esc(r.message),
      esc(new Date(r.createdAt).toLocaleString()),
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `efficacious-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', `Exported ${filteredList.length} submission(s) to CSV.`);
  };

  const copyContactDetails = async (item: UnifiedSubmission) => {
    const summary = `Name: ${item.name}\nEmail: ${item.email}\nPhone: ${item.mobile || 'N/A'}\nLocation/Org: ${item.address || 'N/A'}\nSubject/Role: ${item.title}\nMessage:\n${item.message}`;
    try {
      await navigator.clipboard.writeText(summary);
      showToast('success', 'Copied contact details to clipboard.');
    } catch {
      showToast('error', 'Unable to copy to clipboard.');
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Inbox className="text-brand-600" size={26} />
            Customer Inquiries &amp; Candidate Applications
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            All client messages, demo requests, project inquiries, and candidate job applications submitted via website forms.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Submissions</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{unifiedList.length}</h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <Inbox size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Clients &amp; Inquiries</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{inquiries.length}</h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Mail size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Job Candidates</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{careers.length}</h3>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Briefcase size={22} />
          </div>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: `All (${unifiedList.length})` },
            { id: 'inquiry' as const, label: `Clients & Leads (${inquiries.length})` },
            { id: 'career' as const, label: `Candidates (${careers.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, phone, subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </div>
      </div>

      {/* Submissions List / Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-3">
            <RefreshCw size={26} className="animate-spin text-brand-500" />
            <p className="text-sm font-medium">Loading submissions...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center px-6">
            <Inbox size={40} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No submissions found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {searchQuery
                ? 'Try clearing your search filter.'
                : 'Submissions from Contact, Careers, Software Outsourcing, and Product Demo forms will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Type</th>
                  <th className="py-3.5 px-5">Person / Client / Candidate</th>
                  <th className="py-3.5 px-5">Contact Info</th>
                  <th className="py-3.5 px-5">Subject / Position</th>
                  <th className="py-3.5 px-5">Submitted</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredList.map((item) => (
                  <tr
                    key={item.uid}
                    onClick={() => setSelectedItem(item)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          item.kind === 'career'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/70'
                            : item.categoryLabel === 'Outsourcing Lead'
                            ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200/70 dark:border-purple-800/70'
                            : item.categoryLabel === 'Product / Demo Lead'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/70'
                            : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 border border-sky-200/70 dark:border-sky-800/70'
                        }`}
                      >
                        {item.kind === 'career' ? <Briefcase size={11} /> : <Mail size={11} />}
                        {item.categoryLabel}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                      {item.address && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate max-w-[200px]">
                          <MapPin size={11} className="shrink-0" />
                          {item.address}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      <a
                        href={`mailto:${item.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-brand-600 dark:text-brand-400 font-medium hover:underline block text-xs"
                      >
                        {item.email}
                      </a>
                      {item.mobile && (
                        <a
                          href={`tel:${item.mobile}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1 mt-0.5 hover:text-slate-800 dark:hover:text-slate-200"
                        >
                          <Phone size={11} />
                          {item.mobile}
                        </a>
                      )}
                    </td>

                    <td className="py-4 px-5 max-w-[260px]">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.title}</p>
                      {item.resumeName && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                          <FileText size={11} />
                          {item.resumeName} {item.resumeSize ? `(${item.resumeSize})` : ''}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        {formatDate(item.createdAt)}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setSelectedItem(item)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-950/50 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-brand-600 transition-colors cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          disabled={deletingUid === item.uid}
                          title="Delete submission"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Details Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          onClick={() => setSelectedItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold">
                  <User size={20} />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    {selectedItem.categoryLabel}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    {selectedItem.name}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Email Address</p>
                  <a
                    href={`mailto:${selectedItem.email}`}
                    className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline break-all mt-0.5 inline-block"
                  >
                    {selectedItem.email}
                  </a>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Phone / Mobile</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedItem.mobile || 'Not provided'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {selectedItem.kind === 'career' ? 'Applied Position' : 'Subject / Product'}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedItem.title}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Location / Organization</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {selectedItem.address || 'Not provided'}
                  </p>
                </div>
              </div>

              {selectedItem.resumeName && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="text-emerald-600 dark:text-emerald-400" size={20} />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        Resume / CV Attached (Delivered via Email)
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {selectedItem.resumeName}{' '}
                        {selectedItem.resumeSize && (
                          <span className="text-xs text-slate-500">({selectedItem.resumeSize})</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="text-emerald-500" size={18} />
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <MessageSquare size={13} />
                  {selectedItem.kind === 'career' ? 'Cover Letter / Notes' : 'Message & Requirements'}
                </h4>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {selectedItem.message || 'No additional message provided.'}
                </div>
              </div>

              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Clock size={12} />
                Submitted on {formatDate(selectedItem.createdAt)}
              </p>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => copyContactDetails(selectedItem)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Copy size={14} />
                Copy Details
              </button>

              <div className="flex items-center gap-2.5">
                <a
                  href={`mailto:${selectedItem.email}?subject=${encodeURIComponent(`Re: ${selectedItem.title}`)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Mail size={14} />
                  Reply via Email
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionsManager;
