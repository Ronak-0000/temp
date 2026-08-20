import { Router, Request, Response } from 'express';
import {
  analyzeCitizenGrievance,
  generateLegalDraft,
  stressTestFiling,
  interpretAgencyResponse,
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

    const result = await analyzeCitizenGrievance(issueText, jurisdiction || 'Bengaluru');
    res.json(result);
  } catch (error: any) {
    console.error('API /analyze-issue error:', error);
    res.status(500).json({ error: error?.message || 'Failed to analyze issue' });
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
