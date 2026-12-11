import React, { useMemo } from 'react';
import { renderMathToHtml } from '@/src/lib/katex-utils.tsx';

interface MathRendererProps {
  content: string;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '' }) => {
  const html = useMemo(() => {
    return renderMathToHtml(content || '');
  }, [content]);

  return (
    <div
      className={`prose prose-invert max-w-none text-slate-100 leading-relaxed font-sans ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
