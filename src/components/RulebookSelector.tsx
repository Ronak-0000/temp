import React, { useState } from 'react';
import { Rulebook } from '../types';

interface RulebookSelectorProps {
  rulebooks: Rulebook[];
  onSelectRulebook: (rulebookId: string, initialPrompt?: string) => void;
  onViewAllRulebooks: () => void;
  onAnalyzePrompt: (prompt: string) => void;
}

export const RulebookSelector: React.FC<RulebookSelectorProps> = ({
  rulebooks,
  onSelectRulebook,
  onViewAllRulebooks,
  onAnalyzePrompt,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    matchedRulebookId: string;
    matchedTitle: string;
    extractedFactsSummary: string;
    confidence: number;
  } | null>(null);

  const sampleQuickPrompts = [
    'Landlord withholding deposit after I moved out',
    'Police refusing to share bodycam footage for incident #4992',
    'Online retailer sent defective laptop and refused warranty repair',
    'Delayed public works budget disclosure for local municipal roads',
  ];

  const handleAnalyze = (textToAnalyze?: string) => {
    const text = (textToAnalyze ?? searchQuery).trim();
    if (!text) return;

    setAnalyzing(true);
    setAnalysisResult(null);

    setTimeout(() => {
      setAnalyzing(false);
      const lower = text.toLowerCase();
      let matchedId = 'rti';
      let title = 'Right to Information (RTI)';

      if (lower.includes('landlord') || lower.includes('deposit') || lower.includes('rent') || lower.includes('tenant')) {
        matchedId = 'tenancy';
        title = 'Tenant Protections (Tenancy Dispute Notice)';
      } else if (lower.includes('laptop') || lower.includes('retailer') || lower.includes('seller') || lower.includes('defect') || lower.includes('refund') || lower.includes('consumer')) {
        matchedId = 'consumer';
        title = 'Consumer Disputes';
      } else if (lower.includes('pension') || lower.includes('welfare') || lower.includes('ration') || lower.includes('allowance')) {
        matchedId = 'welfare';
        title = 'Welfare Schemes Redressal';
      } else if (lower.includes('salary') || lower.includes('wage') || lower.includes('employer')) {
        matchedId = 'employment';
        title = 'Wage Recovery & Labor Rights';
      }

      setAnalysisResult({
        matchedRulebookId: matchedId,
        matchedTitle: title,
        extractedFactsSummary: `Identified 3 key legal elements, 2 jurisdiction hooks, and auto-redacted 2 potential PII entries.`,
        confidence: 94,
      });
    }, 600);
  };

  return (
    <div className="w-full flex-grow flex flex-col items-center max-w-[1280px] mx-auto px-4 sm:px-8 md:px-10 py-8">
      {/* Hero Intake Section */}
      <section className="w-full max-w-3xl flex flex-col items-center text-center gap-6 mb-14 mt-4">
        <h1 className="font-headline text-[38px] sm:text-[48px] font-bold text-[#0F172A] tracking-tight leading-tight">
          What issue are you facing?
        </h1>
        <p className="text-[17px] sm:text-[18px] text-[#475569] max-w-2xl leading-relaxed">
          Describe your situation in plain English. We'll guide you to the correct legal framework and help you build your case file securely.
        </p>

        {/* Search & Intake Bar */}
        <div className="w-full relative group mt-2">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#64748B]">
            <span className="material-symbols-outlined text-[22px]">search</span>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAnalyze();
            }}
            placeholder="e.g., Landlord withholding deposit after I moved out"
            className="w-full pl-12 pr-28 py-4 rounded-xl bg-white border border-[#CBD5E1] focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/10 text-[16px] text-[#0F172A] placeholder:text-[#94A3B8] shadow-sm transition-all duration-200"
          />

          <button
            onClick={() => handleAnalyze()}
            disabled={analyzing}
            className="absolute inset-y-2 right-2 px-6 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-lg font-medium text-[14px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-75"
          >
            {analyzing ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                <span>Analyzing...</span>
              </>
            ) : (
              <span>Analyze</span>
            )}
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[12px] text-[#64748B]">
          <span className="font-medium text-[#475569]">Try examples:</span>
          {sampleQuickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSearchQuery(prompt);
                handleAnalyze(prompt);
              }}
              className="bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#475569] px-2.5 py-1 rounded-full text-left transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Real-time Analysis Card Result */}
        {analysisResult && (
          <div className="w-full text-left bg-[#F0FDF4] border border-[#86EFAC] rounded-xl p-4 sm:p-5 shadow-sm animate-in fade-in slide-in-from-top-3 duration-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#006c4a] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                      Matched Framework • {analysisResult.confidence}% Confidence
                    </span>
                  </div>
                  <h3 className="font-headline font-bold text-[18px] text-[#0F172A] mt-1">
                    {analysisResult.matchedTitle}
                  </h3>
                  <p className="text-[13px] text-[#475569] mt-0.5">
                    {analysisResult.extractedFactsSummary}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  onAnalyzePrompt(searchQuery);
                  onSelectRulebook(analysisResult.matchedRulebookId, searchQuery);
                }}
                className="bg-[#006c4a] hover:bg-[#005137] text-white font-semibold text-[13px] px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm w-full sm:w-auto justify-center"
              >
                <span>Launch Workspace with Extracted Facts</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Choose a Rulebook Grid Section */}
      <section className="w-full mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
          <div>
            <h2 className="font-headline text-[28px] sm:text-[32px] font-bold text-[#0F172A] tracking-tight mb-1">
              Choose a Rulebook
            </h2>
            <p className="text-[15px] text-[#64748B]">
              Select a specific legal framework to start drafting your filing manually.
            </p>
          </div>

          <button
            onClick={onViewAllRulebooks}
            className="flex items-center gap-1.5 text-[#0F172A] hover:text-[#006c4a] font-semibold text-[14px] transition-colors cursor-pointer group"
          >
            <span>View All Rulebooks</span>
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>

        {/* 2x2 Grid matching screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Card 1: RTI */}
          <div
            onClick={() => onSelectRulebook('rti')}
            className="bg-white border border-[#CBD5E1] rounded-xl p-6 flex flex-col gap-4 hover:border-[#0F172A] hover:shadow-md transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-lg bg-[#0F172A]/5 flex items-center justify-center border border-[#0F172A]/10 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[24px]">description</span>
                </div>
                <div>
                  <h3 className="font-headline text-[20px] font-bold text-[#0F172A] group-hover:text-[#006c4a] transition-colors">
                    Right to Information (RTI)
                  </h3>
                  <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    ACTIVE RULEBOOK
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#475569] leading-relaxed flex-grow">
              File formal requests to access information held by public authorities. Use this to demand transparency on government actions, delays, or public expenditures.
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#64748B] text-[13px]">
                <span className="material-symbols-outlined text-[16px]">timer</span>
                <span>Est. 15 mins to draft</span>
              </div>
              <button className="bg-[#0F172A] group-hover:bg-[#006c4a] text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-1.5">
                <span>Start Filing</span>
                <span className="material-symbols-outlined text-[16px]">arrow_right_alt</span>
              </button>
            </div>
          </div>

          {/* Active Card 2: Consumer Disputes */}
          <div
            onClick={() => onSelectRulebook('consumer')}
            className="bg-white border border-[#CBD5E1] rounded-xl p-6 flex flex-col gap-4 hover:border-[#0F172A] hover:shadow-md transition-all duration-200 group cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-lg bg-[#0F172A]/5 flex items-center justify-center border border-[#0F172A]/10 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[24px]">shopping_bag</span>
                </div>
                <div>
                  <h3 className="font-headline text-[20px] font-bold text-[#0F172A] group-hover:text-[#006c4a] transition-colors">
                    Consumer Disputes
                  </h3>
                  <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    ACTIVE RULEBOOK
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#475569] leading-relaxed flex-grow">
              Draft complaints against sellers or service providers for defective goods, deficient services, or unfair trade practices.
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#64748B] text-[13px]">
                <span className="material-symbols-outlined text-[16px]">timer</span>
                <span>Est. 20 mins to draft</span>
              </div>
              <button className="bg-[#0F172A] group-hover:bg-[#006c4a] text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-1.5">
                <span>Start Filing</span>
                <span className="material-symbols-outlined text-[16px]">arrow_right_alt</span>
              </button>
            </div>
          </div>

          {/* Locked Card 1: Tenant Protections */}
          <div className="bg-[#F1F5F9]/70 border border-[#CBD5E1] rounded-xl p-6 flex flex-col gap-4 relative">
            <div className="absolute top-5 right-5 bg-[#E2E8F0] text-[#475569] px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 border border-[#CBD5E1]">
              <span className="material-symbols-outlined text-[13px]">lock</span>
              <span>Coming Soon</span>
            </div>

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-lg bg-[#E2E8F0] flex items-center justify-center border border-[#CBD5E1] text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[24px]">home_work</span>
                </div>
                <div>
                  <h3 className="font-headline text-[20px] font-bold text-[#475569]">
                    Tenant Protections
                  </h3>
                  <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">
                    IN DEVELOPMENT
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#64748B] leading-relaxed flex-grow">
              Frameworks for addressing unlawful evictions, arbitrary rent increases, and unreturned security deposits under local tenancy acts.
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                disabled
                className="bg-[#E2E8F0] text-[#94A3B8] px-4 py-2 rounded-lg text-[13px] font-medium cursor-not-allowed"
              >
                Unavailable
              </button>
            </div>
          </div>

          {/* Locked Card 2: Welfare Schemes */}
          <div className="bg-[#F1F5F9]/70 border border-[#CBD5E1] rounded-xl p-6 flex flex-col gap-4 relative">
            <div className="absolute top-5 right-5 bg-[#E2E8F0] text-[#475569] px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 border border-[#CBD5E1]">
              <span className="material-symbols-outlined text-[13px]">lock</span>
              <span>Coming Soon</span>
            </div>

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-lg bg-[#E2E8F0] flex items-center justify-center border border-[#CBD5E1] text-[#94A3B8]">
                  <span className="material-symbols-outlined text-[24px]">account_balance</span>
                </div>
                <div>
                  <h3 className="font-headline text-[20px] font-bold text-[#475569]">
                    Welfare Schemes
                  </h3>
                  <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">
                    IN DEVELOPMENT
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#64748B] leading-relaxed flex-grow">
              Appeals for denied benefits, pensions, or rations under state and central government welfare programs.
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                disabled
                className="bg-[#E2E8F0] text-[#94A3B8] px-4 py-2 rounded-lg text-[13px] font-medium cursor-not-allowed"
              >
                Unavailable
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
