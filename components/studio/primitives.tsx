'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { DS, ACCENT_MAP, FONT_MONO, type AccentColor } from './ds';

// ── Badge ───────────────────────────────────────────────────────────────────

interface BadgeProps {
  color?: AccentColor;
  children: ReactNode;
  dot?: boolean;
  size?: 'xs' | 'sm';
}

export function Badge({ color = 'indigo', children, dot = false, size = 'sm' }: BadgeProps) {
  const a = ACCENT_MAP[color] ?? ACCENT_MAP.muted;
  const sz = size === 'xs' ? { padding: '1px 6px', fontSize: 10 } : { padding: '2px 8px', fontSize: 11 };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        borderRadius: 6,
        fontWeight: 500,
        letterSpacing: '0.01em',
        background: a.lt,
        color: a.solid,
        border: `1px solid ${a.solid}22`,
        whiteSpace: 'nowrap',
        ...sz,
      }}
    >
      {dot && (
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: a.solid,
            flexShrink: 0,
            boxShadow: `0 0 5px ${a.solid}`,
          }}
        />
      )}
      {children}
    </span>
  );
}

// ── Card ────────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
  hoverable?: boolean;
  className?: string;
}

export function Card({ children, style = {}, onClick, hoverable = false, className }: CardProps) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className={className}
      onClick={onClick}
      onMouseEnter={() => hoverable && setHov(true)}
      onMouseLeave={() => hoverable && setHov(false)}
      style={{
        background: DS.elevated,
        border: `1px solid ${hov ? DS.borderHi : DS.border}`,
        borderRadius: 10,
        transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.15s',
        boxShadow: hov ? '0 4px 24px rgba(0,0,0,0.4)' : 'none',
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Sparkline ───────────────────────────────────────────────────────────────

interface SparklineProps {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}

export function Sparkline({ data, color, width = 72, height = 28 }: SparklineProps) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(' ');
  const gid = `spark-${color.replace(/[()., /%]/g, '')}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height - ((data[0] - min) / range) * (height - 4) - 2} ${pts} ${width},${height} 0,${height}`}
        fill={`url(#${gid})`}
      />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ── Pill ────────────────────────────────────────────────────────────────────

export function Pill({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 8px',
        borderRadius: 5,
        fontSize: 11,
        background: 'rgba(255,255,255,0.04)',
        border: `1px solid ${DS.border}`,
        color: color ?? DS.textMuted,
        fontFamily: FONT_MONO,
      }}
    >
      {children}
    </span>
  );
}

// ── StatCard ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  accentColor?: string;
  trend?: number;
  sparkData?: number[];
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  accentColor,
  trend,
  sparkData,
}: StatCardProps) {
  const color = accentColor ?? DS.indigo;
  return (
    <Card style={{ padding: '16px 18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 11,
              color: DS.textMuted,
              fontWeight: 500,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {label}
            {icon && accentColor && !sparkData && (
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: accentColor + '18',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {icon}
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: DS.text,
              letterSpacing: '-0.025em',
              lineHeight: 1,
              fontFamily: FONT_MONO,
            }}
          >
            {value}
          </div>
          {trend !== undefined && (
            <div
              style={{
                fontSize: 11,
                color: trend >= 0 ? DS.green : DS.red,
                marginTop: 5,
                display: 'flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
              <span style={{ color: DS.textMuted }}>&nbsp;vs last wk</span>
            </div>
          )}
          {sub && trend === undefined && (
            <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 5 }}>{sub}</div>
          )}
        </div>
        {sparkData && <Sparkline data={sparkData} color={color} />}
      </div>
    </Card>
  );
}

// ── Button ──────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: (e: React.MouseEvent) => void;
  style?: CSSProperties;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  title?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  style = {},
  disabled = false,
  type = 'button',
  title,
}: ButtonProps) {
  const [hov, setHov] = useState(false);
  const active = hov && !disabled;
  const variants: Record<ButtonVariant, CSSProperties> = {
    primary: {
      background: active ? 'oklch(0.63 0.20 265)' : DS.indigo,
      color: '#fff',
      border: 'none',
    },
    secondary: {
      background: active ? DS.borderHi : 'transparent',
      color: DS.textSub,
      border: `1px solid ${DS.border}`,
    },
    ghost: {
      background: active ? 'rgba(255,255,255,0.05)' : 'transparent',
      color: DS.textSub,
      border: 'none',
    },
    danger: {
      background: active ? 'oklch(0.67 0.22 25)' : DS.red,
      color: '#fff',
      border: 'none',
    },
  };
  const sizes: Record<ButtonSize, CSSProperties> = {
    sm: { padding: '5px 12px', fontSize: 12, borderRadius: 7 },
    md: { padding: '7px 16px', fontSize: 13, borderRadius: 8 },
    lg: { padding: '10px 22px', fontSize: 14, borderRadius: 9 },
  };
  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.12s',
        whiteSpace: 'nowrap',
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ── Section Header ──────────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 20,
        gap: 12,
      }}
    >
      <div>
        <h2
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: DS.text,
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p style={{ fontSize: 13, color: DS.textSub, margin: '4px 0 0', lineHeight: 1.5 }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

// ── Divider ─────────────────────────────────────────────────────────────────

interface DividerProps {
  margin?: string;
}

export function Divider({ margin = '0' }: DividerProps) {
  return <div style={{ height: 1, background: DS.border, margin }} />;
}

// ── IconBox ─────────────────────────────────────────────────────────────────

interface IconBoxProps {
  children: ReactNode;
  color: string;
  size?: number;
  radius?: number;
}

export function IconBox({ children, color, size = 32, radius = 8 }: IconBoxProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: color + '18',
        border: `1px solid ${color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  );
}

// ── EmptyState ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  desc?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon, title, desc, action }: EmptyStateProps) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      {icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: DS.surface,
            border: `1px solid ${DS.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: DS.textMuted,
          }}
        >
          {icon}
        </div>
      )}
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, color: DS.textSub }}>{title}</div>
        {desc && <div style={{ fontSize: 12, color: DS.textMuted, marginTop: 4 }}>{desc}</div>}
      </div>
      {action}
    </div>
  );
}

