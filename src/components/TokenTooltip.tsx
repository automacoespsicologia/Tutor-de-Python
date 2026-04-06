import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface TooltipProps {
  isOpen: boolean;
  x: number;
  y: number;
  tokenData: any;
  onClose: () => void;
}

export function TokenTooltip({ isOpen, x, y, tokenData, onClose }: TooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: y, left: x });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isOpen && tooltipRef.current && !isMobile) {
      const rect = tooltipRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      let top = y - rect.height - 15;
      let left = x - (rect.width / 2);
      
      if (top < 10) {
        top = y + 25;
      }
      
      if (left < 10) {
        left = 10;
      } else if (left + rect.width > viewportWidth - 10) {
        left = viewportWidth - rect.width - 10;
      }
      
      setPosition({ top, left });
    }
  }, [isOpen, x, y, tokenData, isMobile]);

  // Close on click outside or escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (isOpen && tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        // Only close if we didn't click on a token
        const target = e.target as HTMLElement;
        if (!target.closest('.token')) {
          onClose();
        }
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !tokenData) return null;

  if (isMobile) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-40"
          onClick={onClose}
        />
        <motion.div
          ref={tooltipRef}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-0 left-0 right-0 z-50 glass-sheet rounded-t-[2rem] border-t border-white/10 p-8 flex flex-col gap-6"
        >
          <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-2" />
          <header className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">{tokenData.title}</h2>
            <p className="text-[#adaaaa] leading-relaxed">
              {tokenData.def}
            </p>
          </header>
          
          <div className="bg-[#000000] p-5 rounded-xl border border-white/5 filament-glow">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#00ffab] text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>code</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#adaaaa]">Sintaxe Padrão</span>
            </div>
            <pre className="font-mono text-sm leading-tight text-[#00ffab] whitespace-pre-wrap">
              {tokenData.syntax}
            </pre>
          </div>
          
          {tokenData.example && (
            <div className="bg-[#0e0e0e] p-5 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-[#81ecff] text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#adaaaa]">Exemplo Prático</span>
              </div>
              <pre className="font-mono text-sm leading-tight text-[#81ecff] whitespace-pre-wrap">
                {tokenData.example}
              </pre>
            </div>
          )}
          
          <button 
            className="w-full h-14 bg-transparent border border-[#81ecff] text-[#81ecff] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#81ecff]/10 transition-all filament-glow active:scale-95 duration-150"
            onClick={() => console.log('Open doc:', tokenData.doc_id)}
          >
            <span>Ver documentação completa</span>
            <span className="material-symbols-outlined text-sm">open_in_new</span>
          </button>
          <div className="h-6" />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        style={{ top: position.top, left: position.left }}
        className="fixed w-72 z-50 rounded-xl p-5 shadow-2xl bg-[#262626]/70 backdrop-blur-md border border-white/10"
      >
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-sm font-bold text-[#00d4ec]">{tokenData.title}</h3>
          <span className="material-symbols-outlined text-[#00d4ec] text-base" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
        </div>
        
        <p className="text-xs text-[#adaaaa] mb-4 leading-relaxed">
          {tokenData.def}
        </p>
        
        <div className="bg-black/40 rounded p-3 mb-3 border border-white/5">
          <div className="text-[9px] uppercase text-[#adaaaa] font-bold mb-1 tracking-widest">Sintaxe</div>
          <code className="text-[11px] block whitespace-pre-wrap text-[#00ffab] font-mono">
            {tokenData.syntax}
          </code>
        </div>
        
        {tokenData.example && (
          <div className="bg-[#81ecff]/5 rounded p-3 mb-4 border border-[#81ecff]/10">
            <div className="text-[9px] uppercase text-[#81ecff] font-bold mb-1 tracking-widest">Exemplo</div>
            <code className="text-[11px] block whitespace-pre-wrap text-white font-mono">
              {tokenData.example}
            </code>
          </div>
        )}
        
        <button 
          className="w-full py-2 bg-[#81ecff] text-[#003840] font-bold text-[10px] uppercase tracking-widest rounded shadow-[0_0_15px_rgba(129,236,255,0.2)] hover:shadow-[0_0_25px_rgba(129,236,255,0.4)] hover:brightness-110 transition-all"
          onClick={() => console.log('Open doc:', tokenData.doc_id)}
        >
          Ver documentação completa
        </button>
        
        {/* Tooltip Arrow */}
        <div className="absolute top-full left-4 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white/10"></div>
      </motion.div>
    </AnimatePresence>
  );
}
