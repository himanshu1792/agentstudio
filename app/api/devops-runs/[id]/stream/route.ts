import { NextRequest } from "next/server";
import { runDevOpsPipeline, type DevOpsSSEEvent } from "@/lib/devops/pipeline";

/**
 * GET /api/devops-runs/[id]/stream — SSE endpoint for DevOps pipeline events.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const emit = (event: DevOpsSSEEvent) => {
        const data = JSON.stringify(event.data);
        controller.enqueue(
          encoder.encode(`event: ${event.event}\ndata: ${data}\n\n`)
        );

        if (event.event === "done" || event.event === "error_event") {
          try {
            controller.close();
          } catch {
            // Stream already closed
          }
        }
      };

      runDevOpsPipeline(id, emit).catch((error) => {
        const message = error instanceof Error ? error.message : "Pipeline failed";
        try {
          controller.enqueue(
            encoder.encode(
              `event: error_event\ndata: ${JSON.stringify({ message })}\n\n`
            )
          );
          controller.close();
        } catch {
          // Stream already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
