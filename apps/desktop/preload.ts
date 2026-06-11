contextBridge.exposeInMainWorld('electronAPI', {
  print: async (html: string) => {
    return window.electron.ipcRenderer.invoke('print-pdf', html)
  },
  saveFile: async (fileName: string, data: Buffer) => {
    return window.electron.ipcRenderer.invoke('save-file', fileName, data)
  },
  getPath: (name: string) => {
    return window.electron.ipcRenderer.invoke('get-path', name)
  }
})