// ── Table ───────────────────────────────────────────────────────────────────

interface TableProps {
  columns: ReactNode[];
  rows: ReactNode[][];
  onRowClick?: (rowIndex: number) => void;
}

export function Table({ columns, rows, onRowClick }: TableProps) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th
                key={i}
                style={{
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: DS.textMuted,
                  borderBottom: `1px solid ${DS.border}`,
                }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={ri}
              onClick={onRowClick ? () => onRowClick(ri) : undefined}
              style={{
                borderBottom: `1px solid ${DS.border}55`,
                cursor: onRowClick ? 'pointer' : undefined,
                transition: 'background 0.1s',
              }}
              onMouseEnter={
                onRowClick
                  ? (e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')
                  : undefined
              }
              onMouseLeave={
                onRowClick ? (e) => (e.currentTarget.style.background = 'transparent') : undefined
              }
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  style={{ padding: '12px 16px', color: DS.textSub, verticalAlign: 'middle' }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <div
          style={{
            padding: '48px 16px',
            textAlign: 'center',
            color: DS.textMuted,
            fontSize: 13,
          }}
        >
          No data
        </div>
      )}
    </div>
  );
}

// ── Mono chip ───────────────────────────────────────────────────────────────

export function Mono({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <code
      style={{
        fontFamily: FONT_MONO,
        fontSize: 11.5,
        background: DS.surface,
        border: `1px solid ${DS.border}`,
        borderRadius: 5,
        padding: '1px 6px',
        color: color ?? DS.cyan,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </code>
  );
}

// ── Avatar ──────────────────────────────────────────────────────────────────

interface AvatarProps {
  name?: string;
  color?: string;
  size?: number;
}

export function Avatar({ name, color = DS.indigo, size = 28 }: AvatarProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 3,
        background: color + '22',
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.38,
        fontWeight: 700,
        flexShrink: 0,
        border: `1px solid ${color}33`,
        letterSpacing: '-0.02em',
      }}
    >
      {name?.[0]?.toUpperCase() ?? '?'}
    </div>
  );
}

// ── Input / Textarea / Select ───────────────────────────────────────────────

export const inputStyle: CSSProperties = {
  width: '100%',
  background: DS.surface,
  border: `1px solid ${DS.border}`,
  borderRadius: 7,
  padding: '8px 12px',
  fontSize: 13,
  color: DS.text,
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.15s',
};

interface FieldProps {
  label?: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  required?: boolean;
}

export function Field({ label, hint, children, required }: FieldProps) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: DS.textSub,
            letterSpacing: '0.01em',
          }}
        >
          {label}
          {required && <span style={{ color: DS.red, marginLeft: 4 }}>*</span>}
        </span>
      )}
      {children}
      {hint && <span style={{ fontSize: 11, color: DS.textMuted, lineHeight: 1.5 }}>{hint}</span>}
    </label>
  );
}

// ── Page Header ─────────────────────────────────────────────────────────────

interface PageHeaderProps {
  icon?: ReactNode;
  iconColor?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}

export function PageHeader({ icon, iconColor, title, subtitle, action }: PageHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 28,
        gap: 16,
      }}
    >
      <div>
        {icon ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            {iconColor && (
              <IconBox color={iconColor} size={34} radius={9}>
                {icon}
              </IconBox>
            )}
            <h1
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: DS.text,
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              {title}
            </h1>
          </div>
        ) : (
          <h1
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: DS.text,
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </h1>
        )}
        {subtitle && (
          <p
            style={{
              fontSize: 13,
              color: DS.textSub,
              margin: 0,
              paddingLeft: icon ? 44 : 0,
              lineHeight: 1.5,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

// ── Tabs ────────────────────────────────────────────────────────────────────

interface TabsProps {
  tabs: { id: string; label: ReactNode }[];
  active: string;
  onChange: (id: string) => void;
  accent?: string;
}

export function Tabs({ tabs, active, onChange, accent = DS.indigo }: TabsProps) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 4,
        marginBottom: 24,
        borderBottom: `1px solid ${DS.border}`,
      }}
    >
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px 14px',
              fontSize: 13,
              fontWeight: isActive ? 500 : 400,
              color: isActive ? DS.text : DS.textSub,
              borderBottom: `2px solid ${isActive ? accent : 'transparent'}`,
              transition: 'color 0.12s, border-color 0.12s',
              marginBottom: -1,
              fontFamily: 'inherit',
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
