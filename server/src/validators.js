const { z } = require("zod");

const createReleaseSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  dueDate: z.iso.datetime({
    error: "dueDate must be a valid ISO datetime string",
  }),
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
