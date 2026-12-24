const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { loadData, saveData } = require('./database');

const isDevelopment = !app.isPackaged;

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 1050,
    minHeight: 700,
    backgroundColor: '#111914',
    icon: path.join(__dirname, '..', 'assets', 'solardesk.png'),
    title: 'SolarDesk',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (isDevelopment) {
    window.loadURL('http://127.0.0.1:5173');
  } else {
    window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

ipcMain.handle('data:load', () => loadData());
ipcMain.handle('data:save', (_event, data) => saveData(data));
ipcMain.handle('backup:export', async (_event, data) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Guardar copia de seguridad',
    defaultPath: `solardesk-respaldo-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'Respaldo SolarDesk', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { canceled: true };
  await saveData(data, filePath);
  return { canceled: false, filePath };
});
ipcMain.handle('feedback:export', async (_event, feedback) => {
  if (!Array.isArray(feedback)) throw new Error('El registro de opiniones no tiene un formato válido.');
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Exportar registro de opiniones',
    defaultPath: `solardesk-opiniones-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'Registro SolarDesk', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { canceled: true };
  const exportData = { application: 'SolarDesk', exportedAt: new Date().toISOString(), feedback };
  await fs.writeFile(filePath, JSON.stringify(exportData, null, 2), 'utf8');
  return { canceled: false, filePath };
});
ipcMain.handle('backup:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Restaurar copia de seguridad',
    properties: ['openFile'],
    filters: [{ name: 'Respaldo SolarDesk', extensions: ['json'] }]
  });
  if (canceled || !filePaths[0]) return { canceled: true };
  const imported = JSON.parse(await fs.readFile(filePaths[0], 'utf8'));
  if (
    !imported ||
    !Array.isArray(imported.projects) ||
    !Array.isArray(imported.quotes)
  ) {
    throw new Error('El archivo no tiene el formato de un respaldo de SolarDesk.');
  }
  await saveData(imported);
  return { canceled: false, data: loadData() };
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});