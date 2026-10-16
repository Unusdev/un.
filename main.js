/* 1.2.1 2021-04-23 18:14:05 - fixed for modern Electron */
const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  ipcMain
} = require("electron");
const path = require("path");
const { registerFileViewer } = require("./modkit/versionconfig/window");
const {
  registerDesktop,
  openDesktop
} = require("./modkit/desktop/window");
const { registerExport } = require("./modkit/export/window");
const { registerAnimeEditor } = require("./modkit/animeeditor/window");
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

ipcMain.on("open-modkit-desktop", () => {
  console.log("[UBM] IPC received, calling openDesktop");
  try {
    openDesktop(BrowserWindow);
    console.log("[UBM] openDesktop returned OK");
  } catch (err) {
    console.error("[UBM] openDesktop threw:", err);
  }
});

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

  // mainWindow.webContents.openDevTools();

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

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
  const appRoot = path.join(__dirname, "app");

  registerFileViewer(ipcMain, {
    roots: {
      app: appRoot,
      assets: path.join(appRoot, "asset-v2")
    }
  });

  registerAnimeEditor(ipcMain);

  registerUnconfig(ipcMain, {
    sndDir: path.join(appRoot, "snd"),
    cssFile: path.join(appRoot, "css", "style.min.css"),
    langFile: path.join(appRoot, "lang", "en-US.json"),
    creditsFile: path.join(appRoot, "mod-credits", "credits.xml"),
    fontDir: path.join(appRoot, "font"),
    versionsFile: path.join(appRoot, "versions.xml"),
    imgDir: path.join(appRoot, "img"),
  });

  registerExport(ipcMain);

  registerDesktop(ipcMain, {
    BrowserWindow,
    tools: [
      {
        id: "versionconfig",
        label: "Version Config",
        icon: "versionconfigicon.png"
      },
      {
        id: "animeeditor",
        label: "unAnimate",
        icon: "animeeditoricon.png"
      },
      {
        id: "unconfig",
        label: "unConfig",
        icon: "unconfigicon.png"
      },
      {
        id: "ssmaker",
        label: "unSprite",
        icon: "spriteicon.png",
      },
      {
        id: "export",
        label: "Export",
        icon: "exporticon.png",
      }
    ]
  });

  createWindow();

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
