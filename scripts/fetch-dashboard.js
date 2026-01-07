#!/usr/bin/env node
'use strict';

const fs = require('fs');
const fse = require('fs-extra');
const path = require('path');
const axios = require('axios');
const AdmZip = require('adm-zip');

async function main() {
  const root = path.resolve(__dirname, '..');
  const cfgPath = path.join(root, 'waha.config.json');
  if (!fs.existsSync(cfgPath)) {
    console.error('Missing waha.config.json');
    process.exit(1);
  }
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
  const repo = cfg.waha?.dashboard?.repo;
  const ref = cfg.waha?.dashboard?.ref;
  if (!repo || !ref) {
    console.error('Invalid dashboard config in waha.config.json');
    process.exit(1);
  }

  const url = `https://github.com/${repo}/archive/${ref}.zip`;
  const tmpDir = path.join(root, '.tmp_dashboard');
  const zipPath = path.join(tmpDir, `${ref}.zip`);
  const outDir = path.join(root, 'src', 'dashboard');

  await fse.ensureDir(tmpDir);
  await fse.ensureDir(outDir);

  console.log(`Downloading dashboard: ${url}`);
  const resp = await axios.get(url, { responseType: 'arraybuffer' });
  fs.writeFileSync(zipPath, resp.data);

  console.log('Extracting...');
  const zip = new AdmZip(zipPath);
  zip.extractAllTo(tmpDir, true);

  const extractedRoot = path.join(tmpDir, `dashboard-${ref}`);
  if (!fs.existsSync(extractedRoot)) {
    const candidates = fs.readdirSync(tmpDir).filter((d) => d.startsWith('dashboard-'));
    if (candidates.length) {
      console.warn(`Detected ${candidates[0]} as dashboard root`);
      extractedRoot = path.join(tmpDir, candidates[0]);
    } else {
      console.error('Cannot locate extracted dashboard folder');
      process.exit(1);
    }
  }

  console.log('Cleaning src/dashboard ...');
  await fse.emptyDir(outDir);

  console.log('Copying assets ...');
  await fse.copy(extractedRoot, outDir, { overwrite: true });

  console.log('Dashboard assets ready in src/dashboard');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

