import { Router, Request, Response } from 'express';
import {
  analyzeCitizenGrievance,
  generateLegalDraft,
  stressTestFiling,
  interpretAgencyResponse,
  analyzeUploadedDocument,
  auditRtiApplication,
  searchAuthorityDirectory,
} from './gemini';

export const apiRouter = Router();

// Health check
apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'CaseLoop Civic Legal Engine',
    model: 'gemini-3.7-flash',
    timestamp: new Date().toISOString(),
  });
});

// Analyze natural language citizen grievance
apiRouter.post('/analyze-issue', async (req: Request, res: Response) => {
  try {
    const { issueText, jurisdiction } = req.body;
    if (!issueText || typeof issueText !== 'string') {
      res.status(400).json({ error: 'issueText is required' });
      return;
    }

    const result = await analyzeCitizenGrievance(issueText, jurisdiction || 'Delhi (NCR)');
    res.json(result);
  } catch (error: any) {
    console.error('API /analyze-issue error:', error);
    res.status(500).json({ error: error?.message || 'Failed to analyze issue' });
  }
});

// Search real public authority / nodal contacts
apiRouter.post('/search-officer', async (req: Request, res: Response) => {
  try {
    const { query, city } = req.body;
    if (!query || typeof query !== 'string') {
      res.status(400).json({ error: 'query is required' });
      return;
    }

    const result = await searchAuthorityDirectory(query, city || 'Bengaluru');
    res.json(result);
  } catch (error: any) {
    console.error('API /search-officer error:', error);
    res.status(500).json({ error: error?.message || 'Failed to search authority directory' });
  }
});

// Analyze uploaded PDF / Document / Evidence
apiRouter.post('/analyze-document', async (req: Request, res: Response) => {
  try {
    const { fileBase64, mimeType, fileName, textContent, jurisdiction } = req.body;
    if (!fileBase64 && !textContent) {
      res.status(400).json({ error: 'fileBase64 or textContent is required' });
      return;
    }

    const result = await analyzeUploadedDocument({
      fileBase64,
      mimeType,
      fileName,
      textContent,
      jurisdiction: jurisdiction || 'Delhi (NCR)',
    });
    res.json(result);
  } catch (error: any) {
    console.error('API /analyze-document error:', error);
    res.status(500).json({ error: error?.message || 'Failed to analyze uploaded document' });
  }
});

// Audit RTI Application for strength and statutory compliance
apiRouter.post('/audit-rti', async (req: Request, res: Response) => {
  try {
    const { rtiText, jurisdiction } = req.body;
    if (!rtiText || typeof rtiText !== 'string') {
      res.status(400).json({ error: 'rtiText is required' });
      return;
    }

    const result = await auditRtiApplication(rtiText, jurisdiction || 'Delhi (NCR)');
    res.json(result);
  } catch (error: any) {
    console.error('API /audit-rti error:', error);
    res.status(500).json({ error: error?.message || 'Failed to audit RTI application' });
  }
});

// Generate formal legal notice draft
apiRouter.post('/generate-filing', async (req: Request, res: Response) => {
  try {
    const { caseData, instructions } = req.body;
    if (!caseData) {
      res.status(400).json({ error: 'caseData is required' });
      return;
    }

    const draft = await generateLegalDraft(caseData, instructions);
    res.json(draft);
  } catch (error: any) {
    console.error('API /generate-filing error:', error);
    res.status(500).json({ error: error?.message || 'Failed to generate filing draft' });
  }
});

// Perform adversarial stress testing
apiRouter.post('/stress-test', async (req: Request, res: Response) => {
  try {
    const { caseData } = req.body;
    if (!caseData) {
      res.status(400).json({ error: 'caseData is required' });
      return;
    }

    const testResults = await stressTestFiling(caseData);
    res.json(testResults);
  } catch (error: any) {
    console.error('API /stress-test error:', error);
    res.status(500).json({ error: error?.message || 'Failed to stress test filing' });
  }
});

// Decode agency bureaucratic reply
apiRouter.post('/interpret-response', async (req: Request, res: Response) => {
  try {
    const { departmentStatement, caseContext } = req.body;
    if (!departmentStatement || typeof departmentStatement !== 'string') {
      res.status(400).json({ error: 'departmentStatement is required' });
      return;
    }

    const decoded = await interpretAgencyResponse(departmentStatement, caseContext);
    res.json(decoded);
  } catch (error: any) {
    console.error('API /interpret-response error:', error);
    res.status(500).json({ error: error?.message || 'Failed to interpret response' });
  }
});
