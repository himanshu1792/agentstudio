import { generateText } from "ai";
import { getChatModel } from "@/lib/ai";
import type { PipelineContext } from "./pipeline";

/**
 * Agent 5: Report Generator
 * Uses AI to produce a markdown test report from the refined prompt and
 * the final (reviewed) test script. The report summarizes the generated
 * test cases, their coverage, and the data used.
 */
export async function runReportGenerator(
  ctx: PipelineContext,
  refinedPrompt: string,
  script: string
): Promise<string> {
  ctx.emit({
    event: "agent_message",
    data: { agent: "report_generator", text: "Generating test report from generated test cases..." },
  });

  const acceptanceCriteriaBlock = ctx.acceptanceCriteria
    ? `\nADO Work Item: "${ctx.acceptanceCriteria.title}"\n${ctx.acceptanceCriteria.criteria}`
    : "";

  const testDataBlock = ctx.testData
    ? `\nTest Data provided by the user:\n${ctx.testData}`
    : "";

  const { text } = await generateText({
    model: await getChatModel(),
    system: `You are a QA report writer. Generate a clear, professional test report in Markdown from the test prompt and the generated Playwright test script.

The report must include these sections:
1. **Summary** — one paragraph describing what is tested and for which application
2. **Test Cases** — a table with columns: ID, Test Case, Steps Covered, Expected Result
3. **Coverage** — bullet list mapping scenario requirements (and ADO acceptance criteria, if present) to test cases; call out any gaps
4. **Test Data** — the data values used by the tests (mask anything that looks like a password or secret with •••)
5. **Assertions** — bullet list of the key assertions performed by the script

Derive the test cases from the script's test() blocks and the numbered steps in the prompt.
Output ONLY the Markdown report — no code fences around the whole document, no explanations.`,
    prompt: `Application: ${ctx.applicationName}
URL: ${ctx.applicationUrl}
${acceptanceCriteriaBlock}${testDataBlock}

TEST PROMPT:
${refinedPrompt}

GENERATED SCRIPT:
${script}`,
  });

  ctx.emit({
    event: "agent_message",
    data: { agent: "report_generator", text: "Test report generated. Handing off to PR Creator." },
  });

  // Strip markdown code fences the AI sometimes wraps the output in
  return text.replace(/^```(?:markdown)?\s*\n?/, "").replace(/\n?```\s*$/, "");
}
