"use client";

import { useRef, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  DS,
  NavIcon,
  Card,
  Badge,
  CodeBlock,
  FONT_MONO,
  inputStyle,
} from "@/components/studio";

function stripCodeFence(text: string): string {
  return text.replace(/^```(?:markdown)?\s*\n?/, "").replace(/\n?```\s*$/, "");
}

// --- Message Types ---
export type ChatMessage =
  | { type: "agent"; agent: string; text: string }
  | { type: "user"; text: string }
  | { type: "question"; agent: string; text: string; questionType: "text" | "choices"; choices?: string[] }
  | { type: "prompt"; text: string }
  | { type: "status"; agent: string; text: string }
  | { type: "script"; code: string }
  | { type: "report"; markdown: string }
  | { type: "pr_link"; url: string }
  | { type: "error"; text: string };

interface AgentChatPanelProps {
  messages: ChatMessage[];
  pendingQuestion: Extract<ChatMessage, { type: "question" }> | null;
  pendingPrompt: string | null;
  onAnswer: (answer: string) => void;
  onAcceptPrompt: () => void;
  onRejectPrompt: (reason: string) => void;
  onRetry: () => void;
  isRunning: boolean;
}

function formatAgentName(agent: string): string {
  return agent
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function AgentChatPanel({
  messages,
  pendingQuestion,
  pendingPrompt,
  onAnswer,
  onAcceptPrompt,
  onRejectPrompt,
  isRunning,
}: AgentChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, pendingQuestion, pendingPrompt]);

  const empty = messages.length === 0 && !pendingQuestion && !pendingPrompt && !isRunning;

  return (
    <Card style={{ padding: 0, display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 16px",
          borderBottom: `1px solid ${DS.border}`,
          flexShrink: 0,
        }}
      >
        <NavIcon type="terminal" color={DS.textSub} size={14} />
        <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>Agent Activity</span>
        {isRunning && (
          <span style={{ marginLeft: "auto" }}>
            <Badge color="amber" dot>
              running
            </Badge>
          </span>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {empty && <EmptyPanel />}

        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {pendingQuestion && <QuestionInput question={pendingQuestion} onAnswer={onAnswer} />}

        {pendingPrompt && (
          <PromptApproval prompt={pendingPrompt} onAccept={onAcceptPrompt} onReject={onRejectPrompt} />
        )}
      </div>
    </Card>
  );
}

// --- Empty State ---
function EmptyPanel() {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 260,
        padding: 24,
      }}
    >
      <div style={{ textAlign: "center", maxWidth: 280 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: DS.indigo + "18",
            border: `1px solid ${DS.indigo}30`,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          <NavIcon type="sparkles" color={DS.indigo} size={18} />
        </div>
        <div style={{ fontSize: 13, fontWeight: 500, color: DS.textSub, marginBottom: 4 }}>
          Ready to generate
        </div>
        <div style={{ fontSize: 12, color: DS.textMuted, lineHeight: 1.6 }}>
          Fill in the scenario details and submit to start the multi-agent pipeline.
        </div>
      </div>
    </div>
  );
}

