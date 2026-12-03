const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const PORT = process.env.HMS_PORT || 3456;
const APP_URL = `http://127.0.0.1:${PORT}`;
const isDev = process.argv.includes('--dev');
const isSmokeTest = process.argv.includes('--smoke-test');

let mainWindow = null;
let serverProcess = null;

function waitForServer(url, retries = 60) {
  return new Promise((resolve, reject) => {
    const check = (attempt) => {
      http
        .get(`${url}/api/ping`, (res) => {
          if (res.statusCode === 200) {
            resolve();
          } else if (attempt < retries) {
            setTimeout(() => check(attempt + 1), 500);
          } else {
            reject(new Error('Server did not return 200 OK'));
          }
        })
        .on('error', () => {
          if (attempt < retries) {
            setTimeout(() => check(attempt + 1), 500);
          } else {
            reject(new Error('Timed out waiting for Next.js server'));
          }
        });
    };
    check(0);
  });
}

function startNextServer() {
  const nextBin = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'bin', 'next');
  const mode = isDev ? 'dev' : 'start';

  serverProcess = spawn(process.execPath, [nextBin, mode, '-p', String(PORT), '-H', '127.0.0.1'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    stdio: 'inherit',
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    show: !isSmokeTest,
    title: 'City Care Hospital - HMS Desktop',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(APP_URL);

  if (isSmokeTest) {
    mainWindow.webContents.once('did-finish-load', () => {
      console.log('ELECTRON_WINDOW_LOADED:', mainWindow.webContents.getURL());
      app.quit();
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  startNextServer();
  try {
    await waitForServer(APP_URL);
    createWindow();
  } catch (err) {
    console.error('Failed to start HMS Desktop:', err);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
  app.quit();
});

app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
  }
});
