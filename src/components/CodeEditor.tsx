import React, { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import { TokenTooltip } from './TokenTooltip';
import dictionaryData from '../data/dictionary.json';

interface CodeEditorProps {
  code: string;
}

export function CodeEditor({ code }: CodeEditorProps) {
  const codeRef = useRef<HTMLElement>(null);
  const [tooltipState, setTooltipState] = useState<{
    isOpen: boolean;
    x: number;
    y: number;
    tokenData: any;
  }>({
    isOpen: false,
    x: 0,
    y: 0,
    tokenData: null,
  });

  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code]);

  const handleCodeClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const tokenEl = target.closest('.token') as HTMLElement;

    if (!tokenEl) {
      setTooltipState(prev => ({ ...prev, isOpen: false }));
      return;
    }

    const text = tokenEl.textContent || '';
    const classList = Array.from(tokenEl.classList);
    
    // Find in dictionary
    let tokenData: any = dictionaryData.tokens.find(t => t.id === text);
    
    // Fallback templates
    if (!tokenData) {
      if (classList.includes('function')) {
        tokenData = { id: text, ...dictionaryData.templates.function, title: `${dictionaryData.templates.function.title}: ${text}`, example: '', doc_id: '' };
      } else if (classList.includes('class-name')) {
        tokenData = { id: text, ...dictionaryData.templates.class, title: `${dictionaryData.templates.class.title}: ${text}`, example: '', doc_id: '' };
      } else {
        tokenData = { id: text, ...dictionaryData.templates.variable, title: `${dictionaryData.templates.variable.title}: ${text}`, example: '', doc_id: '' };
      }
    }

    const rect = tokenEl.getBoundingClientRect();
    
    setTooltipState({
      isOpen: true,
      x: rect.left + (rect.width / 2),
      y: rect.top,
      tokenData
    });
  };

  const lines = code.trim().split('\n');

  return (
    <div className="flex-1 bg-[#000000] rounded-xl border border-white/5 p-6 flex flex-col gap-4 relative overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2.5 h-2.5 rounded-full bg-[#d7383b]"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-[#00efa0]"></div>
        <span className="ml-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#adaaaa]/50">main.py — editor</span>
      </div>
      
      <div className="flex gap-4 text-sm leading-relaxed tracking-wide font-mono overflow-auto relative z-10">
        <div className="text-[#adaaaa]/30 select-none text-right flex flex-col">
          {lines.map((_, i) => (
            <span key={i} className="h-[1.5em]">{i + 1}</span>
          ))}
        </div>
        <pre className="m-0 p-0 bg-transparent flex-1" onClick={handleCodeClick}>
          <code ref={codeRef} className="language-python block">
            {code.trim()}
          </code>
        </pre>
      </div>

      {/* Glow Effects */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#81ecff]/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#00ffab]/5 rounded-full blur-[100px] pointer-events-none"></div>

      <TokenTooltip 
        isOpen={tooltipState.isOpen}
        x={tooltipState.x}
        y={tooltipState.y}
        tokenData={tooltipState.tokenData}
        onClose={() => setTooltipState(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
