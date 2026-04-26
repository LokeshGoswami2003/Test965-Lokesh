require("dotenv").config();
const { initDb, pool } = require("../db");

const sampleReleases = [
  {
    name: "Version 1.4.0",
    dueDate: "2026-05-03T00:00:00.000Z",
    additionalInfo:
      "Major dashboard upgrade. Keep rollback plan ready for analytics module.",
    completedSteps: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    name: "Version 1.4.1",
    dueDate: "2026-05-07T00:00:00.000Z",
    additionalInfo:
      "Bug-fix patch for notification retries and report exports.",
    completedSteps: [0, 1, 2, 4],
  },
  {
    name: "Version 1.5.0 Beta",
    dueDate: "2026-05-12T00:00:00.000Z",
    additionalInfo:
      "Beta release for selected customers. Monitor error rates every hour.",
    completedSteps: [0, 1, 2],
  },
  {
    name: "Version 1.5.0",
    dueDate: "2026-05-20T00:00:00.000Z",
    additionalInfo:
      "Full rollout with feature flags. Keep support team on standby.",
    completedSteps: [],
  },
  {
    name: "Version 2.0.0 RC1",
    dueDate: "2026-06-02T00:00:00.000Z",
    additionalInfo:
      "Release candidate for new architecture migration. Validate DB migration path.",
    completedSteps: [0, 1],
  },
  {
    name: "Version 2.0.0",
    dueDate: "2026-06-15T00:00:00.000Z",
    additionalInfo:
      "Major release. Add communication plan and watch SLO dashboards closely.",
    completedSteps: [],
  },
];

async function run() {
  await initDb();

  const existingCountResult = await pool.query("SELECT COUNT(*)::int AS count FROM releases");
  const existingCount = existingCountResult.rows[0].count;

  if (existingCount > 0) {
    console.log("Skipping seed: releases table already has data.");
    await pool.end();
    return;
  }

  for (const release of sampleReleases) {
    await pool.query(
      `INSERT INTO releases (name, due_date, additional_info, completed_steps)
       VALUES ($1, $2, $3, $4)`,
      [release.name, release.dueDate, release.additionalInfo, release.completedSteps],
    );
  }

  console.log(`Inserted ${sampleReleases.length} sample releases.`);
  await pool.end();
}

run().catch(async (error) => {
  console.error("Seed failed:", error);
  await pool.end();
  process.exit(1);
});
