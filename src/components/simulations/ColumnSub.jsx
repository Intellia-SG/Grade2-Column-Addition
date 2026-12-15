// src/components/simulations/ColumnSub.jsx
import React, { useState, useEffect } from 'react';
import ColumnGrid from '../shared/ColumnGrid.jsx';
import NumberPad from '../shared/NumberPad.jsx';
import BorrowIndicator from '../shared/BorrowIndicator.jsx';
import { SFX } from '../../utils/audio.js';

const PROBLEMS = [
  {
    top: 347,
    bot: 185,
    ansO: 2,
    ansT: 6,
    ansH: 1,
    total: 162,
    title: 'Wonder Challenge: Wei Ming’s Bakery',
    context: 'Wei Ming baked 347 muffins for the school fair and sold 185 during the morning rush. How many muffins remain in the shop?',
    unit: 'muffins',
    desc: 'Borrow from Hundreds: 4 tens < 8 tens',
  },
  {
    top: 542,
    bot: 217,
    ansO: 5,
    ansT: 2,
    ansH: 3,
    total: 325,
    title: 'Grade 7 Library Checkout',
    context: 'Out of 542 reference books on the main shelf, Grade 7 classes checked out 217 books for their research project.',
    unit: 'books',
    desc: 'Borrow from Tens: 2 ones < 7 ones',
  },
  {
    top: 628,
    bot: 354,
    ansO: 4,
    ansT: 7,
    ansH: 2,
    total: 274,
    title: 'Book Fair Bookmark Dispatch',
    context: 'The fair committee printed 628 commemorative bookmarks and handed out 354 at the entrance booth.',
    unit: 'bookmarks',
    desc: 'Borrow from Hundreds: 2 tens < 5 tens',
  },
  {
    top: 712,
    bot: 389,
    ansO: 3,
    ansT: 2,
    ansH: 3,
    total: 323,
    title: 'Inter-Campus Textbook Transfer',
    context: 'Main storage holds 712 math textbooks. 389 copies are loaded onto the delivery cart for East Campus.',
    unit: 'textbooks',
    desc: 'Double borrowing: borrow in Ones, then borrow in Tens',
  },
  {
    top: 802,
    bot: 367,
    ansO: 5,
    ansT: 3,
    ansH: 4,
    total: 435,
    title: 'Zero-Zone Notebook Audit',
    context: 'There are 802 donated notebooks in the supply room. 367 notebooks are distributed to new students.',
    unit: 'notebooks',
    desc: 'Zero Zone: borrow across 0 in the Tens place',
  },
];

