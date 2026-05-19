import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'Inter',
  themeVariables: {
    primaryColor: '#2563EB',
    primaryTextColor: '#fff',
    primaryBorderColor: '#2563EB',
    lineColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    tertiaryColor: '#111827',
  }
});

interface MermaidProps {
  chart: string;
}

export const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && chart) {
      ref.current.removeAttribute('data-processed');
      mermaid.contentLoaded();
    }
  }, [chart]);

  return (
    <div className="mermaid bg-black/20 p-4 rounded-2xl overflow-x-auto border border-white/5" ref={ref}>
      {chart}
    </div>
  );
};
