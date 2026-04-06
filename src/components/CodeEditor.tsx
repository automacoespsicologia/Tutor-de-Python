import React, { useEffect, useRef, useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import { TokenTooltip } from './TokenTooltip';
import dictionaryData from '../data/dictionary.json';

// Força o PrismJS a transformar qualquer palavra comum em um token interativo
if (Prism.languages.python && !Prism.languages.python['custom-ident']) {
  Prism.languages.insertBefore('python', 'punctuation', {
    'custom-ident': /\b[a-zA-Z_]\w*\b/
  });
}

interface CodeEditorProps {
  code: string;
  setCode?: (code: string) => void;
}

export function CodeEditor({ code, setCode }: CodeEditorProps) {
  const codeRef = useRef<HTMLElement>(null);
  const [isEditing, setIsEditing] = useState(false);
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

  const [symbolTable, setSymbolTable] = useState<Record<string, string>>({});

  // Cérebro de Símbolos Globais: Escaneia o código inteiro para mapear identidades
  useEffect(() => {
    const table: Record<string, string> = {};
    
    // 1. Módulos (import X ou from X import Y)
    const importRegex = /(?:import|from)\s+([a-zA-Z_]\w*)/g;
    let match;
    while ((match = importRegex.exec(code)) !== null) {
      if (match[1]) table[match[1]] = 'module';
    }

    // 2. Funções (def nome)
    const defRegex = /def\s+([a-zA-Z_]\w*)/g;
    while ((match = defRegex.exec(code)) !== null) {
      if (match[1]) table[match[1]] = 'function';
    }

    // 3. Parâmetros (dentro de parênteses de um def)
    const paramRegex = /def\s+[a-zA-Z_]\w*\s*\(([^)]+)\)/g;
    while ((match = paramRegex.exec(code)) !== null) {
      const params = match[1].split(',').map(p => p.trim().split('=')[0].trim());
      params.forEach(p => { if (p) table[p] = 'parameter'; });
    }

    setSymbolTable(table);
  }, [code]);

  useEffect(() => {
    if (codeRef.current && !isEditing) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code, isEditing]);

  useEffect(() => {
    const handleScroll = () => {
      setTooltipState(prev => {
        if (prev.isOpen) return { ...prev, isOpen: false };
        return prev;
      });
    };
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', handleScroll, { capture: true });
  }, []);

  const handleCodeClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const tokenEl = target.closest('.token') as HTMLElement;

    if (!tokenEl) {
      setTooltipState(prev => ({ ...prev, isOpen: false }));
      return;
    }

    const text = tokenEl.textContent || '';
    const classList = Array.from(tokenEl.classList);

    // 1. Prioridade: Dicionário Fixo (Tokens estáticos como 'if', 'for')
    let tokenData: any = dictionaryData.tokens.find(t => t.id === text);

    // 2. Prioridade: Cérebro Global (Símbolos detectados em qualquer lugar do script)
    if (!tokenData && symbolTable[text]) {
      const type = symbolTable[text];
      const template = (dictionaryData.templates as any)[type];
      if (template) {
        tokenData = { 
          id: text, 
          ...template, 
          title: `${template.title}: ${text}` 
        };
      }
    }

    // 3. Fallback: Análise de Vizinhança (Tokens dinâmicos ou não mapeados)
    if (!tokenData) {
      let isModule = false;
      let isAttribute = false;
      let isParameter = false;

      // Check module (import X or from X)
      const prevEl = tokenEl.previousElementSibling as HTMLElement;
      if (prevEl && prevEl.classList.contains('keyword') && (prevEl.textContent === 'import' || prevEl.textContent === 'from')) {
        isModule = true;
      }
      
      // Check attribute (dot before it)
      const prevNode = tokenEl.previousSibling;
      if (prevNode && prevNode.nodeType === Node.TEXT_NODE && prevNode.textContent?.trim().endsWith('.')) {
        isAttribute = true;
      } else if (prevEl && prevEl.classList.contains('punctuation') && prevEl.textContent === '.') {
        isAttribute = true;
      }

      // Check parameter (inside parens of a def line)
      let curr = tokenEl.previousSibling;
      let foundParens = false;
      let foundDef = false;
      let charsChecked = 0;
      while (curr && charsChecked < 100) {
        const txt = curr.textContent || '';
        charsChecked += txt.length;
        if (txt.includes('\n')) break;
        if (txt.includes('(')) foundParens = true;
        if (curr.nodeType !== Node.TEXT_NODE && (curr as HTMLElement).classList.contains('keyword') && txt.trim() === 'def') {
          foundDef = true;
        }
        curr = curr.previousSibling;
      }
      if (foundParens && foundDef) isParameter = true;

      // Priority Fallbacks
      if (isModule) {
        tokenData = { id: text, ...dictionaryData.templates.module, title: `${dictionaryData.templates.module.title}: ${text}` };
      } else if (isAttribute) {
        tokenData = { id: text, ...dictionaryData.templates.attribute, title: `${dictionaryData.templates.attribute.title}: ${text}` };
      } else if (isParameter) {
        tokenData = { id: text, ...dictionaryData.templates.parameter, title: `${dictionaryData.templates.parameter.title}: ${text}` };
      } else if (classList.includes('function')) {
        tokenData = { id: text, ...dictionaryData.templates.function, title: `${dictionaryData.templates.function.title}: ${text}` };
      } else if (classList.includes('class-name')) {
        tokenData = { id: text, ...dictionaryData.templates.class, title: `${dictionaryData.templates.class.title}: ${text}` };
      } else if (classList.includes('string')) {
        tokenData = { id: text, ...dictionaryData.templates.string };
      } else if (classList.includes('number')) {
        tokenData = { id: text, ...dictionaryData.templates.number };
      } else if (classList.includes('comment')) {
        tokenData = { id: text, ...dictionaryData.templates.comment };
      } else if (classList.includes('builtin')) {
        tokenData = { id: text, ...dictionaryData.templates.builtin };
      } else if (classList.includes('punctuation')) {
        tokenData = { id: text, ...dictionaryData.templates.punctuation };
      } else if (classList.includes('operator')) {
        tokenData = { id: text, ...dictionaryData.templates.operator };
      } else {
        tokenData = { id: text, ...dictionaryData.templates.variable, title: `${dictionaryData.templates.variable.title}: ${text}` };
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
      <div className="flex items-center justify-between mb-2 z-20 relative">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#d7383b]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-[#00efa0]"></div>
          <span className="ml-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#adaaaa]/50">main.py — editor</span>
        </div>
        {setCode && (
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-[10px] uppercase font-bold text-[#adaaaa] transition-colors tracking-wider"
          >
            <span className="material-symbols-outlined text-[14px]">
              {isEditing ? 'visibility' : 'edit'}
            </span>
            {isEditing ? 'Ver Interativo' : 'Editar Script'}
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flex-1 overflow-auto bg-[#0a0a0a] rounded border border-white/10 relative z-10 w-full h-full min-h-[300px]">
          <textarea
            value={code}
            onChange={(e) => setCode && setCode(e.target.value)}
            className="absolute inset-0 w-full h-full bg-transparent text-[#00ffab] font-mono p-4 text-sm resize-none focus:outline-none"
            spellCheck="false"
            placeholder="Cole seu código Python aqui..."
          />
        </div>
      ) : (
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
      )}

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
