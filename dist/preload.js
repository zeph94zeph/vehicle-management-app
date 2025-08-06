"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    dbQuery: function (query, params) { return electron_1.ipcRenderer.invoke('db:query', query, params); },
    dbRun: function (query, params) { return electron_1.ipcRenderer.invoke('db:run', query, params); },
    dbGet: function (query, params) { return electron_1.ipcRenderer.invoke('db:get', query, params); },
    dbAll: function (query, params) { return electron_1.ipcRenderer.invoke('db:all', query, params); },
});