export default function ColumnSub({ onComplete }) {
  const [probIndex, setProbIndex] = useState(0);
  const [step, setStep] = useState('ones'); // 'ones' | 'borrow_tens' | 'tens' | 'hunds' | 'success'
  const [inputs, setInputs] = useState({ H: '', T: '', O: '' });
  const [currentVal, setCurrentVal] = useState('');

  const [borrowTens, setBorrowTens] = useState(false);
  const [borrowHunds, setBorrowHunds] = useState(false);
  const [modifiedTop, setModifiedTop] = useState({ H: 0, T: 0, O: 0 });
  const [activeColumn, setActiveColumn] = useState('O');
  const [feedback, setFeedback] = useState('');
  const [showBorrowBtn, setShowBorrowBtn] = useState(false);

  const [animBorrowTens, setAnimBorrowTens] = useState(false);
  const [animBorrowHunds, setAnimBorrowHunds] = useState(false);

  const problem = PROBLEMS[probIndex];
  const botO = problem.bot % 10;
  const botT = Math.floor((problem.bot % 100) / 10);
  const botH = Math.floor(problem.bot / 100);

  useEffect(() => {
    const topH = Math.floor(problem.top / 100);
    const topT = Math.floor((problem.top % 100) / 10);
    const topO = problem.top % 10;

    setStep('ones');
    setInputs({ H: '', T: '', O: '' });
    setCurrentVal('');
    setBorrowTens(false);
    setBorrowHunds(false);
    setModifiedTop({ H: topH, T: topT, O: topO });
    setActiveColumn('O');
    setAnimBorrowTens(false);
    setAnimBorrowHunds(false);

    if (topO < botO) {
      setFeedback(`Ones column: ${topO} is smaller than ${botO}! Tap Borrow to regroup from the left.`);
      setShowBorrowBtn(true);
    } else {
      setShowBorrowBtn(false);
      setFeedback(`Start with the Ones column: ${topO} − ${botO} = ?`);
    }
  }, [probIndex]);

  const handleNumChange = (val) => {
    setCurrentVal(val);
    if (activeColumn) {
      setInputs(prev => ({ ...prev, [activeColumn]: val }));
    }
  };

  const handleVerify = () => {
    if (currentVal === '') return;
    const valNum = Number(currentVal);

    if (step === 'ones') {
      if (valNum === problem.ansO) {
        SFX.correct();
        if (modifiedTop.T < botT) {
          setFeedback(`Correct! Now look at Tens: ${modifiedTop.T} is smaller than ${botT}. Tap Borrow to take 1 Hundred!`);
          setShowBorrowBtn(true);
          setStep('borrow_tens');
          setActiveColumn('T');
          setCurrentVal('');
        } else {
          setFeedback(`Correct! Now subtract the Tens column: ${modifiedTop.T} − ${botT} = ?`);
          setStep('tens');
          setActiveColumn('T');
          setCurrentVal('');
        }
      } else {
        SFX.wrong();
        setFeedback(`Not quite. Subtract Ones: ${modifiedTop.O} − ${botO} = ?`);
        setCurrentVal('');
        setInputs(prev => ({ ...prev, O: '' }));
      }
    } else if (step === 'tens') {
      if (valNum === problem.ansT) {
        SFX.correct();
        setFeedback(`Correct! Finally, subtract the Hundreds column: ${modifiedTop.H} − ${botH} = ?`);
        setStep('hunds');
        setActiveColumn('H');
        setCurrentVal('');
      } else {
        SFX.wrong();
        setFeedback(`Not quite. Subtract Tens: ${modifiedTop.T} − ${botT} = ?`);
        setCurrentVal('');
        setInputs(prev => ({ ...prev, T: '' }));
      }
    } else if (step === 'hunds') {
      if (valNum === problem.ansH) {
        SFX.correct();
        setFeedback(`Dispatch verified! ${problem.top} − ${problem.bot} = ${problem.total} ${problem.unit} remaining.`);
        setStep('success');
        setActiveColumn(null);
        setTimeout(() => {
          if (probIndex < PROBLEMS.length - 1) {
            setProbIndex(prev => prev + 1);
          } else {
            onComplete();
          }
        }, 1800);
      } else {
        SFX.wrong();
        setFeedback(`Not quite. Subtract Hundreds: ${modifiedTop.H} − ${botH} = ?`);
        setCurrentVal('');
        setInputs(prev => ({ ...prev, H: '' }));
      }
    }
  };

  const handleBorrowClick = () => {
    SFX.merge();
    setShowBorrowBtn(false);

    if (step === 'ones') {
      if (modifiedTop.T === 0) {
        setFeedback('The Tens digit is 0! First borrow 1 Hundred into the Tens column.');
        setAnimBorrowHunds(true);
      } else {
        setAnimBorrowTens(true);
      }
    } else if (step === 'borrow_tens') {
      setAnimBorrowHunds(true);
    }
  };

  const handleBorrowTensComplete = () => {
    setAnimBorrowTens(false);
    setBorrowTens(true);
    const nextO = modifiedTop.O + 10;
    setModifiedTop(prev => ({
      ...prev,
      T: prev.T - 1,
      O: prev.O + 10,
    }));
    setStep('ones');
    setFeedback(`1 Ten borrowed! Ones becomes ${nextO}. Now subtract: ${nextO} − ${botO} = ?`);
  };

  const handleBorrowHundsComplete = () => {
    setAnimBorrowHunds(false);
    setBorrowHunds(true);
    const wasZeroTensInOnes = step === 'ones' && modifiedTop.T === 0;
    const nextT = modifiedTop.T + 10;
    setModifiedTop(prev => ({
      ...prev,
      H: prev.H - 1,
      T: prev.T + 10,
    }));

    if (wasZeroTensInOnes) {
      setFeedback('Tens now has 10! Tap Borrow again to move 1 Ten to the Ones column.');
      setShowBorrowBtn(true);
    } else {
      setStep('tens');
      setFeedback(`1 Hundred borrowed! Tens becomes ${nextT}. Now subtract: ${nextT} − ${botT} = ?`);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '16px',
      width: '100%',
      maxWidth: '860px',
      margin: '0 auto',
      padding: '22px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '24px',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
      position: 'relative'
    }}>
      {/* Station Title */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <div style={{
          display: 'inline-block', padding: '4px 12px', borderRadius: '20px',
          background: 'rgba(243,156,18,0.16)', color: '#f8c471', fontSize: '12px', fontWeight: '800', marginBottom: '6px'
        }}>
          📦 Dispatch Order {probIndex + 1} of {PROBLEMS.length}
        </div>
        <h2 style={{
          fontSize: '22px', fontWeight: '800', color: '#fff', fontFamily: 'var(--font-display)', margin: '0 0 4px 0'
        }}>Station C: Library & Bakery Stock Dispatch</h2>
        <div style={{ fontSize: '13px', color: '#b0b0d0', fontWeight: '600' }}>
          {problem.title} — {problem.desc}
        </div>
      </div>

      {/* Real-world Context Card with Image */}
      <div style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '14px',
        alignItems: 'center',
        background: 'rgba(15, 20, 50, 0.5)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '16px',
        padding: '12px'
      }}>
        <img
          src="/images/sim-library-dispatch.jpg"
          alt="School Fair Dispatch Counter with book boxes and muffin tray"
          style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '14px 16px',
          background: 'linear-gradient(135deg, rgba(243, 156, 18, 0.22), rgba(231, 76, 60, 0.14))',
          border: '1.5px solid rgba(255, 193, 7, 0.55)',
          borderRadius: '14px',
          boxShadow: '0 6px 20px rgba(0,0,0,0.25)'
        }}>
          <div style={{ fontSize: '12px', color: 'var(--gold)', fontWeight: '900', letterSpacing: '1px', textTransform: 'uppercase' }}>
            📌 Question {probIndex + 1} of {PROBLEMS.length}
          </div>
          <p style={{ fontSize: '18px', color: '#ffffff', lineHeight: '1.5', margin: 0, fontWeight: '700' }}>
            {problem.context}
          </p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            fontSize: '20px',
            fontFamily: 'var(--font-display)',
            fontWeight: '900',
            background: 'rgba(10, 12, 35, 0.65)',
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.14)',
            alignSelf: 'flex-start'
          }}>
            <span style={{ color: '#82b1ff' }}>{problem.top}</span>
            <span style={{ color: '#fff' }}>−</span>
            <span style={{ color: '#ff8a80' }}>{problem.bot}</span>
            <span style={{ color: '#fff' }}>=</span>
            <span style={{ color: 'var(--gold)' }}>{step === 'success' ? `${problem.total} ${problem.unit}` : `? ${problem.unit}`}</span>
          </div>
        </div>
      </div>

      {/* Feedback bar */}
      <div style={{
        background: step === 'success' ? 'rgba(46,204,113,0.16)' : 'rgba(255, 255, 255, 0.05)',
        border: `1.5px solid ${step === 'success' ? '#2ecc71' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: '12px',
        padding: '10px 18px',
        width: '100%',
        color: step === 'success' ? '#a3f7c4' : '#e0e0ff',
        fontSize: '14.5px',
        fontWeight: '600',
        textAlign: 'center',
        minHeight: '44px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {feedback}
      </div>

      {/* Main Workspace */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '32px',
        width: '100%',
        marginTop: '4px'
      }}>
        {/* Grid Column (relative wrapper for BorrowIndicator) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', position: 'relative' }}>
          {animBorrowTens && (
            <div style={{ position: 'absolute', top: '42px', left: '0', right: '0', height: '100px', pointerEvents: 'none', zIndex: 60 }}>
              <BorrowIndicator fromColumn="tens" active={animBorrowTens} onComplete={handleBorrowTensComplete} />
            </div>
          )}
          {animBorrowHunds && (
            <div style={{ position: 'absolute', top: '42px', left: '0', right: '0', height: '100px', pointerEvents: 'none', zIndex: 60 }}>
              <BorrowIndicator fromColumn="hundreds" active={animBorrowHunds} onComplete={handleBorrowHundsComplete} />
            </div>
          )}

          <ColumnGrid
            topNumber={problem.top}
            bottomNumber={problem.bot}
            operation="-"
            borrowTens={borrowTens}
            borrowHunds={borrowHunds}
            modifiedTop={modifiedTop}
            interactive={true}
            inputs={inputs}
            activeColumn={activeColumn}
            size="lg"
          />

          {showBorrowBtn && (
            <button
              onClick={handleBorrowClick}
              style={{
                background: 'linear-gradient(135deg, #f39c12, #d35400)',
                border: 'none',
                borderRadius: '12px',
                color: 'white',
                padding: '12px 28px',
                fontSize: '16px',
                fontWeight: '800',
                cursor: 'pointer',
                boxShadow: '0 0 15px rgba(243,156,18,0.6)',
                animation: 'pulseGlow 1.5s infinite',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🔀 Borrow!
            </button>
          )}
        </div>

        {/* Numpad Column */}
        <div>
          <NumberPad
            value={currentVal}
            onChange={handleNumChange}
            onSubmit={handleVerify}
            max={9}
            disabled={showBorrowBtn || step === 'success' || animBorrowTens || animBorrowHunds}
          />
        </div>
      </div>
    </div>
  );
}
