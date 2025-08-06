"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseManager = void 0;
var Database = require('better-sqlite3');
var path = require("path");
var electron_1 = require("electron");
var DatabaseManager = /** @class */ (function () {
    function DatabaseManager() {
        this.db = null;
        var userDataPath = electron_1.app.getPath('userData');
        var dbPath = path.join(userDataPath, 'vehicle-management.db');
        this.db = new Database(dbPath);
    }
    DatabaseManager.prototype.initialize = function () {
        if (!this.db)
            return;
        this.db.pragma('journal_mode = WAL');
        this.db.pragma('foreign_keys = ON');
        this.createTables();
    };
    DatabaseManager.prototype.createTables = function () {
        var _this = this;
        if (!this.db)
            return;
        // 車両テーブル
        var createVehiclesTable = "\n      CREATE TABLE IF NOT EXISTS vehicles (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        vehicleName TEXT NOT NULL,\n        vehicleType TEXT NOT NULL,\n        model TEXT NOT NULL,\n        registrationNumber TEXT UNIQUE NOT NULL,\n        displacement INTEGER NOT NULL,\n        fuelType TEXT NOT NULL,\n        vehicleWeight INTEGER NOT NULL,\n        totalWeight INTEGER NOT NULL,\n        inspectionExpiryDate TEXT NOT NULL,\n        vehicleStatus TEXT NOT NULL CHECK (vehicleStatus IN ('active', 'maintenance', 'expired', 'scrapped')),\n        owner TEXT NOT NULL,\n        length REAL NOT NULL,\n        width REAL NOT NULL,\n        height REAL NOT NULL,\n        tireSize TEXT NOT NULL,\n        engineType TEXT NOT NULL,\n        notes TEXT,\n        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,\n        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP\n      );\n    ";
        // メンテナンス履歴テーブル
        var createMaintenanceRecordsTable = "\n      CREATE TABLE IF NOT EXISTS maintenance_records (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        vehicleId INTEGER NOT NULL,\n        maintenanceItem TEXT NOT NULL,\n        implementationDate TEXT NOT NULL,\n        workType TEXT NOT NULL,\n        workContent TEXT NOT NULL,\n        laborCost REAL NOT NULL DEFAULT 0,\n        partsCost REAL NOT NULL DEFAULT 0,\n        usedParts TEXT,\n        workTime REAL NOT NULL DEFAULT 0,\n        worker TEXT NOT NULL,\n        mileage INTEGER NOT NULL DEFAULT 0,\n        majorIssues TEXT,\n        completionStatus TEXT NOT NULL CHECK (completionStatus IN ('completed', 'in_progress', 'scheduled')),\n        nextMaintenanceDate TEXT,\n        inspectionType TEXT NOT NULL,\n        warrantyPeriod TEXT,\n        notes TEXT,\n        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,\n        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,\n        FOREIGN KEY (vehicleId) REFERENCES vehicles (id) ON DELETE CASCADE\n      );\n    ";
        // メンテナンス計画テーブル
        var createMaintenancePlansTable = "\n      CREATE TABLE IF NOT EXISTS maintenance_plans (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        vehicleId INTEGER NOT NULL,\n        recommendedItem TEXT NOT NULL,\n        recommendedDate TEXT NOT NULL,\n        recommendedReason TEXT NOT NULL,\n        urgency TEXT NOT NULL CHECK (urgency IN ('high', 'medium', 'low')),\n        maintenanceCycle INTEGER NOT NULL CHECK (maintenanceCycle IN (3, 6, 12, 24)),\n        estimatedLaborCost REAL NOT NULL DEFAULT 0,\n        estimatedPartsCost REAL NOT NULL DEFAULT 0,\n        estimatedWorkTime REAL NOT NULL DEFAULT 0,\n        workContent TEXT NOT NULL,\n        recommendedSeason TEXT,\n        implementationStatus TEXT NOT NULL CHECK (implementationStatus IN ('pending', 'scheduled', 'completed')),\n        notes TEXT,\n        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,\n        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,\n        FOREIGN KEY (vehicleId) REFERENCES vehicles (id) ON DELETE CASCADE\n      );\n    ";
        // トリガー: 更新時にupdatedAtを自動更新
        var createUpdateTriggers = [
            "CREATE TRIGGER IF NOT EXISTS update_vehicles_timestamp \n       AFTER UPDATE ON vehicles \n       BEGIN \n         UPDATE vehicles SET updatedAt = CURRENT_TIMESTAMP WHERE id = NEW.id; \n       END;",
            "CREATE TRIGGER IF NOT EXISTS update_maintenance_records_timestamp \n       AFTER UPDATE ON maintenance_records \n       BEGIN \n         UPDATE maintenance_records SET updatedAt = CURRENT_TIMESTAMP WHERE id = NEW.id; \n       END;",
            "CREATE TRIGGER IF NOT EXISTS update_maintenance_plans_timestamp \n       AFTER UPDATE ON maintenance_plans \n       BEGIN \n         UPDATE maintenance_plans SET updatedAt = CURRENT_TIMESTAMP WHERE id = NEW.id; \n       END;",
        ];
        // インデックス作成
        var createIndexes = [
            "CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles (vehicleStatus);",
            "CREATE INDEX IF NOT EXISTS idx_vehicles_inspection_date ON vehicles (inspectionExpiryDate);",
            "CREATE INDEX IF NOT EXISTS idx_maintenance_records_vehicle_id ON maintenance_records (vehicleId);",
            "CREATE INDEX IF NOT EXISTS idx_maintenance_records_date ON maintenance_records (implementationDate);",
            "CREATE INDEX IF NOT EXISTS idx_maintenance_plans_vehicle_id ON maintenance_plans (vehicleId);",
            "CREATE INDEX IF NOT EXISTS idx_maintenance_plans_date ON maintenance_plans (recommendedDate);",
            "CREATE INDEX IF NOT EXISTS idx_maintenance_plans_urgency ON maintenance_plans (urgency);",
        ];
        try {
            this.db.exec(createVehiclesTable);
            this.db.exec(createMaintenanceRecordsTable);
            this.db.exec(createMaintenancePlansTable);
            createUpdateTriggers.forEach(function (trigger) { return _this.db.exec(trigger); });
            createIndexes.forEach(function (index) { return _this.db.exec(index); });
            console.log('Database tables created successfully');
        }
        catch (error) {
            console.error('Error creating database tables:', error);
        }
    };
    DatabaseManager.prototype.query = function (sql, params) {
        if (params === void 0) { params = []; }
        if (!this.db)
            throw new Error('Database not initialized');
        return this.db.prepare(sql).all(params);
    };
    DatabaseManager.prototype.run = function (sql, params) {
        if (params === void 0) { params = []; }
        if (!this.db)
            throw new Error('Database not initialized');
        return this.db.prepare(sql).run(params);
    };
    DatabaseManager.prototype.get = function (sql, params) {
        if (params === void 0) { params = []; }
        if (!this.db)
            throw new Error('Database not initialized');
        return this.db.prepare(sql).get(params);
    };
    DatabaseManager.prototype.all = function (sql, params) {
        if (params === void 0) { params = []; }
        if (!this.db)
            throw new Error('Database not initialized');
        return this.db.prepare(sql).all(params);
    };
    DatabaseManager.prototype.close = function () {
        if (this.db) {
            this.db.close();
            this.db = null;
        }
    };
    return DatabaseManager;
}());
exports.DatabaseManager = DatabaseManager;
