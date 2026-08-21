import React, { useState } from 'react';
import { LegalCase, ExtractedFact } from '../types';
import { DECODED_RESPONSES } from '../data/mockData';
import {
  generateFilingDraftApi,
  stressTestApi,
  interpretResponseApi,
  AIStressTestResponse,
  AIDecodedResponse,
} from '../services/api';

interface FilingWorkspaceProps {
  currentCase: LegalCase;
  onUpdateCase: (updatedCase: LegalCase) => void;
  onNavigate: (view: 'home' | 'workspace' | 'my-filings') => void;
  onDownloadPDF: (legalCase: LegalCase) => void;
}

export const FilingWorkspace: React.FC<FilingWorkspaceProps> = ({
  currentCase,
  onUpdateCase,
  onNavigate,
  onDownloadPDF,
}) => {
  // Step Tabs: 1 to 6
  const [activeStep, setActiveStep] = useState<number>(4);
  const [copiedDraft, setCopiedDraft] = useState(false);

  // AI draft state
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [draftNoticeText, setDraftNoticeText] = useState<string>(
    currentCase.description?.includes('To:')
      ? currentCase.description
      : `To:
${currentCase.officer?.name || 'Authorized Officer'}, ${currentCase.officer?.title || 'Public Officer'}
${currentCase.officer?.department || 'Grievance Redressal Division'}
Jurisdiction: ${currentCase.officer?.jurisdiction || 'Jurisdiction Office'}
Email: ${currentCase.officer?.email || 'records.intake@civic-gateway.gov'}

Date: ${currentCase.filedDate || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
Case Reference: ${currentCase.caseNumber}

SUBJECT: FORMAL NOTICE REGARDING: ${currentCase.title.toUpperCase()}

Sir / Madam,

I am formally submitting this request regarding: ${currentCase.title}.

1. WHAT HAPPENED (KEY FACTS):
${(currentCase.facts || []).map((f, i) => `  (${String.fromCharCode(97 + i)}) ${f.label}: ${f.value}`).join('\n') || '  (a) Detail: Pending resolution and review.'}

2. WHAT I AM ASKING FOR:
${currentCase.requestScope || 'Complete records, full explanation, and prompt resolution as required by law.'}

3. TIMELINE TO REPLY:
As mandated by statutory rules, please provide your written reply or compliance within ${currentCase.daysRemaining || 30} days of receiving this notice.

Sincerely,
[Your Name / Requester]`
  );

  // Stress test state
  const [stressTesting, setStressTesting] = useState(false);
  const [stressResult, setStressResult] = useState<AIStressTestResponse | null>(null);

  // Agency Response Decoder state
  const [customAgencyText, setCustomAgencyText] = useState('');
  const [decodingResponse, setDecodingResponse] = useState(false);
  const [decodedResult, setDecodedResult] = useState<AIDecodedResponse | null>(null);
  const [selectedPresetIndex] = useState<number>(0);

  // Facts state
  const [showAddFact, setShowAddFact] = useState(false);
  const [newFactLabel, setNewFactLabel] = useState('');
  const [newFactValue, setNewFactValue] = useState('');

  // Generate AI Draft
  const handleGenerateAIDraft = async () => {
    setGeneratingDraft(true);
    try {
      const res = await generateFilingDraftApi(currentCase);
      if (res.formalLetter) {
        setDraftNoticeText(res.formalLetter);
        onUpdateCase({
          ...currentCase,
          description: res.formalLetter,
        });
      }
    } catch (err) {
      console.error('Failed to generate AI draft:', err);
    } finally {
      setGeneratingDraft(false);
    }
  };

  // Run AI Stress Test
  const handleRunStressTest = async () => {
    setStressTesting(true);
    try {
      const res = await stressTestApi(currentCase);
      setStressResult(res);
      if (res.score) {
        onUpdateCase({
          ...currentCase,
          score: res.score,
        });
      }
    } catch (err) {
      console.error('Failed to run AI stress test:', err);
    } finally {
      setStressTesting(false);
    }
  };

  // Decode Agency Response
  const handleDecodeResponse = async () => {
    const textToDecode = customAgencyText.trim() || DECODED_RESPONSES[selectedPresetIndex]?.departmentStatement || '';
    if (!textToDecode) return;

    setDecodingResponse(true);
    try {
      const res = await interpretResponseApi(textToDecode, currentCase.category);
      setDecodedResult(res);
    } catch (err) {
      console.error('Failed to decode response:', err);
    } finally {
      setDecodingResponse(false);
    }
  };

  // Copy Draft Notice
  const handleCopyDraft = () => {
    navigator.clipboard.writeText(draftNoticeText);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2500);
  };

  // Toggle PII mask
  const togglePiiMask = (id: string) => {
    const updated = (currentCase.piiItems || []).map((item) =>
      item.id === id ? { ...item, masked: !item.masked } : item
    );
    onUpdateCase({ ...currentCase, piiItems: updated });
  };

  // Toggle Hardship clause
  const toggleHardshipClause = () => {
    const nextVal = !currentCase.hasHardshipClause;
    const newScore = nextVal ? Math.min(98, (currentCase.score || 84) + 12) : Math.max(70, (currentCase.score || 84) - 12);
    onUpdateCase({
      ...currentCase,
      hasHardshipClause: nextVal,
      score: newScore,
    });
  };

  // Add Fact
  const handleAddFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactLabel.trim() || !newFactValue.trim()) return;

    const newFact: ExtractedFact = {
      id: `fact-${Date.now()}`,
      label: newFactLabel.trim(),
      value: newFactValue.trim(),
    };

    onUpdateCase({
      ...currentCase,
      facts: [...(currentCase.facts || []), newFact],
    });

    setNewFactLabel('');
    setNewFactValue('');
    setShowAddFact(false);
  };

  // Remove Fact
  const handleRemoveFact = (id: string) => {
    onUpdateCase({
      ...currentCase,
      facts: (currentCase.facts || []).filter((f) => f.id !== id),
    });
  };

  // Simple, easy to understand tabs
  const STEPS = [
    { num: 1, label: 'Hide Private Info', icon: 'shield' },
    { num: 2, label: 'Who to Send It To', icon: 'account_box' },
    { num: 3, label: 'What Happened', icon: 'fact_check' },
    { num: 4, label: 'Official Letter', icon: 'edit_document' },
    { num: 5, label: 'Check Weak Points', icon: 'health_and_safety' },
    { num: 6, label: 'Translate Official Reply', icon: 'translate' },
  ];

  return (
    <div className="w-full flex-grow max-w-[1280px] mx-auto px-4 sm:px-8 md:px-10 py-6 flex flex-col gap-6">
      {/* Top Breadcrumb & Status Header */}
      <div className="bg-white border border-[#CBD5E1] rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[12.5px] text-[#64748B]">
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-[#006c4a] flex items-center gap-1 cursor-pointer font-medium"
            >
              <span className="material-symbols-outlined text-[15px]">arrow_back</span>
              <span>Home</span>
            </button>
            <span>/</span>
            <button
              onClick={() => onNavigate('my-filings')}
              className="hover:text-[#006c4a] cursor-pointer font-medium"
            >
              My Filings
            </button>
            <span>/</span>
            <span className="text-[#0F172A] font-bold font-mono">{currentCase.caseNumber}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
            <h1 className="font-headline text-[22px] sm:text-[24px] font-bold text-[#0F172A]">
              {currentCase.title}
            </h1>
            <span className="bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] text-[11.5px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {currentCase.category}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#475569]">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-[#006c4a]">account_balance</span>
              <span>Law: {currentCase.statute}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-[#006c4a]">location_on</span>
              <span>{currentCase.officer?.jurisdiction || 'Local Jurisdiction'}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-[#92400E] font-medium bg-[#FEF3C7] px-2 py-0.5 rounded">
              <span className="material-symbols-outlined text-[14px]">timer</span>
              <span>{currentCase.daysRemaining || 30} Days to Reply</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] border border-[#86EFAC] rounded-xl text-[12.5px] font-bold text-[#166534]">
            <span className="material-symbols-outlined text-[16px]">health_and_safety</span>
            <span>Strength: {currentCase.score || 85}%</span>
          </div>

          <button
            onClick={() => onDownloadPDF({ ...currentCase, description: draftNoticeText })}
            className="bg-[#0F172A] hover:bg-[#1E293B] text-white px-4 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Step Tabs Navigation Bar */}
      <div className="bg-white border border-[#CBD5E1] rounded-2xl p-2 shadow-sm flex overflow-x-auto no-scrollbar gap-1.5">
        {STEPS.map((step) => {
          const isActive = activeStep === step.num;
          return (
            <button
              key={step.num}
              onClick={() => setActiveStep(step.num)}
              className={`flex-1 min-w-[130px] py-3 px-3 rounded-xl flex items-center justify-center gap-2 text-[13px] font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#006c4a] text-white shadow-sm'
                  : 'bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{step.icon}</span>
              <span className="whitespace-nowrap">{step.label}</span>
            </button>
          );
        })}
      </div>

      {/* STEP CONTENT PANELS (PLAIN, SIMPLE LANGUAGE) */}

      {/* STEP 1: HIDE PRIVATE INFO */}
      {activeStep === 1 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">shield</span>
                <span>Hide Private Information</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                Automatically hides your phone number, bank details, and personal address so they stay private.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-[#DCFCE7] text-[#166534] text-[12px] font-bold px-3 py-1 rounded-full border border-[#BBF7D0]">
                {(currentCase.piiItems || []).filter((p) => p.masked).length} of {(currentCase.piiItems || []).length} Hidden
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
                Private details found in your text:
              </span>
              <div className="flex flex-col gap-2.5">
                {(currentCase.piiItems || []).length === 0 ? (
                  <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[13.5px] text-[#64748B]">
                    No sensitive personal details (like bank numbers or cards) detected in this filing.
                  </div>
                ) : (
                  (currentCase.piiItems || []).map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase text-[#64748B] bg-white px-2 py-0.5 rounded border border-[#CBD5E1]">
                          {item.type}
                        </span>
                        <p className="text-[14px] font-medium text-[#0F172A] mt-1">{item.original}</p>
                      </div>
                      <button
                        onClick={() => togglePiiMask(item.id)}
                        className={`text-[12px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          item.masked
                            ? 'bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]'
                            : 'bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]'
                        }`}
                      >
                        {item.masked ? '🔒 Hidden' : '👁️ Visible'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex flex-col gap-3">
              <span className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
                Preview of Protected Text:
              </span>
              <p className="text-[14px] text-[#334155] leading-relaxed bg-white p-4 rounded-lg border border-[#E2E8F0]">
                {currentCase.rawIntakeText || currentCase.description}
              </p>
              <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg text-[12.5px] text-[#1E40AF] flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">info</span>
                <span>Hiding your private details keeps your identity and financial info secure when serving formal notices.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: WHO TO SEND IT TO */}
      {activeStep === 2 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">account_box</span>
                <span>Who to Send It To</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                The official officer and department responsible for handling this grievance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#006c4a] text-white font-bold flex items-center justify-center text-[16px] shadow-xs">
                  {currentCase.officer?.avatar || 'AO'}
                </div>
                <div>
                  <h3 className="font-headline font-bold text-[18px] text-[#0F172A]">
                    {currentCase.officer?.name || 'Public Information Officer'}
                  </h3>
                  <p className="text-[13px] text-[#006c4a] font-semibold">{currentCase.officer?.title || 'Designated Officer'}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-[#E2E8F0] text-[13.5px]">
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Department:</span>
                  <span className="font-semibold text-[#0F172A]">{currentCase.officer?.department || 'Grievance Redressal Office'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Area / City:</span>
                  <span className="font-semibold text-[#0F172A]">{currentCase.officer?.jurisdiction || 'Local Jurisdiction'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Official Email:</span>
                  <span className="font-semibold text-[#0F172A]">{currentCase.officer?.email || 'intake@civic-gateway.gov'}</span>
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 flex flex-col gap-3">
              <span className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
                How long they have to answer:
              </span>
              <p className="text-[13.5px] text-[#475569] leading-relaxed">
                By law under {currentCase.statute}, this department must reply to your request within {currentCase.daysRemaining || 30} days. If they ignore or refuse without reason, you can immediately appeal to senior authorities.
              </p>
              <div className="p-3 bg-[#DCFCE7] border border-[#BBF7D0] rounded-lg text-[12.5px] text-[#166534] flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">verified</span>
                <span>Officer details verified for this category.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: WHAT HAPPENED */}
      {activeStep === 3 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">fact_check</span>
                <span>What Happened (Key Facts)</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                Clear points that show what went wrong and what solution you need.
              </p>
            </div>
            <button
              onClick={() => setShowAddFact(true)}
              className="bg-[#006c4a] hover:bg-[#005137] text-white text-[12.5px] font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Detail</span>
            </button>
          </div>

          {/* Add Fact Form */}
          {showAddFact && (
            <form onSubmit={handleAddFact} className="p-4 bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">Topic</label>
                  <input
                    type="text"
                    value={newFactLabel}
                    onChange={(e) => setNewFactLabel(e.target.value)}
                    placeholder="e.g. Deposit Amount / Date of Issue"
                    className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-[13px] text-[#0F172A] outline-none focus:border-[#006c4a]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#475569] mb-1">What Happened</label>
                  <input
                    type="text"
                    value={newFactValue}
                    onChange={(e) => setNewFactValue(e.target.value)}
                    placeholder="e.g. $2,400 deposit paid on Oct 12, 2023"
                    className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-[13px] text-[#0F172A] outline-none focus:border-[#006c4a]"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFact(false)}
                  className="px-3 py-1.5 text-[12px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0F172A] hover:bg-[#1E293B] text-white px-4 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(currentCase.facts || []).map((fact) => (
              <div
                key={fact.id}
                className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006c4a] bg-[#DCFCE7] px-2 py-0.5 rounded">
                    {fact.label}
                  </span>
                  <p className="text-[14px] font-medium text-[#0F172A] mt-1.5">{fact.value}</p>
                </div>
                <button
                  onClick={() => handleRemoveFact(fact.id)}
                  className="text-[#94A3B8] hover:text-[#DC2626] cursor-pointer p-1"
                  title="Remove detail"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))}
          </div>

          <div className="mt-2 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-col gap-2">
            <span className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
              What you are asking them to do:
            </span>
            <textarea
              value={currentCase.requestScope}
              onChange={(e) => onUpdateCase({ ...currentCase, requestScope: e.target.value })}
              rows={3}
              placeholder="e.g. Return the full $2,400 deposit within 15 days or provide itemized repair invoices."
              className="w-full bg-white border border-[#CBD5E1] rounded-xl p-3 text-[14px] text-[#0F172A] outline-none focus:border-[#006c4a]"
            />
          </div>
        </div>
      )}

      {/* STEP 4: OFFICIAL LETTER (READY TO SEND) */}
      {activeStep === 4 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">edit_document</span>
                <span>Your Official Notice Letter</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                Review and edit your letter. You can copy it, rewrite it, or download as a clean PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleGenerateAIDraft}
                disabled={generatingDraft}
                className="bg-[#006c4a] hover:bg-[#005137] text-white px-3.5 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-all disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {generatingDraft ? 'sync' : 'auto_fix_high'}
                </span>
                <span>{generatingDraft ? 'Writing Letter...' : 'Rewrite with AI'}</span>
              </button>

              <button
                onClick={handleCopyDraft}
                className="bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] border border-[#CBD5E1] px-3.5 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copiedDraft ? 'check' : 'content_copy'}
                </span>
                <span>{copiedDraft ? 'Copied!' : 'Copy Letter'}</span>
              </button>
            </div>
          </div>

          {/* Large, Clean Full-Text Notice Area */}
          <div className="flex flex-col gap-2">
            <textarea
              value={draftNoticeText}
              onChange={(e) => setDraftNoticeText(e.target.value)}
              rows={16}
              className="w-full bg-[#F8FAFC] border-2 border-[#CBD5E1] focus:border-[#006c4a] focus:bg-white rounded-xl p-4 sm:p-5 font-mono text-[13.5px] sm:text-[14px] text-[#0F172A] leading-relaxed outline-none transition-colors shadow-inner"
              placeholder="Your letter text..."
            />

            <div className="flex items-center justify-between text-[12px] text-[#64748B] px-1">
              <span>Ready to send by email, post, or online portal</span>
              <button
                onClick={() => onDownloadPDF({ ...currentCase, description: draftNoticeText })}
                className="text-[#006c4a] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">download</span>
                <span>Download as PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: CHECK WEAK POINTS */}
      {activeStep === 5 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">health_and_safety</span>
                <span>Check How Strong Your Notice Is</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                Finds possible excuses the other side might use to delay or reject your request.
              </p>
            </div>

            <button
              onClick={handleRunStressTest}
              disabled={stressTesting}
              className="bg-[#006c4a] hover:bg-[#005137] text-white px-4 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">
                {stressTesting ? 'sync' : 'security'}
              </span>
              <span>{stressTesting ? 'Checking weak points...' : 'Check Weak Points'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vulnerabilities Detected */}
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-5 flex flex-col gap-3">
              <span className="text-[13px] font-bold text-[#991B1B] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">warning</span>
                Excuses the other side might make:
              </span>
              <ul className="flex flex-col gap-2 text-[13.5px] text-[#7F1D1D] list-disc list-inside">
                {stressResult?.vulnerabilities?.map((vuln, idx) => (
                  <li key={idx} className="leading-snug">{vuln}</li>
                )) || (
                  <>
                    <li>They might claim they need extra time or administrative fees to search old files.</li>
                    <li>They might argue they need original receipts and signed move-out sheets.</li>
                  </>
                )}
              </ul>
            </div>

            {/* Recommended Safeguards */}
            <div className="bg-[#F0FDF4] border border-[#86EFAC] rounded-xl p-5 flex flex-col gap-3">
              <span className="text-[13px] font-bold text-[#166534] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                How to fix and protect your request:
              </span>
              <ul className="flex flex-col gap-2 text-[13.5px] text-[#14532D] list-disc list-inside">
                {stressResult?.recommendedFixes?.map((fix, idx) => (
                  <li key={idx} className="leading-snug">{fix}</li>
                )) || (
                  <>
                    <li>Include a fee waiver request if this information is in public interest.</li>
                    <li>State clearly that non-exempt information must be released without delay.</li>
                  </>
                )}
              </ul>

              <div className="mt-2 pt-3 border-t border-[#BBF7D0] flex items-center justify-between">
                <span className="text-[12.5px] font-bold text-[#166534]">Fee Waiver Clause (Ask for $0 fees)</span>
                <button
                  onClick={toggleHardshipClause}
                  className={`text-[12px] font-bold px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                    currentCase.hasHardshipClause
                      ? 'bg-[#166534] text-white'
                      : 'bg-white text-[#166534] border border-[#166534]'
                  }`}
                >
                  {currentCase.hasHardshipClause ? '✓ Applied (+12 Score)' : '+ Apply Fix'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: TRANSLATE OFFICIAL REPLY */}
      {activeStep === 6 && (
        <div className="bg-white border border-[#CBD5E1] rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col gap-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-headline text-[20px] font-bold text-[#0F172A] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006c4a]">translate</span>
                <span>Translate Official Reply</span>
              </h2>
              <p className="text-[14px] text-[#64748B] mt-0.5">
                Got a confusing or rejecting letter from the company or office? Paste it here to see what it actually means in plain English.
              </p>
            </div>

            <button
              onClick={handleDecodeResponse}
              disabled={decodingResponse}
              className="bg-[#006c4a] hover:bg-[#005137] text-white px-4 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">
                {decodingResponse ? 'sync' : 'bolt'}
              </span>
              <span>{decodingResponse ? 'Translating...' : 'Translate Reply'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
              Paste the letter or message you received:
            </label>
            <textarea
              value={customAgencyText}
              onChange={(e) => setCustomAgencyText(e.target.value)}
              placeholder="e.g. 'The requested records cannot be provided under Section 8(1)(h) pending ongoing inquiry, and your refund request cannot be entertained at this time...'"
              rows={3}
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#006c4a] rounded-xl p-3 text-[14px] text-[#0F172A] outline-none"
            />
          </div>

          {/* Decoded Output */}
          <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-col gap-4">
            <span className="text-[13px] font-bold text-[#0F172A] uppercase tracking-wider">
              What it means in plain English:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
                <p className="text-[12px] font-bold text-[#DC2626] uppercase">What They Actually Mean</p>
                <p className="text-[14px] text-[#334155] mt-1 font-medium leading-relaxed">
                  {decodedResult?.plainEnglish || 'They are using a standard delay excuse hoping you give up before their 30-day legal deadline.'}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
                <p className="text-[12px] font-bold text-[#006c4a] uppercase">What You Should Do Next</p>
                <p className="text-[14px] text-[#334155] mt-1 font-medium leading-relaxed">
                  {decodedResult?.recommendedNextStep || 'File a First Appeal immediately noting that their reason does not meet statutory exemption standards.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
