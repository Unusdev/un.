/* 1.2.1 2021-04-23 18:14:05 - fixed for modern Electron */
const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  ipcMain
} = require("electron");
const path = require("path");
const { registerFileViewer, openFileViewer, isFileViewerOpen } = require("./modkit/fileviewer/window");
const { registerDesktop, openDesktop } = require("./modkit/desktop/window");
const { registerAnimeEditor, openAnimeEditor, isAnimeEditorOpen } = require("./modkit/animeeditor/window");
const { openSSMaker, isSSMakerOpen } = require("./modkit/ssmaker/window");
const { registerUnconfig } = require("./modkit/unconfig/window");

let mainWindow;
let menu;
app.textlist = {
  "txt.quitAppConfirm": "Do you really want to quit Incredibox?",
  "bt.quit": "Quit",
  "bt.cancel": "Cancel"
};
app.name = "Incredibox";
ipcMain.on("get-locale", (event) => {
  event.returnValue = app.getLocale();
});
let splashWindow;

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    frame: false,
    backgroundColor: "#000000",
    show: false,
    webPreferences: {
      autoplayPolicy: "no-user-gesture-required"
    }
  });
  splashWindow.loadFile(path.join(__dirname, "app", "splash.html"));
  splashWindow.once("ready-to-show", () => {
    splashWindow.show();
  });
  splashWindow.on("closed", () => {
    splashWindow = null;
    createWindow();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    title: "Incredibox",
    width: 1980,
    height: 1200,
    minWidth: 1074,
    minHeight: 768,
    titleBarStyle: "hidden",
    backgroundColor: "#000000",
    show: false,
    fullscreen: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: false,
      sandbox: false
    }
  });
  mainWindow.loadFile(
    path.join(__dirname, "app", "index.html")
  );
  mainWindow.webContents.closeDevTools();
  
  mainWindow.once(
    "ready-to-show",
    () => {
      mainWindow.show();
    }
  );
  menu = Menu.buildFromTemplate(myMenu);
  Menu.setApplicationMenu(menu);
  mainWindow.on("close", (event) => {
    if (!app.quitting) {
      event.preventDefault();
      if (process.platform === "darwin") {
        dialog.showMessageBox(mainWindow, {
          type: "question",
          title: "Confirm",
          buttons: [
            app.textlist["bt.quit"],
            app.textlist["bt.cancel"]
          ],
          cancelId: 1,
          defaultId: 0,
          message: app.textlist["txt.quitAppConfirm"]
        }).then((result) => {
          if (result.response === 0) {
            mainWindow.destroy();
            app.quit();
          }
        });
      } else {
        mainWindow.destroy();
        app.quit();
      }
    }
  });
}

const myMenu = [
  {
    role: "window",
    submenu: [
      {
        role: "zoom"
      },
      {
        role: "togglefullscreen"
      },
      {
        type: "separator"
      },
      {
        role: "minimize"
      },
      {
        role: "close"
      }
    ]
  },
  {
    label: "Edit",
    submenu: [
      {
        role: "undo"
      },
      {
        role: "redo"
      },
      {
        type: "separator"
      },
      {
        role: "cut"
      },
      {
        role: "copy"
      },
      {
        role: "paste"
      },
      {
        role: "delete"
      },
      {
        role: "selectall"
      }
    ]
  },
  {
    label: "Tools",
    submenu: [
      {
        label: "Modkit Desktop",
        accelerator: "CmdOrCtrl+Shift+M",
        click: () => openDesktop(BrowserWindow)
      }
    ]
  }
];

if (process.platform === "darwin") {
  myMenu.unshift({
    label: app.name,
    submenu: [
      {
        role: "about"
      },
      {
        type: "separator"
      },
      {
        role: "hide"
      },
      {
        role: "hideothers"
      },
      {
        role: "unhide"
      },
      {
        type: "separator"
      },
      {
        role: "quit"
      }
    ]
  });
}

app.whenReady().then(() => {
  registerFileViewer(ipcMain, {
    roots: {
      app: path.join(__dirname, "app"),
      assets: path.join(__dirname, "app", "asset-v2")
      // add "mods" here once you create a mods/ folder:
      // mods: path.join(__dirname, "mods"),
    }
  });
  registerAnimeEditor(ipcMain);
  registerUnconfig(ipcMain, {
    sndDir: path.join(__dirname, "app", "snd"),
    cssFile: path.join(__dirname, "app", "css", "style.min.css")
  });
  registerDesktop(ipcMain, {
    BrowserWindow,
    tools: [
      {
        id: "fileviewer",
        label: "File Viewer",
        icon: "fileviewericon.png",
        launch: (BW) => openFileViewer(BW),
        isRunning: () => isFileViewerOpen()
      },
      {
        id: "animeeditor",
        label: "Anime Editor",
        icon: "animeeditoricon.png",
        launch: (BW) => openAnimeEditor(BW),
        isRunning: () => isAnimeEditorOpen()
      },
      {
        id: "ssmaker",
        label: "Sprite Sheet Maker",
        icon: "spriteicon.png",
        launch: (BW) => openSSMaker(BW),
        isRunning: () => isSSMakerOpen()
      },
      {
        id: "unconfig",
        label: "Config",
        icon: "unconfigicon.png"
        // no launch/isRunning — unconfig only runs embedded in the
        // Modkit Desktop dock, it doesn't open as a standalone window.
      }
      // add more tools here later, e.g.:
      // { id: "soundeditor", label: "Sound Editor", icon: "🎚️", launch: (BW) => openSoundEditor(BW), isRunning: () => isSoundEditorOpen() },
    ]
  });
  createSplashWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  app.quitting = true;
});
