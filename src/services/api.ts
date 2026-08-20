import { LegalCase } from '../types';

export interface AIAnalysisResponse {
  category: string;
  rulebookId: string;
  title: string;
  statute: string;
  officer: {
    name: string;
    title: string;
    department: string;
    avatar: string;
    jurisdiction: string;
    email: string;
  };
  facts: Array<{ label: string; value: string }>;
  requestScope: string;
  dateRange: string;
  piiItems: Array<{ original: string; type: string; masked: boolean }>;
  redactedText: string;
  daysRemaining: number;
  initialScore: number;
  legalDiagnosis: string;
  vulnerabilities: string[];
  recommendedFixes: string[];
}

export interface AIFilingDraftResponse {
  formalLetter: string;
  statutoryClauses: string[];
  recommendedExhibits: string[];
}

export interface AIStressTestResponse {
  score: number;
  grade: string;
  vulnerabilities: Array<{
    title: string;
    description: string;
    impact: 'low' | 'medium' | 'high';
    fixAvailable: boolean;
    fixActionText: string;
  }>;
  strengths: string[];
  appellateStrategy: string;
}

export interface AIDecodedResponse {
  departmentStatement: string;
  actualMeaning: string;
  bureaucraticTactic: string;
  severity: 'low' | 'medium' | 'high';
  recommendedAction: string;
  appealDeadlineDays: number;
  suggestedRebuttal: string;
}

export async function analyzeIssueApi(
  issueText: string,
  jurisdiction: string = 'Bengaluru'
): Promise<AIAnalysisResponse> {
  const response = await fetch('/api/analyze-issue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ issueText, jurisdiction }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to analyze issue (${response.status})`);
  }

  return response.json();
}

export async function generateFilingDraftApi(
  caseData: LegalCase,
  instructions?: string
): Promise<AIFilingDraftResponse> {
  const response = await fetch('/api/generate-filing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caseData, instructions }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to generate draft (${response.status})`);
  }

  return response.json();
}

export async function stressTestApi(
  caseData: LegalCase
): Promise<AIStressTestResponse> {
  const response = await fetch('/api/stress-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caseData }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to stress test filing (${response.status})`);
  }

  return response.json();
}

export async function interpretResponseApi(
  departmentStatement: string,
  caseContext?: string
): Promise<AIDecodedResponse> {
  const response = await fetch('/api/interpret-response', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ departmentStatement, caseContext }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Failed to interpret response (${response.status})`);
  }

  return response.json();
}
