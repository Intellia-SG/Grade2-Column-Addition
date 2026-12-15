// src/components/simulations/ColumnAdd.jsx
import React, { useState, useEffect } from 'react';
import ColumnGrid from '../shared/ColumnGrid.jsx';
import NumberPad from '../shared/NumberPad.jsx';
import CarryIndicator from '../shared/CarryIndicator.jsx';
import { SFX } from '../../utils/audio.js';

const PROBLEMS = [
  {
    top: 234,
    bot: 158,
    regO: true,
    regT: false,
    ansO: 2,
    ansT: 9,
    ansH: 3,
    total: 392,
    title: 'Story Alignment: Wei Ming & Friend’s Books',
    context: 'Wei Ming counted 234 books and his friend brought 158 books for the Reading Fair. Add both batches in the ledger.',
    unit: 'books',
    desc: 'Ones regrouping: 4 + 8 = 12 (write 2, carry 1 ten)',
  },
  {
    top: 275,
    bot: 148,
    regO: true,
    regT: true,
    ansO: 3,
    ansT: 2,
    ansH: 4,
    total: 423,
    title: 'Science & Math Wing Restock',
    context: 'The Science shelf received 275 encyclopedias and the Math shelf received 148 workbooks. Calculate the total new stock.',
    unit: 'volumes',
    desc: 'Double regrouping: carry from Ones to Tens, and Tens to Hundreds',
  },
  {
    top: 362,
    bot: 154,
    regO: false,
    regT: true,
    ansO: 6,
    ansT: 1,
    ansH: 5,
    total: 516,
    title: 'Two-Campus Library Merger',
    context: 'North Wing has 362 Fiction novels and South Wing has 154 History books being merged into one catalog.',
    unit: 'books',
    desc: 'Tens regrouping: 6 + 5 = 11 tens (write 1, carry 1 hundred)',
  },
  {
    top: 439,
    bot: 252,
    regO: true,
    regT: false,
    ansO: 1,
    ansT: 9,
    ansH: 6,
    total: 691,
    title: 'Book Fair Daily Revenue',
    context: 'Morning book stall earned $439 and the afternoon stall earned $252. Reconcile the day’s total cash intake.',
    unit: 'dollars',
    desc: 'Ones regrouping: 9 + 2 = 11 (write 1, carry 1 ten)',
  },
  {
    top: 486,
    bot: 379,
    regO: true,
    regT: true,
    ansO: 5,
    ansT: 6,
    ansH: 8,
    total: 865,
    title: 'Grade 7 Annual Drive Ledger',
    context: 'Grade 7 collected 486 paperback books and 379 hardcover books during the charity week. Finalize the grand total.',
    unit: 'books',
    desc: 'Double regrouping challenge: 486 + 379 = 865',
  },
];

