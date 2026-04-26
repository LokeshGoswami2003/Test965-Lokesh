const { z } = require("zod");

const dueDateSchema = z
  .union([
    z.iso.datetime({
      error: "dueDate must be a valid ISO datetime string",
    }),
    z.iso.date({
      error: "dueDate must be a valid ISO date string (YYYY-MM-DD)",
    }),
  ])
  .transform((value) => {
    if (value.length === 10) {
      return `${value}T00:00:00.000Z`;
    }

    return value;
  });

const createReleaseSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  dueDate: dueDateSchema,
  additionalInfo: z
    .string()
    .max(2000, "additionalInfo is too long")
    .optional()
    .nullable(),
});

const updateReleaseSchema = z.object({
  additionalInfo: z
    .string()
    .max(2000, "additionalInfo is too long")
    .optional()
    .nullable(),
});

const updateStepsSchema = z.object({
  completedSteps: z.array(z.int().min(0)).default([]),
});

module.exports = {
  createReleaseSchema,
  updateReleaseSchema,
  updateStepsSchema,
};
