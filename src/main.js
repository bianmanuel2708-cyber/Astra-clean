const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow;
let selectedFolder = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#080510',
    title: 'ASTRA CLEAN',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (result.canceled) return null;
  selectedFolder = result.filePaths[0];
  return selectedFolder;
});

ipcMain.handle('scan-folder', async () => {
  if (!selectedFolder) return [];

  const files = [];

  function scan(folder) {
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      const fullPath = path.join(folder, item.name);

      try {
        if (item.isDirectory()) {
          scan(fullPath);
        } else {
          const stat = fs.statSync(fullPath);
          files.push({
            name: item.name,
            path: fullPath,
            size: stat.size
          });
        }
      } catch {}
    }
  }

  scan(selectedFolder);
  return files;
});

ipcMain.handle('move-to-trash', async (_, filePaths) => {
  if (!selectedFolder || !Array.isArray(filePaths)) return false;

  for (const filePath of filePaths) {
    const resolved = path.resolve(filePath);
    const relative = path.relative(selectedFolder, resolved);

    if (relative.startsWith('..') || path.isAbsolute(relative)) continue;

    try {
      await shell.trashItem(resolved);
    } catch (error) {
      console.error(error);
    }
  }

  return true;
});

ipcMain.handle('open-folder', async () => {
  if (!selectedFolder) return false;
  await shell.openPath(selectedFolder);
  return true;
});
