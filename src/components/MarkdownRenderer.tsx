import type { ReactNode } from 'react';
import { parseMarkdownBlocks } from '../utils/blog';

function isSafeUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw, 'https://marginalia.journal');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#1C1917]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="font-mono text-[0.9em] bg-[#F2EDE4] text-[#1C1917] px-1.5 py-0.5 border border-[#E5DED2]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        parts.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1E3A8A] underline underline-offset-4 decoration-[#1E3A8A]/40 hover:decoration-[#1E3A8A] transition-colors"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

interface MarkdownRendererProps {
  markdown: string;
  dropCap?: boolean;
}

export function MarkdownRenderer({ markdown, dropCap = true }: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(markdown);
  let firstParagraphRendered = false;

  return (
    <div className="space-y-6 font-prose text-[17px] md:text-[18px] leading-[1.8] text-[#292524] max-w-[68ch]">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2
                key={`h2-${index}-${block.id}`}
                id={block.id}
                className="font-display text-2xl md:text-[28px] font-semibold tracking-tight text-[#1C1917] pt-6 pb-1 scroll-mt-24"
              >
                {renderInline(block.text)}
              </h2>
            );
          }
          return (
            <h3
              key={`h3-${index}-${block.id}`}
              id={block.id}
              className="font-display text-xl font-semibold text-[#1C1917] pt-4 scroll-mt-24"
            >
              {renderInline(block.text)}
            </h3>
          );
        }

        if (block.type === 'paragraph') {
          const applyDropCap = dropCap && !firstParagraphRendered;
          firstParagraphRendered = true;
          return (
            <p
              key={`p-${index}`}
              className={applyDropCap ? 'broadsheet-dropcap' : undefined}
            >
              {renderInline(block.text)}
            </p>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={`q-${index}`}
              className="my-10 py-6 border-t border-b border-[#D6CEBE] text-center px-4 md:px-8"
            >
              <p className="font-display italic text-xl md:text-[24px] leading-[1.45] text-[#1C1917]">
                {renderInline(block.text)}
              </p>
            </blockquote>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={`ul-${index}`} className="space-y-3 pl-5 list-disc marker:text-[#78716C]">
              {block.items.map((item, idx) => (
                <li key={`li-${index}-${idx}`} className="pl-1">
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'code') {
          return (
            <pre
              key={`code-${index}`}
              className="bg-[#F2EDE4] border border-[#D6CEBE] p-4 overflow-x-auto text-[13px] font-mono leading-relaxed text-[#1C1917]"
            >
              <code>{block.code}</code>
            </pre>
          );
        }

        return (
          <div key={`div-${index}`} className="py-4 flex items-center justify-center gap-3 text-[#78716C]">
            <span className="h-px w-12 bg-[#D6CEBE]" />
            <span className="font-display text-sm" aria-hidden="true">§</span>
            <span className="h-px w-12 bg-[#D6CEBE]" />
          </div>
        );
      })}
    </div>
  );
}