export default function ColumnAdd({ onComplete }) {
  const [probIndex, setProbIndex] = useState(0);
  const [step, setStep] = useState('ones'); // 'ones' | 'regroup_ones' | 'tens' | 'regroup_tens' | 'hunds' | 'success'
  const [inputs, setInputs] = useState({ H: '', T: '', O: '' });
  const [currentVal, setCurrentVal] = useState('');
  const [carryOnes, setCarryOnes] = useState(false);
  const [carryTens, setCarryTens] = useState(false);
  const [activeColumn, setActiveColumn] = useState('O'); // 'O' | 'T' | 'H'
  const [feedback, setFeedback] = useState('');
  const [showRegroupBtn, setShowRegroupBtn] = useState(false);

  const [animCarryOnes, setAnimCarryOnes] = useState(false);
  const [animCarryTens, setAnimCarryTens] = useState(false);

  const problem = PROBLEMS[probIndex];
  const topO = problem.top % 10;
  const botO = problem.bot % 10;
  const topT = Math.floor((problem.top % 100) / 10);
  const botT = Math.floor((problem.bot % 100) / 10);
  const topH = Math.floor(problem.top / 100);
  const botH = Math.floor(problem.bot / 100);

  useEffect(() => {
    setStep('ones');
    setInputs({ H: '', T: '', O: '' });
    setCurrentVal('');
    setCarryOnes(false);
    setCarryTens(false);
    setActiveColumn('O');
    setFeedback(`Start with the Ones column: ${topO} + ${botO} = ? (Enter the Ones digit of the sum)`);
    setShowRegroupBtn(false);
    setAnimCarryOnes(false);
    setAnimCarryTens(false);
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
      const onesSum = topO + botO;
      if (valNum === problem.ansO) {
        SFX.correct();
        if (problem.regO) {
          setFeedback(`Correct! ${topO} + ${botO} = ${onesSum}. Write ${problem.ansO} in Ones, and tap Regroup to carry 1 Ten!`);
          setShowRegroupBtn(true);
          setStep('regroup_ones');
        } else {
          setFeedback(`Correct! ${topO} + ${botO} = ${onesSum}. Now add the Tens column: ${topT} + ${botT} = ?`);
          setStep('tens');
          setActiveColumn('T');
          setCurrentVal('');
        }
      } else {
        SFX.wrong();
        setFeedback(`Not quite. Add the Ones digits: ${topO} + ${botO} = ${onesSum}. Enter only the Ones digit (${problem.regO ? 'remember to regroup the 10' : ''}).`);
        setCurrentVal('');
        setInputs(prev => ({ ...prev, O: '' }));
      }
    } else if (step === 'tens') {
      const tensSum = topT + botT + (carryOnes ? 1 : 0);
      if (valNum === problem.ansT) {
        SFX.correct();
        if (problem.regT) {
          setFeedback(`Correct! ${carryOnes ? '1 + ' : ''}${topT} + ${botT} = ${tensSum}. Write ${problem.ansT} in Tens, and tap Regroup to carry 1 Hundred!`);
          setShowRegroupBtn(true);
          setStep('regroup_tens');
        } else {
          setFeedback(`Correct! Now add the Hundreds column: ${topH} + ${botH} = ?`);
          setStep('hunds');
          setActiveColumn('H');
          setCurrentVal('');
        }
      } else {
        SFX.wrong();
        setFeedback(
          carryOnes
            ? `Not quite. Don’t forget the carried 1 Ten: 1 + ${topT} + ${botT} = ?`
            : `Not quite. Add the Tens digits: ${topT} + ${botT} = ?`
        );
        setCurrentVal('');
        setInputs(prev => ({ ...prev, T: '' }));
      }
    } else if (step === 'hunds') {
      if (valNum === problem.ansH) {
        SFX.correct();
        setFeedback(`Ledger balanced! ${problem.top} + ${problem.bot} = ${problem.total} ${problem.unit}.`);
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
        setFeedback(
          carryTens
            ? `Not quite. Include the carried 1 Hundred: 1 + ${topH} + ${botH} = ?`
            : `Not quite. Add the Hundreds digits: ${topH} + ${botH} = ?`
        );
        setCurrentVal('');
        setInputs(prev => ({ ...prev, H: '' }));
      }
    }
  };

  const handleRegroupClick = () => {
    SFX.merge();
    setShowRegroupBtn(false);
    if (step === 'regroup_ones') {
      setAnimCarryOnes(true);
    } else if (step === 'regroup_tens') {
      setAnimCarryTens(true);
    }
  };

  const handleCarryOnesComplete = () => {
    setAnimCarryOnes(false);
    setCarryOnes(true);
    setStep('tens');
    setActiveColumn('T');
    setCurrentVal('');
    setFeedback(`10 Ones regrouped into 1 Ten! Now add the Tens column: 1 + ${topT} + ${botT} = ?`);
  };

  const handleCarryTensComplete = () => {
    setAnimCarryTens(false);
    setCarryTens(true);
    setStep('hunds');
    setActiveColumn('H');
    setCurrentVal('');
    setFeedback(`10 Tens regrouped into 1 Hundred! Now add the Hundreds column: 1 + ${topH} + ${botH} = ?`);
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
          background: 'rgba(46,204,113,0.16)', color: '#7bed9f', fontSize: '12px', fontWeight: '800', marginBottom: '6px'
        }}>
          📒 Ledger Entry {probIndex + 1} of {PROBLEMS.length}
        </div>
        <h2 style={{
          fontSize: '22px', fontWeight: '800', color: '#fff', fontFamily: 'var(--font-display)', margin: '0 0 4px 0'
        }}>Station B: Book Fair Inventory Ledger</h2>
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
          src="/images/sim-book-fair-ledger.jpg"
          alt="School Book Fair Inventory Ledger Desk"
          style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}
        />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '14px 16px',
          background: 'linear-gradient(135deg, rgba(92, 124, 250, 0.22), rgba(46, 204, 113, 0.14))',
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
            <span style={{ color: '#fff' }}>+</span>
            <span style={{ color: '#82b1ff' }}>{problem.bot}</span>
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

      {/* Main Workspace: Column grid & Numpad side-by-side */}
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
        {/* Grid Column (relative wrapper for CarryIndicator) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', position: 'relative' }}>
          {animCarryOnes && (
            <div style={{ position: 'absolute', top: '80px', right: '32px', pointerEvents: 'none', zIndex: 60 }}>
              <CarryIndicator fromColumn="ones" active={animCarryOnes} onComplete={handleCarryOnesComplete} />
            </div>
          )}
          {animCarryTens && (
            <div style={{ position: 'absolute', top: '80px', left: '50%', pointerEvents: 'none', zIndex: 60 }}>
              <CarryIndicator fromColumn="tens" active={animCarryTens} onComplete={handleCarryTensComplete} />
            </div>
          )}

          <ColumnGrid
            topNumber={problem.top}
            bottomNumber={problem.bot}
            operation="+"
            carryOnes={carryOnes}
            carryTens={carryTens}
            interactive={true}
            inputs={inputs}
            activeColumn={activeColumn}
            size="lg"
          />

          {showRegroupBtn && (
            <button
              onClick={handleRegroupClick}
              style={{
                background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
                border: 'none',
                borderRadius: '12px',
                color: 'white',
                padding: '12px 28px',
                fontSize: '16px',
                fontWeight: '800',
                cursor: 'pointer',
                boxShadow: '0 0 15px rgba(231,76,60,0.6)',
                animation: 'pulseGlow 1.5s infinite',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🔄 Regroup & Carry 1!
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
            disabled={showRegroupBtn || step === 'success' || animCarryOnes || animCarryTens}
          />
        </div>
      </div>
    </div>
  );
}
