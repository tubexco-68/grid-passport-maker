import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import { format } from 'date-fns'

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
    require('electron').shell.openExternal(url)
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

ipcMain.handle('print-pdf', async (_, data) => {
  if (!mainWindow) throw new Error('Main window not found')

  const pdfPath = join(app.getPath('temp'), `passport-grid-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.pdf`)
  await mainWindow.webContents.printToPDF({ margin: '0px' }, (error, pdfBuffer) => {
    if (error) throw error
    require('fs').writeFileSync(pdfPath, pdfBuffer)
    return pdfPath
  })

  return pdfPath
})

ipcMain.handle('save-file', async (_, fileName, data) => {
  const dialog = require('electron').dialog
  const result = await dialog.showSaveDialog(mainWindow!, {
    title: 'Save Passport Grid',
    defaultPath: fileName,
    filters: [
      { name: 'PDF', extensions: ['pdf'] },
      { name: 'PNG', extensions: ['png'] },
      { name: 'JPEG', extensions: ['jpg', 'jpeg'] }
    ]
  })

  if (!result.canceled) {
    require('fs').writeFileSync(result.filePath, data)
    return result.filePath
  }

  throw new Error('Save cancelled')
})
