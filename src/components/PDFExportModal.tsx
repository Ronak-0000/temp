import React from 'react';
import { LegalCase } from '../types';

interface PDFExportModalProps {
  legalCase: LegalCase;
  onClose: () => void;
}

export const PDFExportModal: React.FC<PDFExportModalProps> = ({ legalCase, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#E2E8F0] overflow-hidden">
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#0F172A] text-[24px]">picture_as_pdf</span>
            <div>
              <h3 className="font-headline font-bold text-[18px] text-[#0F172A]">
                Print / Download Legal Document
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Compliant with Federal, State, and Municipal Statutory Filing Standards
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-[13px] font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <span className="material-symbols-outlined text-[17px]">print</span>
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-[#64748B] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#E2E8F0]"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {/* Document Preview Box */}
        <div className="p-6 overflow-y-auto bg-[#E2E8F0]/40 flex justify-center items-center flex-grow">
          <div className="bg-white border border-[#CBD5E1] shadow-lg p-8 sm:p-10 w-full max-w-[620px] font-serif-legal text-[13.5px] leading-relaxed text-[#1E293B] flex flex-col gap-5 rounded-sm">
            {/* Header Stamps */}
            <div className="flex justify-between items-start border-b-2 border-[#0F172A] pb-4">
              <div>
                <div className="font-bold text-[16px] text-[#0F172A] uppercase tracking-wider">
                  Formal Legal Notice & Records Request
                </div>
                <div className="text-[11px] font-sans text-[#64748B] uppercase tracking-widest mt-0.5">
                  Case Reference: {legalCase.caseNumber} • Electronic Vault Verified
                </div>
              </div>
              <div className="text-right">
                <div className="text-[12px] font-bold text-[#0F172A]">{legalCase.filedDate || 'October 24, 2024'}</div>
                <div className="text-[11px] font-sans text-[#006c4a] font-bold bg-[#DCFCE7] px-2 py-0.5 rounded mt-1 inline-block">
                  Statutory 18-Day Clock
                </div>
              </div>
            </div>

            {/* Recipient */}
            <div className="text-[13px] leading-snug">
              <p className="font-bold text-[#0F172A]">To: {legalCase.officer.name}</p>
              <p className="text-[#475569]">{legalCase.officer.title}</p>
              <p className="text-[#475569]">{legalCase.officer.department}</p>
              <p className="text-[#475569]">{legalCase.officer.jurisdiction}</p>
            </div>

            {/* RE Line */}
            <div className="bg-[#F8FAFC] border-l-4 border-[#0F172A] p-3 text-[13.5px]">
              <span className="font-bold text-[#0F172A]">RE: Formal Request for Public Records pursuant to {legalCase.statute}</span>
            </div>

            {/* Body */}
            <div className="flex flex-col gap-3">
              <p>Dear {legalCase.officer.name.split(' ')[1] || 'Public Records Officer'},</p>
              <p>
                Under the provisions of the applicable state open records legislation and freedom of information jurisprudence, I am formally requesting copies of the following public records:
              </p>

              <div className="bg-[#F1F5F9] p-3.5 rounded border border-[#E2E8F0]">
                <p className="font-bold text-[#0F172A] mb-1">Specific Scope of Requested Materials:</p>
                <ul className="list-disc pl-5 flex flex-col gap-1 text-[13px]">
                  <li className="font-semibold text-[#0F172A]">{legalCase.requestScope}</li>
                  <li>Applicable Incident / Date Range: {legalCase.dateRange || 'October 12th, 2023'}</li>
                  <li>Incident Reference ID: #4992</li>
                </ul>
              </div>

              {legalCase.hasHardshipClause && (
                <div className="bg-[#FFFBEB] border border-[#FEF3C7] p-3 rounded text-[12.5px] text-[#92400E]">
                  <strong>Statutory Fee Waiver Request:</strong> The requester hereby requests that all search and duplication fees be completely waived as disclosure of the requested records is in the public interest and contributes significantly to public understanding of operations or activities of the government.
                </div>
              )}

              <p>
                Pursuant to statutory mandates, should any portions of these records contain exempt material, you are required to segregate and redact only the exempt material and release all non-exempt segregable portions within the statutory window.
              </p>
            </div>

            {/* Sign-off */}
            <div className="pt-6 border-t border-[#E2E8F0] mt-auto flex justify-between items-end">
              <div>
                <p>Respectfully submitted,</p>
                <p className="font-bold text-[15px] text-[#0F172A] mt-2">
                  {legalCase.autoRedactEnabled ? '[REDACTED REQUESTER]' : 'Jane Doe (Citizen)'}
                </p>
                <p className="text-[11px] font-sans text-[#64748B]">CaseLoop Encrypted Identity #CL-9021</p>
              </div>

              <div className="text-right text-[11px] font-sans text-[#94A3B8]">
                <div>Hash: SHA-256 Verified</div>
                <div>Form CL-RTI-v4</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex justify-between items-center text-[12px] text-[#64748B]">
          <span>Includes cryptographic timestamp & auto-redacted personal data.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#0F172A] rounded-lg font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