// --- Messages ---
function MessageBubble({ message }: { message: ChatMessage }) {
  switch (message.type) {
    case "agent":
      return (
        <div style={{ display: "flex", gap: 10 }}>
          <AgentDot agent={message.agent} />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: DS.textMuted,
                marginBottom: 4,
              }}
            >
              {formatAgentName(message.agent)}
            </div>
            <div style={{ fontSize: 13, color: DS.text, lineHeight: 1.55 }}>{message.text}</div>
          </div>
        </div>
      );

    case "user":
      return (
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div
            style={{
              maxWidth: "85%",
              background: DS.indigo + "22",
              border: `1px solid ${DS.indigo}40`,
              borderRadius: 10,
              padding: "10px 14px",
              color: DS.text,
              fontSize: 13,
              lineHeight: 1.55,
            }}
          >
            {message.text}
          </div>
        </div>
      );

    case "status":
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "4px 2px",
            fontSize: 11,
            color: DS.textMuted,
            fontFamily: FONT_MONO,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: DS.amber,
              animation: "pulse 1s infinite",
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          <span>{message.text}</span>
        </div>
      );

    case "script":
      return <CodeBlock title="Generated Script" code={message.code} />;

    case "pr_link":
      return (
        <div
          style={{
            background: DS.green + "10",
            border: `1px solid ${DS.green}30`,
            borderRadius: 9,
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: DS.green + "20",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <NavIcon type="check" color={DS.green} size={15} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: DS.text, marginBottom: 2 }}>
              PR Created Successfully
            </div>
            <div
              style={{
                fontSize: 11,
                color: DS.green,
                fontFamily: FONT_MONO,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {message.url}
            </div>
          </div>
          <a
            href={message.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "5px 10px",
              fontSize: 11,
              fontWeight: 500,
              background: "transparent",
              border: `1px solid ${DS.green}40`,
              color: DS.green,
              borderRadius: 6,
              textDecoration: "none",
            }}
          >
            View PR <NavIcon type="external" color={DS.green} size={11} />
          </a>
        </div>
      );

    case "error":
      return (
        <div
          style={{
            background: DS.red + "10",
            border: `1px solid ${DS.red}30`,
            borderRadius: 9,
            padding: "10px 14px",
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
          }}
        >
          <NavIcon type="x" color={DS.red} size={13} />
          <div style={{ fontSize: 12, color: DS.red, lineHeight: 1.55 }}>{message.text}</div>
        </div>
      );

    case "report":
      return (
        <div
          style={{
            background: DS.surface,
            border: `1px solid ${DS.border}`,
            borderRadius: 10,
            padding: "12px 14px",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: DS.textMuted,
              marginBottom: 6,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <NavIcon type="chart" color={DS.indigo} size={11} />
            Test Report
          </div>
          <div className="markdown-dark" style={{ fontSize: 12.5, color: DS.text, lineHeight: 1.6 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{stripCodeFence(message.markdown)}</ReactMarkdown>
          </div>
        </div>
      );

    case "prompt":
      return (
        <div
          style={{
            background: DS.surface,
            border: `1px solid ${DS.border}`,
            borderRadius: 10,
            padding: "12px 14px",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: DS.textMuted,
              marginBottom: 6,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <NavIcon type="check" color={DS.green} size={11} />
            Accepted Prompt
          </div>
          <div className="markdown-dark" style={{ fontSize: 12.5, color: DS.text, lineHeight: 1.6 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{stripCodeFence(message.text)}</ReactMarkdown>
          </div>
        </div>
      );

    default:
      return null;
  }
}

// --- Question (agent asks user) ---
function QuestionInput({
  question,
  onAnswer,
}: {
  question: Extract<ChatMessage, { type: "question" }>;
  onAnswer: (answer: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 10 }}>
        <AgentDot agent={question.agent} />
        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: DS.amber + "10",
            border: `1px solid ${DS.amber}30`,
            borderRadius: 10,
            padding: "10px 14px",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: DS.amber,
              marginBottom: 4,
            }}
          >
            {formatAgentName(question.agent)} asks
          </div>
          <div style={{ fontSize: 13, color: DS.text, lineHeight: 1.55 }}>{question.text}</div>
        </div>
      </div>
      {question.questionType === "choices" && question.choices ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginLeft: 34 }}>
          {question.choices.map((choice) => (
            <button
              key={choice}
              onClick={() => onAnswer(choice)}
              style={{
                padding: "6px 12px",
                borderRadius: 7,
                border: `1px solid ${DS.border}`,
                background: "transparent",
                color: DS.textSub,
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.12s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = DS.indigo + "18";
                e.currentTarget.style.borderColor = DS.indigo + "40";
                e.currentTarget.style.color = DS.indigo;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.borderColor = DS.border;
                e.currentTarget.style.color = DS.textSub;
              }}
            >
              {choice}
            </button>
          ))}
        </div>
      ) : (
        <TextAnswerInput onSubmit={onAnswer} />
      )}
    </div>
  );
}

function TextAnswerInput({ onSubmit }: { onSubmit: (text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = inputRef.current?.value.trim();
    if (value) {
      onSubmit(value);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginLeft: 34 }}>
      <input
        ref={inputRef}
        type="text"
        placeholder="Type your answer…"
        style={{ ...inputStyle, flex: 1 }}
        autoFocus
      />
      <button
        type="submit"
        style={{
          padding: "7px 14px",
          borderRadius: 7,
          border: "none",
          background: DS.indigo,
          color: "#fff",
          fontSize: 12,
          fontWeight: 500,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        Send
      </button>
    </form>
  );
}

// --- Prompt Approval ---
function PromptApproval({
  prompt,
  onAccept,
  onReject,
}: {
  prompt: string;
  onAccept: () => void;
  onReject: (reason: string) => void;
}) {
  const [showReject, setShowReject] = useState(false);
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  function handleReject() {
    const reason = reasonRef.current?.value.trim();
    if (!reason) {
      reasonRef.current?.focus();
      return;
    }
    onReject(reason);
    if (reasonRef.current) reasonRef.current.value = "";
  }

  return (
    <div
      style={{
        background: DS.indigo + "10",
        border: `1px solid ${DS.indigo}30`,
        borderRadius: 10,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: DS.indigo,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <NavIcon type="eye" color={DS.indigo} size={11} />
        Review Generated Prompt
      </div>
      <div
        style={{
          background: DS.surface,
          border: `1px solid ${DS.border}`,
          borderRadius: 8,
          padding: "12px 14px",
          fontSize: 12.5,
          color: DS.text,
          lineHeight: 1.6,
          maxHeight: 260,
          overflowY: "auto",
        }}
        className="markdown-dark"
      >
        <ReactMarkdown>{stripCodeFence(prompt)}</ReactMarkdown>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={onAccept}
          style={{
            padding: "7px 14px",
            borderRadius: 7,
            border: "none",
            background: DS.green,
            color: "#fff",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Accept
        </button>
        <button
          onClick={() => setShowReject((v) => !v)}
          style={{
            padding: "7px 14px",
            borderRadius: 7,
            border: `1px solid ${DS.red}40`,
            background: "transparent",
            color: DS.red,
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Reject
        </button>
      </div>
      {showReject && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <textarea
            ref={reasonRef}
            placeholder="Reason for rejection (required)…"
            rows={2}
            style={{ ...inputStyle, resize: "none", lineHeight: 1.5 }}
          />
          <button
            onClick={handleReject}
            style={{
              alignSelf: "flex-start",
              padding: "7px 14px",
              borderRadius: 7,
              border: "none",
              background: DS.red,
              color: "#fff",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Submit Rejection
          </button>
        </div>
      )}
    </div>
  );
}

function AgentDot({ agent }: { agent: string }) {
  const colors: Record<string, string> = {
    analyst: DS.indigo,
    prompt_builder: DS.cyan,
    script_generator: DS.amber,
    reviewer: DS.green,
    pr_creator: DS.indigo,
    planner: DS.indigo,
    generator: DS.amber,
    healer: DS.green,
  };
  const c = colors[agent] ?? DS.textMuted;
  return (
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        background: c + "22",
        border: `1px solid ${c}35`,
        color: c,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        fontSize: 11,
        fontWeight: 700,
        fontFamily: FONT_MONO,
      }}
    >
      {agent.split("_").map((w) => w[0]?.toUpperCase()).join("").slice(0, 2)}
    </div>
  );
}
