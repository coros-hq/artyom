const { app, BrowserWindow, ipcMain, globalShortcut, screen, desktopCapturer, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const http = require('http')
const https = require('https')

const isDev = process.env.NODE_ENV === 'development'


const PROJECTS_ROOT = path.join(app.getPath('userData'), 'projects')

// Fix: pass PROJECTS_ROOT as argument
if (!fs.existsSync(PROJECTS_ROOT)) fs.mkdirSync(PROJECTS_ROOT, { recursive: true })

// Create mode subdirectories
;['design', 'business'].forEach(mode => {
  const dir = path.join(PROJECTS_ROOT, mode)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
})

let overlayWindow = null
let mainWindow = null

function projectDir(mode) {
  return path.join(PROJECTS_ROOT, mode || 'design')
}

function projectPath(mode, id) {
  return path.join(projectDir(mode), `${id}.json`)
}

function createOverlayWindow() {
  const { width, height } = screen.getPrimaryDisplay().bounds

  overlayWindow = new BrowserWindow({
    x: 0, y: 0,
    width, height,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload-overlay.js'),
    },
  })

  overlayWindow.setIgnoreMouseEvents(false)
  overlayWindow.loadFile(path.join(__dirname, 'overlay.html'))
  overlayWindow.setAlwaysOnTop(true, 'screen-saver')

  ipcMain.once('overlay:capture', async (_, rect) => {
    overlayWindow?.close()
    overlayWindow = null

    try {
      const { x, y, width: w, height: h } = rect
      const scaleFactor = screen.getPrimaryDisplay().scaleFactor

      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: {
          width: Math.round(screen.getPrimaryDisplay().bounds.width * scaleFactor),
          height: Math.round(screen.getPrimaryDisplay().bounds.height * scaleFactor),
        }
      })

      const source = sources[0]
      if (!source) return

      const fullImage = source.thumbnail
      const cropped = fullImage.crop({
        x: Math.round(x * scaleFactor),
        y: Math.round(y * scaleFactor),
        width: Math.round(w * scaleFactor),
        height: Math.round(h * scaleFactor),
      })

      const base64 = cropped.toJPEG(90).toString('base64')
      mainWindow?.webContents.send('screenshot:captured', base64)
      mainWindow?.focus()
    } catch (err) {
      console.error('Screenshot error:', err)
    }
  })

  ipcMain.once('overlay:cancel', () => {
    overlayWindow?.close()
    overlayWindow = null
  })
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (overlayWindow) return
    createOverlayWindow()
  })
}

ipcMain.handle('fetch-url', async (_, url) => {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http
    client.get(url, { headers: { 'user-agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const redirectUrl = res.headers.location.startsWith('http')
          ? res.headers.location
          : new URL(res.headers.location, url).toString()
        client.get(redirectUrl, { headers: { 'user-agent': 'Mozilla/5.0' } }, (res2) => {
          let data = ''
          res2.on('data', chunk => data += chunk)
          res2.on('end', () => resolve(data))
        }).on('error', reject)
        return
      }
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => resolve(data))
    }).on('error', reject)
  })
})

ipcMain.handle('projects:list', (_, mode) => {
  const dir = projectDir(mode)
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
        return { id: data.id, name: data.name, updatedAt: data.updatedAt, messageCount: data.messages?.length ?? 0 }
      } catch { return null }
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
})

ipcMain.handle('projects:load', (_, mode, id) => {
  try {
    return JSON.parse(fs.readFileSync(projectPath(mode, id), 'utf8'))
  } catch { return null }
})

ipcMain.handle('projects:save', (_, mode, project) => {
  project.updatedAt = new Date().toISOString()
  fs.writeFileSync(projectPath(mode, project.id), JSON.stringify(project, null, 2))
  return true
})

ipcMain.handle('projects:delete', (_, mode, id) => {
  try { fs.unlinkSync(projectPath(mode, id)) } catch {}
  return true
})

ipcMain.handle('export:markdown', async (_, { filename, content }) => {
  console.log('export:markdown called', filename)
  try {
    const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
      title: 'Export conversation',
      defaultPath: path.join(app.getPath('documents'), filename),
      filters: [{ name: 'Markdown', extensions: ['md'] }],
    })
    console.log('dialog result:', { filePath, canceled })
    if (canceled || !filePath) return { success: false }
    fs.writeFileSync(filePath, content, 'utf8')
    console.log('file written successfully')
    return { success: true, filePath }
  } catch (err) {
    console.error('export:markdown error:', err)
    return { success: false, error: err.message }
  }
})

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0f0f0f',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/dist/index.html'))
  }
  
}

app.whenReady().then(() => {
  createWindow()
  registerShortcuts()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})