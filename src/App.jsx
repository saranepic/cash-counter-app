import React, { useState, useEffect, useRef } from 'react';

const NOTE_TYPES = [
  { value: 500, color: 'bg-[#808A87]', textColor: 'text-stone-50', border: 'border-stone-400', label: '500', weight: 35 },   
  { value: 200, color: 'bg-[#FF8C00]', textColor: 'text-orange-950', border: 'border-orange-400', label: '200', weight: 25 },  
  { value: 100, color: 'bg-[#9370DB]', textColor: 'text-purple-50', border: 'border-purple-400', label: '100', weight: 15 },   
  { value: 50, color: 'bg-[#1E90FF]', textColor: 'text-blue-50', border: 'border-blue-400', label: '50', weight: 10 },       
  { value: 20, color: 'bg-[#9ACD32]', textColor: 'text-emerald-950', border: 'border-emerald-400', label: '20', weight: 12.5 }, 
  { value: 10, color: 'bg-[#A0522D]', textColor: 'text-amber-100', border: 'border-amber-600', label: '10', weight: 12.5 },  
];

export default function App() {
  const [noteStack, setNoteStack] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0); 
  const [showTotal, setShowTotal] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);
  const [sortOrder, setSortOrder] = useState('random'); 
  
  const dragStartX = useRef(0);
  const isDragging = useRef(false);

  const generateMoneyStack = (currentSort = sortOrder) => {
    const randomBase = Math.floor(Math.random() * (50000 - 4500 + 1)) + 4500;
    const targetTotal = Math.round(randomBase / 10) * 10; 
    
    let rawStack = [];
    let currentSum = 0;

    while (currentSum < targetTotal) {
      const remaining = targetTotal - currentSum;
      const validNotes = NOTE_TYPES.filter(n => n.value <= remaining);
      
      if (validNotes.length === 0) break;

      const totalWeight = validNotes.reduce((sum, n) => sum + n.weight, 0);
      let randomNum = Math.random() * totalWeight;
      let selectedNote = validNotes[0];

      for (const note of validNotes) {
        if (randomNum < note.weight) {
          selectedNote = note;
          break;
        }
        randomNum -= note.weight;
      }

      rawStack.push({ ...selectedNote });
      currentSum += selectedNote.value;

      if (rawStack.length > 600) break; 
    }

    if (currentSort === 'ascending') {
      rawStack.sort((a, b) => a.value - b.value);
    } else if (currentSort === 'descending') {
      rawStack.sort((a, b) => b.value - a.value);
    }

    const finalizedStack = rawStack.map((note, index) => ({
      ...note,
      id: `${note.value}-${index}-${Math.random()}`,
    }));

    setNoteStack(finalizedStack);
    setTotalAmount(currentSum);
    setCurrentIndex(0);
    setShowTotal(false);
  };

  useEffect(() => {
    generateMoneyStack(sortOrder);
  }, [sortOrder]);

  const handleNextNote = () => {
    if (currentIndex < noteStack.length) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePreviousNote = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleRestartCount = () => {
    setCurrentIndex(0);
    setShowTotal(false);
  };

  const onDragStart = (e, direction) => {
    isDragging.current = true;
    dragStartX.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
  };

  const onDragEnd = (e, direction) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    
    const endX = e.clientX || (e.changedTouches && e.changedTouches[0].clientX) || 0;
    const diffX = endX - dragStartX.current;

    if (direction === 'forward' && diffX > 50) {
      handleNextNote();
    } else if (direction === 'backward' && diffX < -50) {
      handlePreviousNote();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 select-none bg-gray-100 w-full overflow-x-hidden">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-1 text-center">Cash Counting Simulator</h1>
      <p className="text-gray-600 mb-6 text-center text-xs md:text-sm max-w-xs md:max-w-md">
        Swipe <span className="font-bold text-blue-600">Right ⟶</span> on the remaining stack to count. 
        Swipe <span className="font-bold text-red-600">⟵ Left</span> on the counted stack to bring it back.
      </p>

      {/* Top Config Panel: Dropdown and NEW STACK together */}
      <div className="mb-6 bg-white p-2 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-2 items-center text-sm justify-center">
        <span className="font-semibold text-gray-600 px-1">Sequence:</span>
        <select 
          value={sortOrder} 
          onChange={(e) => setSortOrder(e.target.value)}
          className="bg-gray-50 border border-gray-300 text-gray-800 rounded-md p-1 focus:outline-none mr-2"
        >
          <option value="random">Random Mix</option>
          <option value="ascending">Ascending (₹10 → ₹500)</option>
          <option value="descending">Descending (₹500 → ₹10)</option>
        </select>
        
        <button
          onClick={() => generateMoneyStack(sortOrder)}
          className="px-3 py-1.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 shadow-sm text-xs transition active:scale-95"
        >
          New Stack
        </button>
      </div>

      {/* Interactive Workspace */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-12 md:gap-24 w-full max-w-xl px-4 min-h-[550px] md:min-h-[320px] relative">
        
        {/* LEFT / TOP DECK */}
        <div className="relative w-36 h-52 md:w-44 md:h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/40">
          <span className="absolute -bottom-6 text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wider">Remaining Stack</span>
          {noteStack.length - currentIndex === 0 && (
            <div className="text-gray-400 text-center text-xs md:text-sm font-semibold p-4 animate-pulse">All Cleared! 👍</div>
          )}
          
          {noteStack.map((note, index) => {
            if (index < currentIndex) return null;

            const stackPosition = index - currentIndex;
            const offset = Math.min(stackPosition, 5) * 3;
            const isTopNote = index === currentIndex;

            return (
              <div
                key={note.id}
                onMouseDown={isTopNote ? (e) => onDragStart(e, 'forward') : undefined}
                onMouseUp={isTopNote ? (e) => onDragEnd(e, 'forward') : undefined}
                onTouchStart={isTopNote ? (e) => onDragStart(e, 'forward') : undefined}
                onTouchEnd={isTopNote ? (e) => onDragEnd(e, 'forward') : undefined}
                className={`absolute w-36 h-52 md:w-44 md:h-64 rounded-xl shadow-xl border-2 flex flex-col justify-between p-3 md:p-4 cursor-grab select-none transition-all duration-300 ease-out active:cursor-grabbing ${
                  isTopNote ? 'hover:-translate-y-1 md:hover:-translate-y-2 hover:scale-105' : ''
                } ${note.color} ${note.textColor} ${note.border}`}
                style={{
                  transform: `translate(${offset}px, ${offset}px)`,
                  zIndex: noteStack.length - index,
                  opacity: stackPosition > 5 ? 0.15 : 1,
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[9px] md:text-[10px] tracking-tight uppercase opacity-60">RBI</span>
                  <span className="text-xl md:text-2xl font-black">₹{note.label}</span>
                </div>
                <div className="w-10 h-10 md:w-14 md:h-14 rounded-full border border-current/20 self-center flex items-center justify-center opacity-20 text-[8px] md:text-[9px] font-bold rotate-45">
                  SPECIMEN
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-lg md:text-xl font-bold opacity-80">₹{note.label}</span>
                  <span className="text-[9px] md:text-[10px] font-bold opacity-40">₹</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* DIRECTION ARROW */}
        <div className="flex justify-center items-center pointer-events-none text-gray-300 rotate-90 md:rotate-0 my-2 md:my-0">
          <span className="text-xl md:text-2xl font-black tracking-widest animate-pulse">⟶</span>
        </div>

        {/* RIGHT / BOTTOM DECK */}
        <div className="relative w-36 h-52 md:w-44 md:h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/40">
          <span className="absolute -bottom-6 text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wider">Counted Stack</span>
          {currentIndex === 0 && (
            <div className="text-gray-400 text-center text-xs md:text-sm font-semibold p-4 italic">No items checked</div>
          )}

          {noteStack.map((note, index) => {
            if (index >= currentIndex) return null;

            const stackPosition = currentIndex - 1 - index;
            const offset = Math.min(stackPosition, 5) * 3;
            const isTopCountedNote = index === currentIndex - 1;

            return (
              <div
                key={note.id}
                onMouseDown={isTopCountedNote ? (e) => onDragStart(e, 'backward') : undefined}
                onMouseUp={isTopCountedNote ? (e) => onDragEnd(e, 'backward') : undefined}
                onTouchStart={isTopCountedNote ? (e) => onDragStart(e, 'backward') : undefined}
                onTouchEnd={isTopCountedNote ? (e) => onDragEnd(e, 'backward') : undefined}
                className={`absolute w-36 h-52 md:w-44 md:h-64 rounded-xl shadow-md border-2 flex flex-col justify-between p-3 md:p-4 cursor-grab select-none transition-all duration-300 ease-out active:cursor-grabbing ${
                  isTopCountedNote ? 'hover:-translate-y-1 md:hover:-translate-y-2 hover:scale-105' : ''
                } ${note.color} ${note.textColor} ${note.border}`}
                style={{
                  transform: `translate(${offset}px, ${offset}px)`,
                  zIndex: index, 
                  opacity: stackPosition > 5 ? 0.25 : 1,
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[9px] md:text-[10px] tracking-tight uppercase opacity-60">RBI</span>
                  <span className="text-xl md:text-2xl font-black">₹{note.label}</span>
                </div>
                <div className="w-14 h-14 rounded-full border border-current/20 self-center flex items-center justify-center opacity-20 text-[9px] font-bold rotate-45">
                  VERIFIED
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xl font-bold opacity-80">₹{note.label}</span>
                  <span className="text-[10px] font-bold opacity-40">₹</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      <div className="mt-6 text-base md:text-lg font-medium text-gray-700">
        Notes Counted: <span className="text-blue-600 font-bold">{currentIndex}</span> / {noteStack.length}
      </div>

      {/* Bottom Action Group: RESTART COUNT and SEE VALUE aligned together */}
      <div className="flex gap-4 mt-2 mb-4">
        <button
          onClick={handleRestartCount}
          className="px-4 py-2 bg-amber-500 text-white font-semibold text-sm md:text-base rounded-lg shadow hover:bg-amber-600 transition active:scale-95"
        >
          Restart Count
        </button>
        <button
          onClick={() => setShowTotal(!showTotal)}
          className="px-4 py-2 bg-gray-700 text-white font-semibold text-sm md:text-base rounded-lg shadow hover:bg-gray-800 transition active:scale-95"
        >
          {showTotal ? 'Hide Total' : 'See Value'}
        </button>
      </div>

      {/* Hidden Value Presentation Banner */}
      <div className="h-16 flex items-center justify-center">
        {showTotal ? (
          <div className="bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg text-lg md:text-xl font-extrabold tracking-wide text-center">
            Total Amount: ₹{totalAmount}
          </div>
        ) : (
          <div className="text-gray-400 italic text-xs tracking-wider">
            Click "See Value" to check accuracy
          </div>
        )}
      </div>
    </div>
  );
}