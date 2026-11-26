const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { AppError } = require('../lib/errors');

function now() {
  return new Date().toISOString();
}

function statusForReport(report) {
  return { pass: 'reviewed', review_recommended: 'reviewed', revision_required: 'revision_required', blocked: 'blocked' }[report.action] || 'reviewed';
}

class ReviewRepository {
  constructor(databasePath = process.env.DATABASE_PATH || './data/reviews.sqlite') {
    this.databasePath = databasePath;
    if (databasePath !== ':memory:') {
      fs.mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
    }
    this.db = new DatabaseSync(databasePath);
    this.db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
    this.migrate();
  }

  migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        scenario TEXT NOT NULL,
        platform TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS versions (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        text TEXT NOT NULL,
        report_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(task_id, version_number)
      );
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        version_id TEXT REFERENCES versions(id) ON DELETE SET NULL,
        type TEXT NOT NULL,
        actor TEXT NOT NULL,
        reason TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_versions_task ON versions(task_id, version_number);
      CREATE INDEX IF NOT EXISTS idx_events_task ON events(task_id, created_at);
    `);
    const eventColumns = this.db.prepare('PRAGMA table_info(events)').all();
    if (!eventColumns.some((column) => column.name === 'details_json')) {
      this.db.exec('ALTER TABLE events ADD COLUMN details_json TEXT');
    }
  }

  transaction(callback) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = callback();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  createTask({ scenario, platform, text, report }) {
    const id = `task_${randomUUID()}`;
    const timestamp = now();
    this.transaction(() => {
      this.db.prepare('INSERT INTO tasks (id, scenario, platform, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(id, scenario, platform, statusForReport(report), timestamp, timestamp);
      this.insertVersion(id, text, report, timestamp);
    });
    this.recordEvent(id, 'review_completed', 'editor', '', this.getTask(id).versions[0].id);
    return this.getTask(id);
  }

  insertVersion(taskId, text, report, timestamp = now()) {
    const row = this.db.prepare('SELECT COALESCE(MAX(version_number), 0) + 1 AS next FROM versions WHERE task_id = ?').get(taskId);
    const id = `version_${randomUUID()}`;
    this.db.prepare('INSERT INTO versions (id, task_id, version_number, text, report_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, taskId, row.next, text, JSON.stringify(report), timestamp);
    return id;
  }

  addVersion(taskId, { text, report }) {
    if (!this.getTask(taskId)) throw new AppError('TASK_NOT_FOUND', '审查任务不存在', 404);
    let versionId;
    this.transaction(() => {
      versionId = this.insertVersion(taskId, text, report);
      this.db.prepare('UPDATE tasks SET status = ?, updated_at = ? WHERE id = ?')
        .run(statusForReport(report), now(), taskId);
    });
    this.recordEvent(taskId, 'recheck_completed', 'editor', '', versionId);
    return this.getTask(taskId);
  }

  recordEvent(taskId, type, actor, reason = '', versionId = null, status = null, details = null) {
    if (!this.getTask(taskId)) throw new AppError('TASK_NOT_FOUND', '审查任务不存在', 404);
    const timestamp = now();
    this.transaction(() => {
      this.db.prepare('INSERT INTO events (id, task_id, version_id, type, actor, reason, created_at, details_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(`event_${randomUUID()}`, taskId, versionId, type, actor, reason || null, timestamp, details ? JSON.stringify(details) : null);
      this.db.prepare('UPDATE tasks SET status = COALESCE(?, status), updated_at = ? WHERE id = ?')
        .run(status, timestamp, taskId);
    });
    return this.getTask(taskId);
  }

  getTask(id) {
    const row = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!row) return null;
    const versions = this.db.prepare('SELECT * FROM versions WHERE task_id = ? ORDER BY version_number ASC').all(id).map((version) => ({
      id: version.id,
      versionNumber: version.version_number,
      text: version.text,
      report: JSON.parse(version.report_json),
      createdAt: version.created_at
    }));
    const events = this.db.prepare('SELECT rowid AS insertion_order, * FROM events WHERE task_id = ? ORDER BY created_at ASC, insertion_order ASC').all(id).map((event) => ({
      id: event.id,
      versionId: event.version_id,
      type: event.type,
      actor: event.actor,
      reason: event.reason || '',
      details: event.details_json ? JSON.parse(event.details_json) : null,
      createdAt: event.created_at
    }));
    return {
      id: row.id,
      scenario: row.scenario,
      platform: row.platform,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      versions,
      events
    };
  }

  listTasks(limit = 50) {
    return this.db.prepare('SELECT id FROM tasks ORDER BY updated_at DESC LIMIT ?').all(limit)
      .map((row) => this.getTask(row.id));
  }

  getVersion(taskId, versionId) {
    return this.getTask(taskId)?.versions.find((version) => version.id === versionId) || null;
  }

  close() {
    this.db.close();
  }
}

module.exports = { ReviewRepository };
