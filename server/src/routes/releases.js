const express = require("express");
const { pool } = require("../db");
const { RELEASE_STEPS } = require("../constants/steps");
const { getReleaseStatus } = require("../utils/status");
const {
  createReleaseSchema,
  updateReleaseSchema,
  updateStepsSchema,
} = require("../validators");

const router = express.Router();

function mapReleaseRow(row) {
  const completedSteps = row.completed_steps || [];
  const status = getReleaseStatus(completedSteps.length, RELEASE_STEPS.length);

  return {
    id: row.id,
    name: row.name,
    dueDate: row.due_date,
    additionalInfo: row.additional_info || "",
    completedSteps,
    status,
  };
}

router.get("/meta/steps", (_req, res) => {
  res.json({ steps: RELEASE_STEPS });
});

router.get("/", async (_req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM releases ORDER BY due_date ASC, id ASC",
    );
    res.json({ releases: result.rows.map(mapReleaseRow) });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = createReleaseSchema.parse(req.body);
    const insertResult = await pool.query(
      `INSERT INTO releases (name, due_date, additional_info)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [payload.name, payload.dueDate, payload.additionalInfo ?? null],
    );

    res.status(201).json({ release: mapReleaseRow(insertResult.rows[0]) });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const releaseId = Number(req.params.id);
    const payload = updateReleaseSchema.parse(req.body);

    const result = await pool.query(
      `UPDATE releases
       SET additional_info = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [payload.additionalInfo ?? null, releaseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Release not found" });
    }

    return res.json({ release: mapReleaseRow(result.rows[0]) });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/steps", async (req, res, next) => {
  try {
    const releaseId = Number(req.params.id);
    const payload = updateStepsSchema.parse(req.body);
    const deduped = [...new Set(payload.completedSteps)].sort((a, b) => a - b);
    const filtered = deduped.filter((index) => index < RELEASE_STEPS.length);

    const result = await pool.query(
      `UPDATE releases
       SET completed_steps = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [filtered, releaseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Release not found" });
    }

    return res.json({ release: mapReleaseRow(result.rows[0]) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const releaseId = Number(req.params.id);
    const result = await pool.query(
      "DELETE FROM releases WHERE id = $1 RETURNING id",
      [releaseId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Release not found" });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
