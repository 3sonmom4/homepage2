import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { build as viteBuild, createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const PORT = 3000;

const ROOT_FILES = [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'server.ts',
  'metadata.json',
  '.env.example',
  '.gitignore',
];

const INCLUDE_DIRS = ['src', 'public', 'dist'];

let activeBuildPromise: Promise<void> | null = null;

async function ensureProductionBuild(): Promise<void> {
  const distIndex = path.join(ROOT_DIR, 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    return;
  }

  if (!activeBuildPromise) {
    activeBuildPromise = viteBuild({ root: ROOT_DIR, logLevel: 'silent' })
      .then(() => undefined)
      .finally(() => {
        activeBuildPromise = null;
      });
  }

  await activeBuildPromise;
}

function addDirectoryToZip(zip: JSZip, fsDir: string, zipPrefix: string): void {
  if (!fs.existsSync(fsDir)) {
    return;
  }

  const entries = fs.readdirSync(fsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') {
      continue;
    }

    const fullPath = path.join(fsDir, entry.name);
    const zipPath = `${zipPrefix}/${entry.name}`;

    if (entry.isDirectory()) {
      addDirectoryToZip(zip, fullPath, zipPath);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(fullPath);
      zip.file(zipPath, content);
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/download-project', async (_req: Request, res: Response) => {
    try {
      await ensureProductionBuild();

      const zip = new JSZip();

      for (const fileName of ROOT_FILES) {
        const filePath = path.join(ROOT_DIR, fileName);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          zip.file(fileName, fs.readFileSync(filePath));
        }
      }

      for (const dirName of INCLUDE_DIRS) {
        addDirectoryToZip(zip, path.join(ROOT_DIR, dirName), dirName);
      }

      const guideText = [
        '씩씩한 낭만쟁이 자기소개 웹페이지 - 웹서버 업로드 안내',
        '========================================================',
        '',
        '1. 일반 웹서버(아파치, 엔진엑스, 카페24, 닷홈, Netlify 등)에 바로 올리기',
        '   - 압축을 푼 뒤 dist 폴더 안에 있는 모든 파일(index.html, assets 폴더)을',
        '     웹서버의 기본 웹 폴더(public_html, www, htdocs 등)에 그대로 업로드하세요.',
        '',
        '2. 소스 파일을 수정해서 다시 빌드하기',
        '   - Node.js 환경에서 아래 순서로 실행하면 됩니다.',
        '     npm install',
        '     npm run build',
        '   - 빌드가 끝나면 dist 폴더에 최신 파일이 만들어집니다.',
        '',
      ].join('\n');

      zip.file('웹서버_업로드_안내.txt', guideText);

      const archiveBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="gimbap-family-intro-project.zip"',
      );
      res.setHeader('Cache-Control', 'no-store');
      res.send(archiveBuffer);
    } catch (error) {
      console.error('Failed to build project zip:', error);
      res.status(500).json({ error: '압축 파일 생성에 실패했습니다.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
