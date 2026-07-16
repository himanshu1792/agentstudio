'use client';

import { DS } from './ds';
import type { CSSProperties } from 'react';

export type IconType =
  | 'grid' | 'shield' | 'globe' | 'layers' | 'cpu' | 'git-branch'
  | 'play' | 'store' | 'credit-card' | 'dollar' | 'sparkles' | 'arrow'
  | 'plus' | 'bell' | 'user' | 'search' | 'settings' | 'check' | 'x'
  | 'eye' | 'terminal' | 'zap' | 'chart' | 'code' | 'clock' | 'more'
  | 'download' | 'upload' | 'external' | 'copy' | 'edit' | 'trash'
  | 'filter' | 'refresh' | 'folder' | 'tag' | 'link' | 'menu'
  | 'chevron-right' | 'chevron-down' | 'message';

interface NavIconProps {
  type: IconType;
  color?: string;
  size?: number;
  style?: CSSProperties;
  className?: string;
}

export function NavIcon({ type, color = DS.textMuted, size = 14, style, className }: NavIconProps) {
  const s = {
    stroke: color,
    strokeWidth: 1.7,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const svgProps = {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    style: { display: 'block', flexShrink: 0, ...style },
    className,
  };

  switch (type) {
    case 'grid':
      return (
        <svg {...svgProps}>
          <rect x="1" y="1" width="6" height="6" rx="1.5" {...s}/>
          <rect x="9" y="1" width="6" height="6" rx="1.5" {...s}/>
          <rect x="1" y="9" width="6" height="6" rx="1.5" {...s}/>
          <rect x="9" y="9" width="6" height="6" rx="1.5" {...s}/>
        </svg>
      );
    case 'shield':
      return (
        <svg {...svgProps}>
          <path d="M3 3L8 1L13 3V8C13 11.5 10.5 14 8 15C5.5 14 3 11.5 3 8V3Z" {...s}/>
          <path d="M6 8L7.5 9.5L10.5 6.5" {...s}/>
        </svg>
      );
    case 'globe':
      return (
        <svg {...svgProps}>
          <circle cx="8" cy="8" r="6" {...s}/>
          <path d="M8 2C8 2 10 5 10 8C10 11 8 14 8 14" {...s}/>
          <path d="M8 2C8 2 6 5 6 8C6 11 8 14 8 14" {...s}/>
          <path d="M2 8H14" {...s}/>
        </svg>
      );
    case 'layers':
      return (
        <svg {...svgProps}>
          <path d="M8 1L14 4L8 7L2 4L8 1Z" {...s}/>
          <path d="M2 8L8 11L14 8" {...s}/>
          <path d="M2 12L8 15L14 12" {...s}/>
        </svg>
      );
    case 'cpu':
      return (
        <svg {...svgProps}>
          <rect x="4" y="4" width="8" height="8" rx="1" {...s}/>
          <path d="M6 1V4M10 1V4M6 12V15M10 12V15M1 6H4M1 10H4M12 6H15M12 10H15" {...s}/>
          <rect x="6" y="6" width="4" height="4" rx="0.5" {...{ ...s, strokeWidth: 1.2 }}/>
        </svg>
      );
    case 'git-branch':
      return (
        <svg {...svgProps}>
          <circle cx="4" cy="3" r="1.5" {...s}/>
          <circle cx="4" cy="13" r="1.5" {...s}/>
          <circle cx="12" cy="5" r="1.5" {...s}/>
          <path d="M4 4.5V11.5" {...s}/>
          <path d="M4 4.5C4 7.5 10.5 6.5 10.5 5" {...s}/>
        </svg>
      );
    case 'play':
      return (
        <svg {...svgProps}>
          <circle cx="8" cy="8" r="6" {...s}/>
          <path d="M6.5 5.5L11 8L6.5 10.5V5.5Z" {...s}/>
        </svg>
      );
    case 'store':
      return (
        <svg {...svgProps}>
          <path d="M2 6H14L13 14H3L2 6Z" {...s}/>
          <path d="M1 3H15L14 6H2L1 3Z" {...s}/>
          <path d="M6 14V10H10V14" {...s}/>
        </svg>
      );
    case 'credit-card':
      return (
        <svg {...svgProps}>
          <rect x="1" y="3" width="14" height="10" rx="2" {...s}/>
          <path d="M1 7H15" {...s}/>
          <rect x="3" y="10" width="3" height="1.5" rx="0.5" fill={color} stroke="none"/>
        </svg>
      );
    case 'dollar':
      return (
        <svg {...svgProps}>
          <path d="M8 1V15M5 4.5C5 3.1 6.3 2 8 2C9.7 2 11 3.1 11 4.5C11 6.7 5 6.5 5 9C5 10.6 6.3 12 8 12C9.7 12 11 10.9 11 9.5" {...s}/>
        </svg>
      );
    case 'sparkles':
      return (
        <svg {...svgProps}>
          <path d="M8 1L9 5.5L13.5 6.5L9 7.5L8 12L7 7.5L2.5 6.5L7 5.5L8 1Z" {...s}/>
          <path d="M13 10L13.5 12L15 12.5L13.5 13L13 15L12.5 13L11 12.5L12.5 12L13 10Z" {...s}/>
        </svg>
      );
    case 'arrow':
      return (
        <svg {...svgProps}>
          <path d="M3 8H13M9 4L13 8L9 12" {...s}/>
        </svg>
      );
    case 'plus':
      return (
        <svg {...svgProps}>
          <path d="M8 2V14M2 8H14" {...s}/>
        </svg>
      );
    case 'bell':
      return (
        <svg {...svgProps}>
          <path d="M8 2C5.8 2 4 3.8 4 6V10L2.5 12H13.5L12 10V6C12 3.8 10.2 2 8 2Z" {...s}/>
          <path d="M6.5 12C6.5 12.8 7.2 13.5 8 13.5C8.8 13.5 9.5 12.8 9.5 12" {...s}/>
        </svg>
      );
    case 'user':
      return (
        <svg {...svgProps}>
          <circle cx="8" cy="5" r="3" {...s}/>
          <path d="M2 14C2 11.2 4.7 9 8 9C11.3 9 14 11.2 14 14" {...s}/>
        </svg>
      );
    case 'search':
      return (
        <svg {...svgProps}>
          <circle cx="7" cy="7" r="4.5" {...s}/>
          <path d="M10.5 10.5L14 14" {...s}/>
        </svg>
      );
    case 'settings':
      return (
        <svg {...svgProps}>
          <circle cx="8" cy="8" r="2.5" {...s}/>
          <path d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.5 3.5L4.5 4.5M11.5 11.5L12.5 12.5M3.5 12.5L4.5 11.5M11.5 4.5L12.5 3.5" {...s}/>
        </svg>
      );
    case 'check':
      return (
        <svg {...svgProps}>
          <path d="M2.5 8L6.5 12L13.5 4" {...s}/>
        </svg>
      );
    case 'x':
      return (
        <svg {...svgProps}>
          <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" {...s}/>
        </svg>
      );
    case 'eye':
      return (
        <svg {...svgProps}>
          <path d="M1.5 8C1.5 8 4 3.5 8 3.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" {...s}/>
          <circle cx="8" cy="8" r="2" {...s}/>
        </svg>
      );
    case 'terminal':
      return (
        <svg {...svgProps}>
          <rect x="1.5" y="2.5" width="13" height="11" rx="2" {...s}/>
          <path d="M4 6L6.5 8L4 10M7.5 10H11.5" {...s}/>
        </svg>
      );
    case 'zap':
      return (
        <svg {...svgProps}>
          <path d="M9.5 1.5L4 8.5H8L6.5 14.5L13 7.5H9L9.5 1.5Z" {...s}/>
        </svg>
      );
    case 'chart':
      return (
        <svg {...svgProps}>
          <path d="M2 13V5M6 13V8M10 13V3M14 13V6" {...{ ...s, strokeWidth: 2.5 }}/>
        </svg>
      );
    case 'code':
      return (
        <svg {...svgProps}>
          <path d="M5 4.5L1.5 8L5 11.5M11 4.5L14.5 8L11 11.5M9 2.5L7 13.5" {...s}/>
        </svg>
      );
    case 'clock':
      return (
        <svg {...svgProps}>
          <circle cx="8" cy="8" r="6" {...s}/>
          <path d="M8 5V8.5L10.5 10" {...s}/>
        </svg>
      );
    case 'more':
      return (
        <svg {...svgProps}>
          <circle cx="3" cy="8" r="1" fill={color} stroke="none"/>
          <circle cx="8" cy="8" r="1" fill={color} stroke="none"/>
          <circle cx="13" cy="8" r="1" fill={color} stroke="none"/>
        </svg>
      );
    case 'download':
      return (
        <svg {...svgProps}>
          <path d="M8 2V11M4 8L8 12L12 8M2 14H14" {...s}/>
        </svg>
      );
    case 'upload':
      return (
        <svg {...svgProps}>
          <path d="M8 12V3M4 7L8 3L12 7M2 14H14" {...s}/>
        </svg>
      );
    case 'external':
      return (
        <svg {...svgProps}>
          <path d="M10 2H14V6M14 2L8 8M12 9V13H3V4H7" {...s}/>
        </svg>
      );
    case 'copy':
      return (
        <svg {...svgProps}>
          <rect x="5" y="5" width="9" height="9" rx="1.5" {...s}/>
          <path d="M3 11V3C3 2.4 3.4 2 4 2H11" {...s}/>
        </svg>
      );
    case 'edit':
      return (
        <svg {...svgProps}>
          <path d="M11 2L14 5L6 13L2 14L3 10L11 2Z" {...s}/>
        </svg>
      );
    case 'trash':
      return (
        <svg {...svgProps}>
          <path d="M2.5 4H13.5M6 4V2.5C6 2.2 6.2 2 6.5 2H9.5C9.8 2 10 2.2 10 2.5V4M4 4L4.5 13.5C4.5 13.8 4.7 14 5 14H11C11.3 14 11.5 13.8 11.5 13.5L12 4" {...s}/>
        </svg>
      );
    case 'filter':
      return (
        <svg {...svgProps}>
          <path d="M1.5 3H14.5L9.5 9V13.5L6.5 12V9L1.5 3Z" {...s}/>
        </svg>
      );
    case 'refresh':
      return (
        <svg {...svgProps}>
          <path d="M14 8C14 11.3 11.3 14 8 14C5.5 14 3.4 12.5 2.5 10.5M2 8C2 4.7 4.7 2 8 2C10.5 2 12.6 3.5 13.5 5.5M2 2V5.5H5.5M14 14V10.5H10.5" {...s}/>
        </svg>
      );
    case 'folder':
      return (
        <svg {...svgProps}>
          <path d="M2 4C2 3.4 2.4 3 3 3H6.5L8 5H13C13.6 5 14 5.4 14 6V12C14 12.6 13.6 13 13 13H3C2.4 13 2 12.6 2 12V4Z" {...s}/>
        </svg>
      );
    case 'tag':
      return (
        <svg {...svgProps}>
          <path d="M8 2H13V7L7 13L2 8L8 2Z" {...s}/>
          <circle cx="10.5" cy="5.5" r="0.8" fill={color} stroke="none"/>
        </svg>
      );
    case 'link':
      return (
        <svg {...svgProps}>
          <path d="M6.5 9.5L9.5 6.5M6 4L7.5 2.5C8.6 1.4 10.4 1.4 11.5 2.5S12.6 5.4 11.5 6.5L10 8M10 12L8.5 13.5C7.4 14.6 5.6 14.6 4.5 13.5S3.4 10.6 4.5 9.5L6 8" {...s}/>
        </svg>
      );
    case 'menu':
      return (
        <svg {...svgProps}>
          <path d="M2 4H14M2 8H14M2 12H14" {...s}/>
        </svg>
      );
    case 'chevron-right':
      return (
        <svg {...svgProps}>
          <path d="M6 3L11 8L6 13" {...s}/>
        </svg>
      );
    case 'chevron-down':
      return (
        <svg {...svgProps}>
          <path d="M3 6L8 11L13 6" {...s}/>
        </svg>
      );
    case 'message':
      return (
        <svg {...svgProps}>
          <path d="M2 4C2 3.4 2.4 3 3 3H13C13.6 3 14 3.4 14 4V10C14 10.6 13.6 11 13 11H8L5 14V11H3C2.4 11 2 10.6 2 10V4Z" {...s}/>
        </svg>
      );
    default:
      return null;
  }
}
