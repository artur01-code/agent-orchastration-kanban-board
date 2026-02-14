const db = require('./db');
const exporters = require('./exporters');

const POLL_INTERVAL = 5000; // 5s

function processJob(job) {
  const payload = JSON.parse(job.payload || '{}');
  let logs = '';

  switch (job.type) {
    case 'po_refinement': {
      // Stub: In production, this would call the PO agent
      logs = `[PO] Refinement requested for ${payload.requirementId}. Stub: marking as refined.\n`;
      if (payload.requirementId) {
        db.prepare(`UPDATE requirements SET acceptance_criteria = CASE WHEN acceptance_criteria = '' THEN 'Needs PO refinement — auto-stub' ELSE acceptance_criteria END WHERE id = ?`)
          .run(payload.requirementId);
      }
      break;
    }
    case 'design': {
      logs = `[Design] Design job for ${payload.requirementId}. Stub: placeholder created.\n`;
      break;
    }
    case 'export': {
      exporters.exportAll(job.project_id);
      logs = `[Export] All files exported for project ${job.project_id}\n`;
      break;
    }
    case 'report': {
      exporters.exportReports(job.project_id);
      logs = `[Report] Report generated for project ${job.project_id}\n`;
      break;
    }
    default:
      logs = `[Worker] Unknown job type: ${job.type}\n`;
  }

  return logs;
}

function tick() {
  const job = db.prepare(`SELECT * FROM jobs WHERE status = 'pending' ORDER BY created_at LIMIT 1`).get();
  if (!job) return;

  db.prepare(`UPDATE jobs SET status = 'running', updated_at = datetime('now') WHERE id = ?`).run(job.id);

  try {
    const logs = processJob(job);
    db.prepare(`UPDATE jobs SET status = 'done', logs = ?, updated_at = datetime('now') WHERE id = ?`).run(logs, job.id);
    console.log(`[Worker] Job #${job.id} (${job.type}) done`);
  } catch (err) {
    db.prepare(`UPDATE jobs SET status = 'failed', logs = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(`Error: ${err.message}`, job.id);
    console.error(`[Worker] Job #${job.id} failed:`, err.message);
  }
}

function startWorker() {
  console.log('[Worker] Started, polling every', POLL_INTERVAL, 'ms');
  setInterval(tick, POLL_INTERVAL);
}

module.exports = { startWorker };
