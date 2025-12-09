"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(channel, (event, ...args2) => listener(event, ...args2));
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  }
});
electron.contextBridge.exposeInMainWorld("ghostwriter", {
  // Project operations
  project: {
    create: (title, author) => electron.ipcRenderer.invoke("project:create", { title, author }),
    open: (filePath) => electron.ipcRenderer.invoke("project:open", { filePath }),
    save: (filePath, data) => electron.ipcRenderer.invoke("project:save", { filePath, data }),
    validate: (data) => electron.ipcRenderer.invoke("project:validate", { data })
  },
  // Asset operations
  assets: {
    copyImage: (sourcePath, projectPath) => electron.ipcRenderer.invoke("assets:copy-image", { sourcePath, projectPath })
  },
  // File operations
  file: {
    create: (path, content) => electron.ipcRenderer.invoke("file:create", { path, content }),
    write: (path, content) => electron.ipcRenderer.invoke("file:write", { path, content }),
    read: (path) => electron.ipcRenderer.invoke("file:read", { path }),
    chooseDirectory: () => electron.ipcRenderer.invoke("file:choose-directory"),
    createDirectory: (path) => electron.ipcRenderer.invoke("file:create-directory", { path }),
    delete: (path) => electron.ipcRenderer.invoke("file:delete", { path })
  }
});
