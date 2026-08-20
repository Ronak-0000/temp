import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { apiRouter } from './server/apiRouter';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Attach backend API routes
app.use('/api', apiRouter);

// Serve frontend static build in production
const distPath = path.resolve(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  const indexHtml = path.join(distPath, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      // If dist/index.html is not yet built, provide friendly guidance
      res.status(200).send(`
        <html>
          <head><title>CaseLoop Civic Legal Engine</title></head>
          <body style="font-family:sans-serif;padding:40px;text-align:center;">
            <h2>CaseLoop Engine API is Running</h2>
            <p>If you see this page, run <code>npm run build</code> on Render to serve the client app.</p>
          </body>
        </html>
      `);
    }
  });
});

app.listen(Number(PORT), HOST, () => {
  console.log(`CaseLoop Civic Legal Engine server listening on http://${HOST}:${PORT}`);
});
