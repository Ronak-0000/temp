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
  const [activeStep, setActiveStep] = useState<number>(4);
  const [selectedInterpreterSample, setSelectedInterpreterSample] = useState<string>(
    'exemption_pending_investigation'
  );
  const [customAgencyText, setCustomAgencyText] = useState('');
  const [customDecodedResult, setCustomDecodedResult] = useState<AIDecodedResponse | null>(null);
  const [decodingCustom, setDecodingCustom] = useState(false);

  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [generatedDraftText, setGeneratedDraftText] = useState<string | null>(null);

  const [stressTesting, setStressTesting] = useState(false);
  const [liveStressResult, setLiveStressResult] = useState<AIStressTestResponse | null>(null);

  const [showAddFactModal, setShowAddFactModal] = useState(false);
  const [newFactLabel, setNewFactLabel] = useState('');
  const [newFactValue, setNewFactValue] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Trigger real AI legal draft generation
  const handleGenerateAIDraft = async () => {
    setGeneratingDraft(true);
    try {
      const res = await generateFilingDraftApi(currentCase);
      if (res.formalLetter) {
        setGeneratedDraftText(res.formalLetter);
      }
    } catch (err) {
      console.error('Failed to generate AI draft:', err);
    } finally {
      setGeneratingDraft(false);
    }
  };

  // Trigger real AI adversarial stress-testing
  const handleRunStressTest = async () => {
    setStressTesting(true);
    try {
      const res = await stressTestApi(currentCase);
      setLiveStressResult(res);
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

  // Trigger custom response interpretation
  const handleDecodeAgencyStatement = async () => {
    if (!customAgencyText.trim()) return;
    setDecodingCustom(true);
    try {
      const res = await interpretResponseApi(customAgencyText, currentCase.category);
      setCustomDecodedResult(res);
    } catch (err) {
      console.error('Failed to decode statement:', err);
    } finally {
      setDecodingCustom(false);
    }
  };

  // Toggle PII mask/unmask
  const togglePiiMask = (id: string) => {
    const updatedPii = currentCase.piiItems.map((item) =>
      item.id === id ? { ...item, masked: !item.masked } : item
    );
    onUpdateCase({
      ...currentCase,
      piiItems: updatedPii,
    });
  };

  // Toggle Auto-Redact
  const toggleAutoRedact = () => {
    const nextState = !currentCase.autoRedactEnabled;
    const updatedPii = currentCase.piiItems.map((item) => ({
      ...item,
      masked: nextState,
    }));
    onUpdateCase({
      ...currentCase,
      autoRedactEnabled: nextState,
      piiItems: updatedPii,
    });
  };

  // Toggle Auto-Escalate
  const toggleAutoEscalate = () => {
    onUpdateCase({
      ...currentCase,
      autoEscalateEnabled: !currentCase.autoEscalateEnabled,
    });
  };

  // Apply Quick Fix: Hardship Clause
  const handleQuickFixHardship = () => {
    const nextState = !currentCase.hasHardshipClause;
    const newScore = nextState ? 96 : 84;
    onUpdateCase({
      ...currentCase,
      hasHardshipClause: nextState,
      score: newScore,
    });
  };

  // Update Scope Text
  const handleScopeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdateCase({
      ...currentCase,
      requestScope: e.target.value,
      lastEdited: 'Just now',
    });
  };

  // Update Date
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateCase({
      ...currentCase,
      dateRange: e.target.value,
      lastEdited: 'Just now',
    });
  };

  // Add a new Extracted Fact
  const handleAddFact = () => {
    if (!newFactLabel.trim() || !newFactValue.trim()) return;
    const newFact: ExtractedFact = {
      id: `fact-${Date.now()}`,
      label: newFactLabel.trim(),
      value: newFactValue.trim(),
    };
    onUpdateCase({
      ...currentCase,
      facts: [...currentCase.facts, newFact],
    });
    setNewFactLabel('');
    setNewFactValue('');
    setShowAddFactModal(false);
  };

  // Delete Fact
  const handleDeleteFact = (id: string) => {
    onUpdateCase({
      ...currentCase,
      facts: currentCase.facts.filter((f) => f.id !== id),
    });
  };

  const steps = [
    { num: 1, label: 'Privacy Redaction', done: true },
    { num: 2, label: 'Diagnosis', done: true },
    { num: 3, label: 'Routing', done: true },
    { num: 4, label: 'Drafting', active: true },
    { num: 5, label: 'Stress-Test', done: false },
    { num: 6, label: 'Lifecycle', done: false },
    { num: 7, label: 'Interpreter', done: false },
  ];

  const decoded = DECODED_RESPONSES[selectedInterpreterSample] || DECODED_RESPONSES.exemption_pending_investigation;

  return (
    <div className="w-full flex-grow max-w-[1280px] mx-auto px-4 sm:px-8 md:px-10 py-6 flex flex-col gap-6">
      {/* Header & Case ID Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[#64748B] mb-1">
            <button
              onClick={() => onNavigate('home')}
              className="hover:text-[#006c4a] flex items-center gap-1 cursor-pointer font-medium"
            >
              <span className="material-symbols-outlined text-[14px]">arrow_back</span>
              <span>Intake & Rulebooks</span>
            </button>
            <span>/</span>
            <button
              onClick={() => onNavigate('my-filings')}
              className="hover:text-[#006c4a] cursor-pointer font-medium"
            >
              My Filings
            </button>
            <span>/</span>
            <span className="text-[#0F172A] font-semibold">{currentCase.caseNumber}</span>
          </div>

          <h1 className="font-headline text-[24px] sm:text-[28px] font-bold text-[#0F172A] tracking-tight">
            Universal Filing Workspace
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#64748B] mt-0.5">
            <span className="font-semibold text-[#0F172A]">{currentCase.title}</span>
            <span>•</span>
            <span className="text-[12px] bg-[#F1F5F9] text-[#334155] px-2 py-0.5 rounded font-medium border border-[#E2E8F0]">
              {currentCase.category}
            </span>
            <span>•</span>
            <span className="text-[12px] bg-[#E2E8F0] text-[#334155] px-2 py-0.5 rounded font-medium">
              Jurisdiction: {currentCase.officer.jurisdiction}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] rounded-lg text-[11.5px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#166534] animate-pulse"></span>
            <span>Cloud Live Sync</span>
          </div>

          <button
            onClick={() => onNavigate('my-filings')}
            className="text-[13px] font-medium text-[#475569] hover:text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">folder_open</span>
            <span>All Filings</span>
          </button>
        </div>
      </div>

      {/* 7-Step Horizontal Stepper matching Screenshot 2 */}
      <div className="w-full bg-white border border-[#CBD5E1] rounded-xl p-4 flex overflow-x-auto no-scrollbar snap-x relative items-center justify-between shadow-sm">
        {/* Connecting line */}
        <div className="absolute top-1/2 left-8 right-8 h-[2px] bg-[#E2E8F0] -z-0 -translate-y-1/2"></div>

        {steps.map((step) => {
          const isDone = step.num < activeStep;
          const isActive = step.num === activeStep;

          return (
            <div
              key={step.num}
              onClick={() => setActiveStep(step.num)}
              className="flex flex-col items-center gap-1.5 min-w-[110px] sm:min-w-[130px] snap-center bg-white px-2 z-10 cursor-pointer group"
            >
              {isDone ? (
                <div className="w-8 h-8 rounded-full bg-[#006c4a] text-white flex items-center justify-center font-bold text-[13px] shadow-sm group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[16px]">check</span>
                </div>
              ) : isActive ? (
                <div className="w-8 h-8 rounded-full bg-[#131b2e] border-2 border-[#131b2e] flex items-center justify-center font-bold relative shadow-sm group-hover:scale-105 transition-transform">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#F8FAFC] border-2 border-[#CBD5E1] text-[#64748B] flex items-center justify-center font-bold text-[13px] group-hover:border-[#0F172A] transition-colors">
                  {step.num}
                </div>
              )}

              <span
                className={`text-[12px] text-center font-medium transition-colors ${
                  isDone
                    ? 'text-[#006c4a]'
                    : isActive
                    ? 'text-[#0F172A] font-bold'
                    : 'text-[#64748B]'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step 1 & 2 Left Column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Step 1: Privacy Redaction Shield */}
          <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-4 shadow-sm relative">
            <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2 text-[#0F172A]">
                <span className="material-symbols-outlined text-[#006c4a] text-[20px]">shield</span>
                <h2 className="font-headline font-bold text-[16px]">Privacy Shield</h2>
              </div>
              <span className="bg-[#059669]/10 text-[#059669] font-bold text-[11px] px-2.5 py-1 rounded-full border border-[#059669]/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                Secured
              </span>
            </div>

            {/* Interactive Redacted Text Area */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 text-[13.5px] leading-relaxed text-[#334155]">
              <p>
                I am requesting records pertaining to incident #4992 located at{' '}
                {currentCase.piiItems[0]?.masked ? (
                  <span
                    onClick={() => togglePiiMask(currentCase.piiItems[0]?.id)}
                    className="bg-[#FED7AA] text-[#9A3412] px-1.5 py-0.5 rounded font-mono text-[12px] line-through decoration-2 decoration-[#9A3412] cursor-pointer hover:bg-[#FDBA74] transition-colors"
                    title="Click to unmask this address"
                  >
                    124 Main St, Springfield
                  </span>
                ) : (
                  <span
                    onClick={() => togglePiiMask(currentCase.piiItems[0]?.id)}
                    className="bg-[#DCFCE7] text-[#166534] px-1.5 py-0.5 rounded font-mono text-[12px] cursor-pointer hover:bg-[#BBF7D0] transition-colors"
                    title="Click to re-redact"
                  >
                    124 Main St, Springfield
                  </span>
                )}{' '}
                on <span className="bg-[#E2E8F0] px-1.5 py-0.5 rounded font-medium text-[#1E293B]">October 12th, 2023</span>. My
                contact email is{' '}
                {currentCase.piiItems[1]?.masked ? (
                  <span
                    onClick={() => togglePiiMask(currentCase.piiItems[1]?.id)}
                    className="bg-[#FED7AA] text-[#9A3412] px-1.5 py-0.5 rounded font-mono text-[12px] line-through decoration-2 decoration-[#9A3412] cursor-pointer hover:bg-[#FDBA74] transition-colors"
                    title="Click to unmask this email"
                  >
                    j.doe@email.com
                  </span>
                ) : (
                  <span
                    onClick={() => togglePiiMask(currentCase.piiItems[1]?.id)}
                    className="bg-[#DCFCE7] text-[#166534] px-1.5 py-0.5 rounded font-mono text-[12px] cursor-pointer hover:bg-[#BBF7D0] transition-colors"
                    title="Click to re-redact"
                  >
                    j.doe@email.com
                  </span>
                )}
                .
              </p>
            </div>

            {/* Auto Redact Toggle */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-[#475569]">
                  Auto-Redact PII {currentCase.autoRedactEnabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              <button
                onClick={toggleAutoRedact}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  currentCase.autoRedactEnabled ? 'bg-[#0F172A]' : 'bg-[#CBD5E1]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                    currentCase.autoRedactEnabled ? 'right-1' : 'left-1'
                  }`}
                ></div>
              </button>
            </div>
          </div>

          {/* Step 2: Grievance Diagnosis & Extracted Facts */}
          <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2 text-[#0F172A]">
                <span className="material-symbols-outlined text-[#006c4a] text-[20px]">fact_check</span>
                <h2 className="font-headline font-bold text-[16px]">Extracted Facts</h2>
              </div>
              <button
                onClick={() => setShowAddFactModal(true)}
                className="text-[12px] font-medium text-[#006c4a] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                <span>Add Fact</span>
              </button>
            </div>

            <ul className="flex flex-col gap-3">
              {currentCase.facts.map((fact) => (
                <li
                  key={fact.id}
                  className="flex items-start justify-between gap-2 border-b border-[#F1F5F9] pb-2.5 last:border-0 last:pb-0 group"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[#006c4a] text-[18px] mt-0.5">
                      check_circle
                    </span>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] block">
                        {fact.label}
                      </span>
                      <span className="text-[14px] font-medium text-[#1E293B]">
                        {fact.value}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFact(fact.id)}
                    className="text-[#94A3B8] hover:text-[#BA1A1A] opacity-0 group-hover:opacity-100 transition-opacity text-[14px] p-1"
                    title="Remove Fact"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Main Central Stage: Step 4 Draft Generator & Step 3 Routing (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-white border border-[#CBD5E1] rounded-xl flex flex-col h-full shadow-sm border-t-4 border-t-[#0F172A] overflow-hidden">
            {/* Live Drafting Header */}
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex flex-wrap justify-between items-center gap-3 bg-[#F8FAFC]">
              <div className="flex items-center gap-2 text-[#0F172A]">
                <span className="material-symbols-outlined text-[24px]">edit_document</span>
                <h2 className="font-headline font-bold text-[18px] sm:text-[20px]">Live Drafting</h2>
              </div>

              <div className="flex items-center flex-wrap gap-2">
                <button
                  onClick={handleGenerateAIDraft}
                  disabled={generatingDraft}
                  className="bg-[#006c4a] hover:bg-[#005137] text-white text-[13px] font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-70"
                >
                  <span className="material-symbols-outlined text-[16px] animate-pulse">auto_awesome</span>
                  <span>{generatingDraft ? 'Generating Notice...' : 'AI Polish Draft'}</span>
                </button>

                <button
                  onClick={() => {
                    const textToCopy = generatedDraftText ||
                      `RE: Formal Legal Notice under ${currentCase.statute}\nTo: ${currentCase.officer.name}, ${currentCase.officer.title}\n\nScope:\n${currentCase.requestScope}\n\nDate: ${currentCase.filedDate}`;
                    navigator.clipboard.writeText(textToCopy);
                    setCopiedNotification(true);
                    setTimeout(() => setCopiedNotification(false), 2000);
                  }}
                  className="bg-white hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] text-[13px] font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedNotification ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedNotification ? 'Copied!' : 'Copy'}</span>
                </button>

                <button
                  onClick={() => onDownloadPDF(currentCase)}
                  className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[13px] font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* Split Drafting Pane */}
            <div className="flex flex-col md:flex-row flex-grow">
              {/* Inputs Left (5/12) */}
              <div className="w-full md:w-5/12 p-4 sm:p-5 border-b md:border-b-0 md:border-r border-[#E2E8F0] bg-[#FAFAFA] flex flex-col gap-4">
                {/* Step 3: Officer Router (Contextual) */}
                <div className="bg-white border border-[#CBD5E1] rounded-lg p-3.5 flex items-start gap-3 relative overflow-hidden shadow-xs">
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-[#006c4a]"></div>
                  <img
                    alt={currentCase.officer.name}
                    className="w-12 h-12 rounded-lg object-cover border border-[#E2E8F0]"
                    src={currentCase.officer.avatar}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-[#64748B] block uppercase tracking-wider">
                      ROUTED TO
                    </span>
                    <span className="font-headline font-bold text-[14px] text-[#0F172A] block truncate">
                      {currentCase.officer.name}
                    </span>
                    <span className="text-[12px] text-[#64748B] block truncate">
                      {currentCase.officer.title} • {currentCase.officer.department}
                    </span>
                  </div>
                </div>

                {/* Request Scope */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[13px] font-semibold text-[#1E293B]">Request Scope & Facts</label>
                    <span className="text-[11px] text-[#94A3B8]">Syncs live</span>
                  </div>
                  <textarea
                    rows={4}
                    value={currentCase.requestScope}
                    onChange={handleScopeChange}
                    placeholder="Describe the specific documents or relief sought..."
                    className="w-full border border-[#CBD5E1] rounded-lg focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] bg-white text-[13.5px] p-3 text-[#1E293B] resize-none leading-relaxed transition-colors"
                  />
                </div>

                {/* Date Range */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#1E293B]">Incident / Reference Date</label>
                  <input
                    type="date"
                    value={currentCase.dateRange}
                    onChange={handleDateChange}
                    className="w-full border border-[#CBD5E1] rounded-lg focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] bg-white text-[13.5px] p-2.5 text-[#1E293B] transition-colors"
                  />
                </div>

                {/* Quick Legal Clause Injectors */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    Quick Clause Injections
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={handleQuickFixHardship}
                      className={`text-left px-2.5 py-1.5 rounded-lg border text-[12px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        currentCase.hasHardshipClause
                          ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#166534]'
                          : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] text-[#475569]'
                      }`}
                    >
                      <span>Public Interest Fee Waiver Clause</span>
                      <span className="material-symbols-outlined text-[16px]">
                        {currentCase.hasHardshipClause ? 'check_circle' : 'add_circle'}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        const newScope = currentCase.requestScope.includes('Electronic copy')
                          ? currentCase.requestScope
                          : currentCase.requestScope + ' Provide records in native electronic format (PDF/MP4) via email.';
                        onUpdateCase({ ...currentCase, requestScope: newScope });
                      }}
                      className="text-left px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white text-[12px] font-medium text-[#475569] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Demand Electronic Delivery (No Print Fees)</span>
                      <span className="material-symbols-outlined text-[16px]">add_circle</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview Right (7/12) */}
              <div className="w-full md:w-7/12 p-4 sm:p-6 bg-[#F1F5F9] flex items-center justify-center overflow-y-auto max-h-[580px]">
                {/* Paper Legal Sheet matching Screenshot 2 */}
                <div
                  id="legal-document-print-area"
                  className="w-full max-w-[480px] bg-white border border-[#E2E8F0] shadow-md p-6 sm:p-8 flex flex-col gap-4 font-serif-legal text-[13px] leading-relaxed text-[#334155] rounded-sm relative whitespace-pre-wrap"
                >
                  {generatedDraftText ? (
                    <div>{generatedDraftText}</div>
                  ) : (
                    <>
                      <div className="text-right border-b border-[#E2E8F0] pb-3 mb-1">
                        <p className="font-bold text-[#0F172A]">{currentCase.filedDate || 'October 24, 2024'}</p>
                      </div>

                      <div className="text-[12.5px] leading-tight">
                        <p className="font-bold text-[#0F172A]">To: {currentCase.officer.name}</p>
                        <p>{currentCase.officer.department}</p>
                        <p>{currentCase.officer.title}</p>
                      </div>

                      <div className="mt-1">
                        <p className="font-bold text-[#0F172A] border-b border-[#F1F5F9] pb-1">
                          RE: Formal Statutory Notice under {currentCase.statute}
                        </p>
                      </div>

                      <div className="flex flex-col gap-3 text-[12.5px]">
                        <p>Dear {currentCase.officer.name.split(' ')[1] || 'Official'},</p>
                        <p>
                          Under the provisions of {currentCase.statute}, I am writing to submit this formal notice and demand regarding the following matter:
                        </p>

                        <ul className="list-disc pl-5 flex flex-col gap-1.5">
                          <li className="bg-[#82f5c1]/30 px-1 rounded">
                            {currentCase.requestScope || 'Complete records and relief sought.'}
                          </li>
                          {currentCase.dateRange && (
                            <li>
                              Pertaining to incident / transaction on {currentCase.dateRange}.
                            </li>
                          )}
                        </ul>

                        {currentCase.hasHardshipClause && (
                          <p className="bg-[#FEF3C7]/40 border-l-2 border-[#D97706] pl-2 text-[12px] italic text-[#92400E]">
                            Fee Waiver Justification: I request that all search and duplication fees be waived as the disclosure of these records serves the public interest and news dissemination.
                          </p>
                        )}

                        <p>
                          Please acknowledge receipt of this filing within the statutory response period of {currentCase.daysRemaining} days.
                        </p>
                      </div>

                      <div className="mt-auto pt-4 border-t border-[#F1F5F9]">
                        <p>Sincerely,</p>
                        <p className="font-bold tracking-wider text-[#0F172A] mt-1">
                          {currentCase.autoRedactEnabled ? '[REDACTED REQUESTER]' : 'Citizen Requester'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Grid: Steps 5, 6, 7 matching Screenshot 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Step 5: Stress-Test Card */}
        <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2 text-[#0F172A]">
              <span className="material-symbols-outlined text-[#006c4a] text-[20px]">health_and_safety</span>
              <h2 className="font-headline font-bold text-[16px]">Stress-Test</h2>
            </div>
            <button
              onClick={handleRunStressTest}
              disabled={stressTesting}
              className="text-[11px] bg-[#006c4a] text-white hover:bg-[#005137] font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[13px] animate-spin">
                {stressTesting ? 'sync' : 'bolt'}
              </span>
              <span>{stressTesting ? 'Auditing...' : 'AI Audit'}</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Radial Gauge SVG */}
            <div className="relative w-20 h-20 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#E2E8F0]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                />
                <path
                  className="text-[#059669] gauge-circle"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${currentCase.score}, 100`}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="font-headline font-bold text-[18px] text-[#059669] leading-none">
                  {currentCase.score}%
                </span>
                {liveStressResult?.grade && (
                  <span className="text-[10px] font-bold text-[#64748B] mt-0.5">
                    {liveStressResult.grade}
                  </span>
                )}
              </div>
            </div>

            <div>
              <span className="font-bold text-[14px] text-[#0F172A] block">
                Filing Success Score
              </span>
              <span className="text-[12px] text-[#64748B] block mt-0.5">
                {liveStressResult ? 'Audited against counter-arguments' : 'Based on jurisdictional acceptance rates.'}
              </span>
            </div>
          </div>

          {/* AI Audit Vulnerabilities List if available */}
          {liveStressResult && liveStressResult.vulnerabilities?.length > 0 ? (
            <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-lg p-3 flex flex-col gap-2 max-h-36 overflow-y-auto">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                Audited Vulnerabilities:
              </span>
              {liveStressResult.vulnerabilities.map((v, i) => (
                <div key={i} className="text-[12px] text-[#92400E] border-b border-[#FDE68A] pb-1.5 last:border-0 last:pb-0">
                  <p className="font-semibold">{v.title}</p>
                  <p className="text-[11px] opacity-90">{v.description}</p>
                </div>
              ))}
            </div>
          ) : !currentCase.hasHardshipClause ? (
            <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-lg p-3.5 flex flex-col gap-2">
              <div className="flex items-start gap-2 text-[#92400E]">
                <span className="material-symbols-outlined text-[18px] mt-0.5">warning</span>
                <span className="font-bold text-[12px]">Strict Rejection Check</span>
              </div>
              <p className="text-[12.5px] text-[#92400E] leading-tight">
                Fee waiver request missing justification. High risk of stall tactics.
              </p>
              <button
                onClick={handleQuickFixHardship}
                className="bg-white border border-[#D97706] text-[#D97706] hover:bg-[#FEF3C7] font-semibold text-[12px] px-3 py-1.5 rounded-md self-start transition-colors cursor-pointer shadow-xs"
              >
                Quick Fix: Add Hardship Clause
              </button>
            </div>
          ) : (
            <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-3.5 flex flex-col gap-2">
              <div className="flex items-start gap-2 text-[#166534]">
                <span className="material-symbols-outlined text-[18px] mt-0.5">check_circle</span>
                <span className="font-bold text-[12px]">Rejection Vulnerability Resolved</span>
              </div>
              <p className="text-[12.5px] text-[#166534] leading-tight">
                Hardship clause added! Zero-cost statutory exemption successfully claimed.
              </p>
              <button
                onClick={handleQuickFixHardship}
                className="text-[11px] text-[#64748B] hover:text-[#0F172A] underline self-start cursor-pointer"
              >
                Remove clause
              </button>
            </div>
          )}
        </div>

        {/* Step 6: Lifecycle Tracker Card */}
        <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center gap-2 text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            <span className="material-symbols-outlined text-[#006c4a] text-[20px]">hourglass_empty</span>
            <h2 className="font-headline font-bold text-[16px]">Lifecycle</h2>
          </div>

          <div className="flex-grow flex flex-col items-center justify-center gap-3 py-2">
            <div className="bg-[#059669]/10 text-[#059669] px-4 py-2 rounded-full flex items-center gap-2 border border-[#059669]/20 shadow-xs">
              <span className="material-symbols-outlined text-[20px]">calendar_clock</span>
              <span className="font-headline font-bold text-[15px]">
                {currentCase.daysRemaining} Days Remaining
              </span>
            </div>
            <p className="text-[12.5px] text-center text-[#64748B] max-w-[220px]">
              Statutory deadline for initial agency response under {currentCase.statute}.
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#64748B] text-[18px]">auto_graph</span>
              <span className="text-[12.5px] font-medium text-[#475569]">Auto-Escalation on Lapse</span>
            </div>
            <button
              onClick={toggleAutoEscalate}
              className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                currentCase.autoEscalateEnabled ? 'bg-[#006c4a]' : 'bg-[#CBD5E1]'
              }`}
            >
              <div
                className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  currentCase.autoEscalateEnabled ? 'right-0.5' : 'left-0.5'
                }`}
              ></div>
            </button>
          </div>
        </div>

        {/* Step 7: Response Interpreter Card */}
        <div className="bg-white border border-[#CBD5E1] rounded-xl p-5 flex flex-col gap-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2 text-[#0F172A]">
              <span className="material-symbols-outlined text-[#006c4a] text-[20px]">translate</span>
              <h2 className="font-headline font-bold text-[16px]">Interpreter</h2>
            </div>
            <span className="text-[11px] text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded font-medium">
              Legalese Decoder
            </span>
          </div>

          {/* Interactive Response Sample Selector */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
              Select Preset or Paste Letter:
            </label>
            <select
              value={selectedInterpreterSample}
              onChange={(e) => {
                setSelectedInterpreterSample(e.target.value);
                setCustomDecodedResult(null);
              }}
              className="w-full text-[12px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg p-1.5 text-[#1E293B] cursor-pointer"
            >
              <option value="exemption_pending_investigation">
                Agency Claim: Pending Active Investigation Exemption
              </option>
              <option value="glomar_neither_confirm_nor_deny">
                Agency Claim: "Neither Confirm Nor Deny" (Glomar)
              </option>
              <option value="excessive_fee_estimate">
                Agency Claim: $1,850 Clerical Search Fee Estimate
              </option>
              <option value="partial_redaction_pii">
                Agency Claim: Third-Party Redactions Applied
              </option>
            </select>
          </div>

          {/* Custom Agency Input & Button */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={customAgencyText}
              onChange={(e) => setCustomAgencyText(e.target.value)}
              placeholder="Or paste any reply letter line..."
              className="flex-1 text-[11.5px] border border-[#CBD5E1] rounded-md px-2 py-1 bg-white text-[#1E293B]"
              onKeyDown={(e) => e.key === 'Enter' && handleDecodeAgencyStatement()}
            />
            <button
              onClick={handleDecodeAgencyStatement}
              disabled={decodingCustom || !customAgencyText.trim()}
              className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-medium px-2.5 py-1 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
            >
              {decodingCustom ? '...' : 'Decode AI'}
            </button>
          </div>

          {/* Side-by-side DEPT SAID vs ACTUALLY MEANS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-auto text-[12px]">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-2 flex flex-col gap-1">
              <span className="font-bold text-[10px] text-[#64748B] uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#94A3B8]"></span>
                Dept Said
              </span>
              <p className="text-[11px] text-[#475569] italic leading-tight line-clamp-3">
                "{customDecodedResult?.departmentStatement || decoded.departmentStatement}"
              </p>
            </div>

            <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg p-2 flex flex-col gap-1">
              <span className="font-bold text-[10px] text-[#166534] uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#166534]"></span>
                Actually Means
              </span>
              <p className="text-[11px] text-[#166534] font-medium leading-tight line-clamp-3">
                {customDecodedResult?.actualMeaning || decoded.actualMeaning}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-[#006c4a] bg-[#DCFCE7]/60 p-2 rounded-lg flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[14px]">arrow_circle_right</span>
            <span className="truncate">
              {customDecodedResult?.recommendedAction || decoded.recommendedAction}
            </span>
          </div>
        </div>
      </div>

      {/* Add Fact Modal */}
      {showAddFactModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-[#E2E8F0]">
            <div className="flex justify-between items-center pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-headline font-bold text-[18px] text-[#0F172A]">Add Extracted Fact</h3>
              <button
                onClick={() => setShowAddFactModal(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-3.5 my-4">
              <div>
                <label className="text-[12px] font-bold text-[#475569] uppercase tracking-wider block mb-1">
                  Fact Type / Label
                </label>
                <input
                  type="text"
                  placeholder="e.g. Monetary Relief Demanded, Court Docket #, Vehicle Registration"
                  value={newFactLabel}
                  onChange={(e) => setNewFactLabel(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg p-2 text-[14px]"
                />
              </div>

              <div>
                <label className="text-[12px] font-bold text-[#475569] uppercase tracking-wider block mb-1">
                  Fact Value / Specific Detail
                </label>
                <input
                  type="text"
                  placeholder="e.g. $1,499.00 or CA-99214"
                  value={newFactValue}
                  onChange={(e) => setNewFactValue(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg p-2 text-[14px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                onClick={() => setShowAddFactModal(false)}
                className="px-4 py-2 rounded-lg text-[13px] text-[#64748B] hover:bg-[#F1F5F9]"
              >
                Cancel
              </button>
              <button
                onClick={handleAddFact}
                className="px-4 py-2 rounded-lg text-[13px] font-medium bg-[#0F172A] text-white hover:bg-[#1E293B]"
              >
                Save Fact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
