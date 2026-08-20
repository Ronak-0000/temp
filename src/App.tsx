import React, { useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RulebookSelector } from './components/RulebookSelector';
import { FilingWorkspace } from './components/FilingWorkspace';
import { MyFilingsDashboard } from './components/MyFilingsDashboard';
import { RulebooksModal } from './components/RulebooksModal';
import { AppealTrackerModal } from './components/AppealTrackerModal';
import { RevisionHistoryModal } from './components/RevisionHistoryModal';
import { ShareModal } from './components/ShareModal';
import { PDFExportModal } from './components/PDFExportModal';
import { LegalInfoModal } from './components/LegalInfoModal';
import { INITIAL_CASES, INITIAL_RULEBOOKS } from './data/mockData';
import { LegalCase, Rulebook, ExtractedFact } from './types';
import { AIAnalysisResponse } from './services/api';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'workspace' | 'my-filings'>('home');
  const [cases, setCases] = useState<LegalCase[]>(INITIAL_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(INITIAL_CASES[0].id);
  const [rulebooks] = useState<Rulebook[]>(INITIAL_RULEBOOKS);
  const [selectedCity, setSelectedCity] = useState<string>('Bengaluru');

  // Modals state
  const [showRulebooksModal, setShowRulebooksModal] = useState(false);
  const [showAppealTracker, setShowAppealTracker] = useState(false);
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [caseToShare, setCaseToShare] = useState<LegalCase | null>(null);
  const [caseToPDF, setCaseToPDF] = useState<LegalCase | null>(null);
  const [legalModalType, setLegalModalType] = useState<
    'disclaimer' | 'accessibility' | 'rulebooks' | 'privacy' | null
  >(null);

  const currentCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const handleUpdateCase = (updatedCase: LegalCase) => {
    setCases((prev) => prev.map((c) => (c.id === updatedCase.id ? updatedCase : c)));
  };

  const handleSelectCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setCurrentView('workspace');
  };

  const handleLaunchAICase = (aiData: AIAnalysisResponse, rawText: string) => {
    const newCaseId = `case-${Date.now()}`;
    const formattedFacts: ExtractedFact[] = aiData.facts.map((f, idx) => ({
      id: `fact-${Date.now()}-${idx}`,
      label: f.label,
      value: f.value,
    }));

    const formattedPii = (aiData.piiItems || []).map((p, idx) => ({
      id: `pii-${Date.now()}-${idx}`,
      original: p.original,
      type: p.type,
      masked: true,
    }));

    const todayStr = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());

    const newCase: LegalCase = {
      id: newCaseId,
      caseNumber: `#CL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      title: aiData.title,
      category: aiData.category,
      rulebookId: aiData.rulebookId,
      status: 'drafting',
      statusBadge: 'AI Diagnosed',
      statusType: 'success',
      deadlineText: `Reply required in ${aiData.daysRemaining} days`,
      filedDate: todayStr,
      description: aiData.legalDiagnosis,
      rawIntakeText: rawText,
      redactedText: aiData.redactedText,
      piiItems: formattedPii.length > 0 ? formattedPii : [
        { id: `pii-${Date.now()}-1`, original: 'Citizen Requester', type: 'Identity', masked: true },
      ],
      facts: formattedFacts.length > 0 ? formattedFacts : [
        { id: `fact-${Date.now()}-1`, label: 'Primary Grievance', value: rawText },
      ],
      officer: {
        name: aiData.officer.name,
        title: aiData.officer.title,
        department: aiData.officer.department,
        avatar: aiData.officer.avatar || 'PO',
        jurisdiction: aiData.officer.jurisdiction || selectedCity,
        email: aiData.officer.email,
      },
      requestScope: aiData.requestScope,
      dateRange: aiData.dateRange || 'Past 90 Days',
      statute: aiData.statute,
      score: aiData.initialScore || 85,
      hasHardshipClause: false,
      autoRedactEnabled: true,
      autoEscalateEnabled: true,
      daysRemaining: aiData.daysRemaining || 18,
      revisionCount: 1,
      lastEdited: 'Just now',
    };

    setCases((prev) => [newCase, ...prev]);
    setSelectedCaseId(newCaseId);
    setCurrentView('workspace');
  };

  const handleSelectRulebook = (rulebookId: string, initialPrompt?: string) => {
    // If the user selected a rulebook or came from an analyzed prompt
    let title = 'New Filing Draft';
    let category = 'Public Records Request';
    let scope = 'Body worn camera footage and written incident reports.';
    let statute = 'Sunshine Law § 119.07';

    if (rulebookId === 'consumer') {
      title = 'Consumer Dispute - Defective Product & Deficient Service';
      category = 'Consumer Disputes';
      scope = 'Formal 15-day statutory demand for complete refund/replacement and consequential damages.';
      statute = 'Consumer Protection Act 2019 § 35';
    } else if (rulebookId === 'tenancy') {
      title = 'Tenancy Dispute - Security Deposit Recovery';
      category = 'Tenant Protections';
      scope = 'Statutory notice demanding immediate return of withheld security deposit with applicable interest.';
      statute = 'Residential Tenancy & Rent Protection Act';
    } else if (rulebookId === 'employment') {
      title = 'Wage Recovery & Final Settlement Demand';
      category = 'Corporate & Labor Law';
      scope = 'Demand for immediate release of unpaid compensation and experience certification.';
      statute = 'Payment of Wages Act § 15';
    }

    const newCaseId = `case-${Date.now()}`;
    const newCase: LegalCase = {
      ...currentCase,
      id: newCaseId,
      caseNumber: `#CL-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      title: initialPrompt ? `Case: ${initialPrompt.slice(0, 45)}...` : title,
      category,
      rulebookId,
      requestScope: initialPrompt ? initialPrompt : scope,
      statute,
      filedDate: 'October 24, 2024',
      status: 'drafting',
      statusBadge: 'In Progress',
      statusType: 'warning',
      score: 84,
      hasHardshipClause: false,
      autoRedactEnabled: true,
      autoEscalateEnabled: false,
      daysRemaining: 18,
      lastEdited: 'Just now',
    };

    setCases((prev) => [newCase, ...prev]);
    setSelectedCaseId(newCaseId);
    setCurrentView('workspace');
  };

  const handleNewFiling = () => {
    setCurrentView('home');
  };

  const handleDownloadPDF = (legalCase: LegalCase) => {
    setCaseToPDF(legalCase);
  };

  const handleShareCase = (legalCase: LegalCase) => {
    setCaseToShare(legalCase);
  };

  const handleOpenQuickAction = (action: 'appeal' | 'history' | 'rulebooks') => {
    if (action === 'appeal') setShowAppealTracker(true);
    if (action === 'history') setShowRevisionHistory(true);
    if (action === 'rulebooks') setShowRulebooksModal(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#191C1E] font-sans antialiased">
      {/* TopNavBar Header */}
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        unreadNotifications={2}
      />

      {/* Main View Router */}
      <main className="flex-grow flex flex-col">
        {currentView === 'home' && (
          <RulebookSelector
            rulebooks={rulebooks}
            selectedCity={selectedCity}
            onSelectRulebook={handleSelectRulebook}
            onLaunchAICase={handleLaunchAICase}
            onViewAllRulebooks={() => setShowRulebooksModal(true)}
            onAnalyzePrompt={(prompt) => {
              // Can pass to workspace
            }}
          />
        )}

        {currentView === 'workspace' && (
          <FilingWorkspace
            currentCase={currentCase}
            onUpdateCase={handleUpdateCase}
            onNavigate={setCurrentView}
            onDownloadPDF={handleDownloadPDF}
          />
        )}

        {currentView === 'my-filings' && (
          <MyFilingsDashboard
            cases={cases}
            onSelectCase={handleSelectCase}
            onNewFiling={handleNewFiling}
            onDownloadPDF={handleDownloadPDF}
            onShareCase={handleShareCase}
            onOpenQuickAction={handleOpenQuickAction}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onOpenLegal={(type) => {
          if (type === 'rulebooks') {
            setShowRulebooksModal(true);
          } else {
            setLegalModalType(type);
          }
        }}
      />

      {/* Modals */}
      {showRulebooksModal && (
        <RulebooksModal
          rulebooks={rulebooks}
          onSelectRulebook={handleSelectRulebook}
          onClose={() => setShowRulebooksModal(false)}
        />
      )}

      {showAppealTracker && (
        <AppealTrackerModal
          onClose={() => setShowAppealTracker(false)}
          onOpenWorkspace={() => setCurrentView('workspace')}
        />
      )}

      {showRevisionHistory && (
        <RevisionHistoryModal onClose={() => setShowRevisionHistory(false)} />
      )}

      {caseToShare && (
        <ShareModal
          legalCase={caseToShare}
          onClose={() => setCaseToShare(null)}
        />
      )}

      {caseToPDF && (
        <PDFExportModal
          legalCase={caseToPDF}
          onClose={() => setCaseToPDF(null)}
        />
      )}

      {legalModalType && (
        <LegalInfoModal
          type={legalModalType}
          onClose={() => setLegalModalType(null)}
        />
      )}
    </div>
  );
}
