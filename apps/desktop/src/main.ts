import { app, BrowserWindow, ipcMain, screen, shell, dialog } from 'electron'
import { join } from 'path'
import { writeFileSync } from 'fs'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workArea

  mainWindow = new BrowserWindow({
    title: 'Grid Passport Maker AI',
    width: width * 0.9,
    height: height * 0.8,
    minWidth: 1024,
    minHeight: 768,
    backgroundColor: '#ffffff',
    show: false,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadURL('http://localhost:5173')

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('print-pdf', async (_event, dataUrl?: string) => {
  if (!mainWindow) throw new Error('Main window not found')

  const pdfBuffer = await mainWindow.webContents.printToPDF({ margins: { marginType: 'none' } })

  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save PDF',
    defaultPath: `passport-grid-${Date.now()}.pdf`,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })

  if (filePath) {
    writeFileSync(filePath, pdfBuffer)
    return filePath
  }

  return null
})

ipcMain.handle('save-file', async (_event, fileName: string, data: string) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    title: 'Save Passport Grid',
    defaultPath: fileName,
    filters: [
      { name: 'PDF', extensions: ['pdf'] },
      { name: 'PNG', extensions: ['png'] },
      { name: 'JPEG', extensions: ['jpg', 'jpeg'] }
    ]
  })

  if (!result.canceled && result.filePath) {
    writeFileSync(result.filePath, data)
    return result.filePath
  }

  throw new Error('Save cancelled')
})
