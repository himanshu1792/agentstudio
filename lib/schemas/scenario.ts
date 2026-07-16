import { z } from "zod";

export const scenarioSchema = z
  .object({
    inputText: z
      .string()
      .max(5000, { error: "Scenario must be under 5000 characters" }),
    applicationId: z
      .string()
      .min(1, { error: "Please select an application" }),
    repositoryId: z
      .string()
      .min(1, { error: "Please select a repository" }),
    adoTicket: z
      .string()
      .max(500, { error: "ADO ticket reference must be under 500 characters" })
      .optional()
      .or(z.literal("")),
    testData: z
      .string()
      .max(5000, { error: "Test data must be under 5000 characters" })
      .optional()
      .or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const inputText = data.inputText.trim();
    const adoTicket = (data.adoTicket || "").trim();

    if (!adoTicket && inputText.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["inputText"],
        message: "Scenario must be at least 10 characters unless an ADO ticket is provided",
      });
    }
  });

export type ScenarioInput = z.infer<typeof scenarioSchema>;
