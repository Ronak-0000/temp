import React, { useState } from 'react';
import { LegalCase } from '../types';
import { TextType } from './animations/TextType';

interface MyFilingsDashboardProps {
  cases: LegalCase[];
  onSelectCase: (caseId: string) => void;
  onNewFiling: () => void;
  onDownloadPDF: (legalCase: LegalCase) => void;
  onShareCase: (legalCase: LegalCase) => void;
  onOpenQuickAction: (action: 'appeal' | 'history' | 'rulebooks') => void;
}

export const MyFilingsDashboard: React.FC<MyFilingsDashboardProps> = ({
  cases,
  onSelectCase,
  onNewFiling,
  onDownloadPDF,
  onShareCase,
  onOpenQuickAction,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const activeCasesCount = cases.length;
  const stressTestedCount = cases.filter((c) => c.score >= 90 || c.status === 'stress_tested').length;
  const upcomingDeadlinesCount = cases.filter((c) => c.statusType === 'urgent' || c.daysRemaining <= 3).length;

  const filteredCases = cases.filter((c) => {
    const matchesFilter = filterCategory === 'all' || c.category.toLowerCase().includes(filterCategory.toLowerCase());
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="w-full flex-grow max-w-[1280px] mx-auto px-4 sm:px-8 md:px-10 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-headline text-[28px] sm:text-[36px] font-bold text-[#0F172A] tracking-tight">
            My CaseLoop
          </h1>
          <p className="text-[15px] text-[#64748B] mt-1 min-h-[24px]">
            <TextType
              text="Manage your active filings, track deadlines, and review case status."
              typingSpeed={22}
              startDelay={200}
              showCursor={true}
              cursor="▍"
              cursorClassName="text-[#006c4a]"
            />
          </p>
        </div>

        <button
          onClick={onNewFiling}
          className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[14px] font-medium px-5 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>New Filing</span>
        </button>
      </section>

      {/* Bento Grid Dashboard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Summary Stats (12 cols) */}
        <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Active Cases */}
          <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-[#DAE2FD] rounded-lg flex items-center justify-center text-[#131B2E]">
              <span className="material-symbols-outlined filled text-[24px]">folder_open</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Active Cases</p>
              <p className="font-headline text-[26px] font-bold text-[#0F172A]">{activeCasesCount}</p>
            </div>
          </div>

          {/* Stress-Tested */}
          <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-[#85F8C4] rounded-lg flex items-center justify-center text-[#002114]">
              <span className="material-symbols-outlined filled text-[24px]">task_alt</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Stress-Tested</p>
              <p className="font-headline text-[26px] font-bold text-[#0F172A]">{stressTestedCount}</p>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 bg-[#FFDAD6] rounded-lg flex items-center justify-center text-[#93000A]">
              <span className="material-symbols-outlined filled text-[24px]">warning</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Upcoming Deadlines</p>
              <p className="font-headline text-[26px] font-bold text-[#BA1A1A]">{upcomingDeadlinesCount}</p>
            </div>
          </div>
        </div>

        {/* Active Filings List (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E2E8F0]">
            <h2 className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider">
              Active Filings ({filteredCases.length})
            </h2>

            {/* Quick search/filter within active filings */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search filings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-[12px] bg-white border border-[#CBD5E1] rounded-md px-2.5 py-1 text-[#1E293B] focus:border-[#0F172A] outline-none"
              />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-[12px] bg-white border border-[#CBD5E1] rounded-md px-2 py-1 text-[#475569] cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="civil">Civil Procedure</option>
                <option value="corporate">Corporate</option>
                <option value="records">Public Records</option>
                <option value="consumer">Consumer</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {filteredCases.map((legalCase) => {
              const isUrgent = legalCase.statusType === 'urgent';
              const isSafe = legalCase.statusType === 'success';

              return (
                <div
                  key={legalCase.id}
                  className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-3 relative overflow-hidden group hover:border-[#0F172A] hover:shadow-md transition-all duration-200"
                >
                  {/* Color Accent Indicator Left Bar */}
                  <div
                    className={`absolute top-0 left-0 w-1.5 h-full ${
                      isUrgent
                        ? 'bg-[#BA1A1A]'
                        : isSafe
                        ? 'bg-[#006c4a]'
                        : 'bg-[#0F172A]'
                    }`}
                  ></div>

                  {/* Header Row */}
                  <div className="flex flex-wrap justify-between items-start gap-2 pl-2">
                    <div className="flex gap-2 items-center flex-wrap">
                      <span className="bg-[#F1F5F9] text-[#475569] text-[11px] font-medium px-2 py-1 rounded flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px]">menu_book</span>
                        <span>{legalCase.category}</span>
                      </span>

                      {isUrgent && (
                        <span className="bg-[#BA1A1A]/10 text-[#BA1A1A] text-[11px] font-bold px-2 py-1 rounded">
                          {legalCase.statusBadge}
                        </span>
                      )}

                      {isSafe && (
                        <span className="bg-[#006c4a]/10 text-[#006c4a] text-[11px] font-medium px-2 py-1 rounded flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px] fill">check_circle</span>
                          <span>{legalCase.statusBadge}</span>
                        </span>
                      )}

                      {!isUrgent && !isSafe && (
                        <span className="bg-[#E2E8F0] text-[#334155] text-[11px] font-medium px-2 py-1 rounded">
                          {legalCase.statusBadge}
                        </span>
                      )}
                    </div>

                    {/* Deadline or Date */}
                    {isUrgent ? (
                      <span className="bg-[#BA1A1A]/10 text-[#BA1A1A] text-[12px] font-medium px-3 py-1 rounded-full flex items-center gap-1 border border-[#BA1A1A]/20">
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        <span>{legalCase.deadlineText}</span>
                      </span>
                    ) : (
                      <span className="text-[#64748B] text-[12px] px-2 py-0.5 flex items-center gap-1">
                        <span>{legalCase.deadlineText || `Filed: ${legalCase.filedDate}`}</span>
                      </span>
                    )}
                  </div>

                  {/* Case Content */}
                  <div className="mt-1 pl-2">
                    <h3 className="font-headline text-[18px] font-bold text-[#0F172A] group-hover:text-[#006c4a] transition-colors mb-1">
                      {legalCase.title}
                    </h3>
                    <p className="text-[14px] text-[#475569] line-clamp-2 leading-relaxed">
                      {legalCase.description}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-2 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2 pl-2">
                    <button
                      onClick={() => onSelectCase(legalCase.id)}
                      className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      {legalCase.status === 'drafting' || legalCase.status === 'awaiting_reply'
                        ? 'Resume Drafting'
                        : 'View Filing'}
                    </button>

                    <button
                      onClick={() => onDownloadPDF(legalCase)}
                      className="bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px]">download</span>
                      <span>Download PDF</span>
                    </button>

                    <button
                      onClick={() => onShareCase(legalCase)}
                      className="bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-[13px] font-medium px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ml-auto"
                      title="Share filing with co-counsel or peer"
                    >
                      <span className="material-symbols-outlined text-[17px]">share</span>
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Side Panel (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <h2 className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider pb-2 border-b border-[#E2E8F0]">
            Quick Actions
          </h2>

          <div className="bg-white border border-[#CBD5E1] rounded-xl p-4 shadow-sm">
            <ul className="flex flex-col">
              {/* Action 1: Track Appeal Status */}
              <li
                onClick={() => onOpenQuickAction('appeal')}
                className="py-3 border-b border-[#F1F5F9] last:border-0 flex items-center justify-between group cursor-pointer hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#F1F5F9] flex items-center justify-center text-[#64748B] group-hover:text-[#0F172A] transition-colors">
                    <span className="material-symbols-outlined text-[20px]">track_changes</span>
                  </div>
                  <span className="text-[14px] text-[#0F172A] font-medium">Track Appeal Status</span>
                </div>
                <span className="material-symbols-outlined text-[#94A3B8] group-hover:text-[#0F172A] transition-colors">
                  chevron_right
                </span>
              </li>

              {/* Action 2: Review Revision History */}
              <li
                onClick={() => onOpenQuickAction('history')}
                className="py-3 border-b border-[#F1F5F9] last:border-0 flex items-center justify-between group cursor-pointer hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#F1F5F9] flex items-center justify-center text-[#64748B] group-hover:text-[#0F172A] transition-colors">
                    <span className="material-symbols-outlined text-[20px]">history</span>
                  </div>
                  <span className="text-[14px] text-[#0F172A] font-medium">Review Revision History</span>
                </div>
                <span className="material-symbols-outlined text-[#94A3B8] group-hover:text-[#0F172A] transition-colors">
                  chevron_right
                </span>
              </li>

              {/* Action 3: Access Rulebooks */}
              <li
                onClick={() => onOpenQuickAction('rulebooks')}
                className="py-3 border-b border-[#F1F5F9] last:border-0 flex items-center justify-between group cursor-pointer hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#F1F5F9] flex items-center justify-center text-[#64748B] group-hover:text-[#0F172A] transition-colors">
                    <span className="material-symbols-outlined text-[20px]">gavel</span>
                  </div>
                  <span className="text-[14px] text-[#0F172A] font-medium">Access Rulebooks</span>
                </div>
                <span className="material-symbols-outlined text-[#94A3B8] group-hover:text-[#0F172A] transition-colors">
                  chevron_right
                </span>
              </li>
            </ul>
          </div>

          {/* System Status Banner matching Screenshot 3 */}
          <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-5 relative overflow-hidden shadow-xs">
            <div className="absolute -right-4 -top-4 opacity-5 text-[#0F172A] pointer-events-none">
              <span className="material-symbols-outlined text-[130px]">shield</span>
            </div>

            <h3 className="font-headline font-bold text-[16px] text-[#0F172A] mb-2 relative z-10">
              System Status
            </h3>

            <div className="flex items-center gap-2 text-[#006c4a] text-[13px] font-medium relative z-10">
              <div className="w-2.5 h-2.5 rounded-full bg-[#059669] animate-pulse"></div>
              <span>All systems operational. Courts API connected.</span>
            </div>

            <p className="text-[11.5px] text-[#64748B] mt-2 relative z-10">
              Real-time sync active with Central Sunshine Portal, District Consumer Commission & State E-Filing Hubs.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
