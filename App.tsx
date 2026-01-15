
import React, { useState, useCallback, useEffect } from 'react';
import { HistoryItem, Operation, AIExplanation } from './types';
import Button from './components/Button';
import { getMathExplanation } from './services/geminiService';

const App: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [shouldReset, setShouldReset] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [explanation, setExplanation] = useState<AIExplanation | null>(null);

  const clear = useCallback(() => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setShouldReset(false);
    setExplanation(null);
  }, []);

  const handleNumber = useCallback((num: string) => {
    if (shouldReset || display === '0') {
      setDisplay(num);
      setShouldReset(false);
    } else {
      setDisplay(prev => prev + num);
    }
  }, [display, shouldReset]);

  const handleOperator = useCallback((op: Operation) => {
    if (prevValue && operation && !shouldReset) {
      // Intermediate calculation
      const result = calculate(prevValue, display, operation);
      setPrevValue(result);
      setDisplay(result);
    } else {
      setPrevValue(display);
    }
    setOperation(op);
    setShouldReset(true);
  }, [display, operation, prevValue, shouldReset]);

  const calculate = (v1: string, v2: string, op: Operation): string => {
    const n1 = parseFloat(v1);
    const n2 = parseFloat(v2);
    let res = 0;
    switch (op) {
      case '+': res = n1 + n2; break;
      case '-': res = n1 - n2; break;
      case '*': res = n1 * n2; break;
      case '/': res = n1 / n2; break;
      default: return v2;
    }
    // Round to avoid floating point issues
    return Number(res.toFixed(8)).toString();
  };

  const handleEqual = useCallback(async () => {
    if (!prevValue || !operation) return;

    const result = calculate(prevValue, display, operation);
    const expr = `${prevValue} ${operation} ${display}`;
    
    setHistory(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      expression: expr,
      result,
      timestamp: Date.now()
    }, ...prev].slice(0, 10));

    setDisplay(result);
    setPrevValue(null);
    setOperation(null);
    setShouldReset(true);

    // AI Insight Feature
    setAiLoading(true);
    try {
      const insight = await getMathExplanation(expr, result);
      setExplanation(insight);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  }, [display, operation, prevValue]);

  const handlePercent = useCallback(() => {
    setDisplay(prev => (parseFloat(prev) / 100).toString());
  }, []);

  const handleNegate = useCallback(() => {
    setDisplay(prev => (parseFloat(prev) * -1).toString());
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center bg-[#020617]">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Calculator Main Section */}
        <div className="glass p-6 md:p-8 rounded-[2.5rem] shadow-2xl flex flex-col space-y-6">
          <header className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-indigo-400">Gemini Calc Pro</h1>
            <div className="flex space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
            </div>
          </header>

          <div className="flex flex-col items-end justify-end h-32 md:h-40 px-4 bg-slate-900/50 rounded-3xl overflow-hidden mb-4">
            <span className="text-slate-500 text-lg mono truncate w-full text-right">
              {prevValue} {operation}
            </span>
            <span className="text-4xl md:text-6xl font-light text-white mono truncate w-full text-right">
              {display}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3 md:gap-4">
            <Button label="AC" onClick={clear} variant="action" />
            <Button label="+/-" onClick={handleNegate} variant="action" />
            <Button label="%" onClick={handlePercent} variant="action" />
            <Button label="÷" onClick={() => handleOperator('/')} variant="operator" />

            <Button label="7" onClick={() => handleNumber('7')} />
            <Button label="8" onClick={() => handleNumber('8')} />
            <Button label="9" onClick={() => handleNumber('9')} />
            <Button label="×" onClick={() => handleOperator('*')} variant="operator" />

            <Button label="4" onClick={() => handleNumber('4')} />
            <Button label="5" onClick={() => handleNumber('5')} />
            <Button label="6" onClick={() => handleNumber('6')} />
            <Button label="-" onClick={() => handleOperator('-')} variant="operator" />

            <Button label="1" onClick={() => handleNumber('1')} />
            <Button label="2" onClick={() => handleNumber('2')} />
            <Button label="3" onClick={() => handleNumber('3')} />
            <Button label="+" onClick={() => handleOperator('+')} variant="operator" />

            <Button label="0" onClick={() => handleNumber('0')} className="col-span-1" />
            <Button label="." onClick={() => handleNumber('.')} />
            <Button label="DEL" onClick={() => setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0')} variant="action" />
            <Button label="=" onClick={handleEqual} variant="equal" />
          </div>
        </div>

        {/* Sidebar: AI Insights & History */}
        <div className="flex flex-col space-y-6">
          
          {/* AI Explanation Area */}
          <div className="glass p-6 rounded-[2rem] flex-grow flex flex-col">
            <div className="flex items-center space-x-2 mb-4">
              <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h2 className="text-lg font-semibold text-slate-200">AI Insight</h2>
            </div>
            
            <div className="flex-grow flex flex-col justify-center items-center">
              {aiLoading ? (
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-400 text-sm animate-pulse">Consulting Gemini...</p>
                </div>
              ) : explanation ? (
                <div className="space-y-4 animate-in fade-in duration-500">
                  <h3 className="text-indigo-400 font-bold uppercase tracking-wider text-xs">{explanation.concept}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{explanation.explanation}</p>
                  <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50">
                    <span className="text-slate-500 text-[10px] block mb-1 uppercase font-bold">Real World Usage</span>
                    <p className="text-slate-400 text-xs italic">"{explanation.realWorldUsage}"</p>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500">
                  <p className="text-sm">Complete a calculation to see AI insights about the result.</p>
                </div>
              )}
            </div>
          </div>

          {/* History Section */}
          <div className="glass p-6 rounded-[2rem] max-h-[300px] flex flex-col">
            <h2 className="text-lg font-semibold text-slate-200 mb-4">History</h2>
            <div className="overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
              {history.length > 0 ? (
                history.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group" onClick={() => setDisplay(item.result)}>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 mono">{item.expression}</span>
                      <span className="text-slate-200 font-medium">{item.result}</span>
                    </div>
                    <button className="text-slate-600 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 text-center py-4 text-sm">No recent calculations</p>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <footer className="mt-8 text-slate-600 text-xs text-center max-w-md">
        Powered by Gemini 3 Flash. This calculator provides AI-generated mathematical insights alongside standard arithmetic.
      </footer>
    </div>
  );
};

export default App;
