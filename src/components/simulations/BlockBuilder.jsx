// src/components/simulations/BlockBuilder.jsx
import React, { useState, useEffect } from 'react';
import Base10Block from '../shared/Base10Block.jsx';
import { SFX } from '../../utils/audio.js';

const SCENARIOS = [
  {
    id: 'story_wei_ming',
    title: 'Story Alignment: Wei Ming’s Shelf',
    badge: '📚 Story Batch #1',
    story: 'In the Story Phase, Wei Ming brings 234 books for the school library drive. Pack his exact collection into 100-book Crates, 10-book Bundles, and Single Books.',
    details: [
      'Crate capacity: 100 books each',
      'Bundle size: 10 books each',
      'Loose singles: 1 book each',
    ],
    target: { H: 2, T: 3, O: 4 },
    hint: '234 = 2 Hundreds (200) + 3 Tens (30) + 4 Ones (4).',
  },
  {
    id: 'story_friend_repair',
    title: 'Quality Control: Friend’s Donation',
    badge: '🛠️ Inventory Audit',
    story: 'Wei Ming’s friend donates 158 books, but 14 books have torn spines and must be sent to the repair desk before shelving. Pack the remaining good books!',
    details: [
      'Donated total: 158 books',
      'Removed for repair: 14 books',
      'Compute: 158 − 14, then pack the result',
    ],
    target: { H: 1, T: 4, O: 4 },
    hint: '158 − 14 = 144 books → 1 Crate (100), 4 Bundles (40), 4 Singles (4).',
  },
  {
    id: 'story_combined_drive',
    title: 'Grade 7 Challenge: Combined Library Goal',
    badge: '🎯 Full Collection',
    story: 'Wei Ming (234 books) and his friend (158 books) combine their collections for the Grade 7 Reading Fair. Pack their combined total into Crates, Bundles, and Singles!',
    details: [
      'Wei Ming’s batch: 234 books',
      'Friend’s batch: 158 books',
      'Combined total: 234 + 158 books',
    ],
    target: { H: 3, T: 9, O: 2 },
    hint: '234 + 158 = 392 books → 3 Crates (300), 9 Bundles (90), 2 Singles (2).',
  },
];

export default function BlockBuilder({ onComplete }) {
  const [problemIndex, setProblemIndex] = useState(0);
  const [placed, setPlaced] = useState({ H: 0, T: 0, O: 0 });
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const scenario = SCENARIOS[problemIndex];
  const target = scenario.target;

  useEffect(() => {
    setPlaced({ H: 0, T: 0, O: 0 });
    setShowFeedback(false);
    setFeedbackMsg('');
    setIsWrong(false);
    setShowHint(false);
  }, [problemIndex]);

  const targetNumber = target.H * 100 + target.T * 10 + target.O;
  const currentNumber = placed.H * 100 + placed.T * 10 + placed.O;

  const handleAdjust = (place, amount) => {
    if (showFeedback) return;
    SFX.click();
    setIsWrong(false);
    setFeedbackMsg('');
    setPlaced(prev => {
      const newVal = Math.max(0, Math.min(9, prev[place] + amount));
      return { ...prev, [place]: newVal };
    });
  };

  const handleReset = () => {
    if (showFeedback) return;
    SFX.click();
    setPlaced({ H: 0, T: 0, O: 0 });
    setIsWrong(false);
    setFeedbackMsg('');
  };

  const handleCheck = () => {
    if (showFeedback) return;
    const correct = placed.H === target.H && placed.T === target.T && placed.O === target.O;
    if (correct) {
      SFX.correct();
      setShowFeedback(true);
      setIsWrong(false);
      setFeedbackMsg(`Exact match! ${targetNumber} books packed (${target.H} Crates, ${target.T} Bundles, ${target.O} Singles).`);
      setTimeout(() => {
        if (problemIndex < SCENARIOS.length - 1) {
          setProblemIndex(prev => prev + 1);
        } else {
          onComplete();
        }
      }, 1600);
    } else {
      SFX.wrong();
      setIsWrong(true);
      if (currentNumber < targetNumber) {
        setFeedbackMsg(`You packed ${currentNumber} books — that’s ${targetNumber - currentNumber} too few. Check the scenario math!`);
      } else if (currentNumber > targetNumber) {
        setFeedbackMsg(`You packed ${currentNumber} books — that’s ${currentNumber - targetNumber} too many. Remove some items!`);
      } else {
        setFeedbackMsg('Check each column count carefully.');
      }
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '18px',
      width: '100%',
      maxWidth: '860px',
      margin: '0 auto',
      padding: '22px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '24px',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
      animation: 'fadeIn 0.5s ease-out'
    }}>
      {/* Station Title & Progress */}
      <div style={{ textAlign: 'center', width: '100%' }}>
        <div style={{
          display: 'inline-block',
          padding: '4px 12px',
          borderRadius: '20px',
          background: 'rgba(92,124,250,0.16)',
          color: '#88a3e0',
          fontSize: '12px',
          fontWeight: '800',
          marginBottom: '6px'
        }}>
          {scenario.badge} · Task {problemIndex + 1} of {SCENARIOS.length}
        </div>
        <h2 style={{
          fontSize: '22px',
          fontWeight: '800',
          color: '#fff',
          fontFamily: 'var(--font-display)',
          margin: '0 0 4px 0',
        }}>Station A: Library Book Crate Packer</h2>
        <div style={{ fontSize: '13px', color: '#b0b0d0', fontWeight: '600' }}>
          {scenario.title}
        </div>
      </div>

      {/* Real-world Scene Image with Interactive Item Selectors */}
      <div style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        alignItems: 'stretch',
        background: 'rgba(15, 20, 50, 0.5)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '18px',
        padding: '14px'
      }}>
        {/* High-quality Scene + Click-to-Select Overlay */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
            <img
              src="/images/sim-library-crates.jpg"
              alt="Library packing workbench with 100-book crates, 10-book bundles, and single books"
              style={{ width: '100%', height: '185px', objectFit: 'cover', display: 'block' }}
            />
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'linear-gradient(transparent, rgba(10,12,35,0.92))',
              padding: '22px 10px 8px',
              display: 'flex',
              justifyContent: 'space-around',
              gap: '6px'
            }}>
              <button
                type="button"
                onClick={() => handleAdjust('H', 1)}
                disabled={placed.H >= 9 || showFeedback}
                style={{
                  flex: 1, padding: '6px 8px', borderRadius: '8px', border: '1px solid #5c7cfa',
                  background: 'rgba(92,124,250,0.28)', color: '#fff', fontSize: '11px', fontWeight: '800',
                  cursor: placed.H >= 9 ? 'not-allowed' : 'pointer', opacity: placed.H >= 9 ? 0.45 : 1
                }}
              >
                +1 Crate (100)
              </button>
              <button
                type="button"
                onClick={() => handleAdjust('T', 1)}
                disabled={placed.T >= 9 || showFeedback}
                style={{
                  flex: 1, padding: '6px 8px', borderRadius: '8px', border: '1px solid #ff8a50',
                  background: 'rgba(255,138,80,0.28)', color: '#fff', fontSize: '11px', fontWeight: '800',
                  cursor: placed.T >= 9 ? 'not-allowed' : 'pointer', opacity: placed.T >= 9 ? 0.45 : 1
                }}
              >
                +1 Bundle (10)
              </button>
              <button
                type="button"
                onClick={() => handleAdjust('O', 1)}
                disabled={placed.O >= 9 || showFeedback}
                style={{
                  flex: 1, padding: '6px 8px', borderRadius: '8px', border: '1px solid #4caf50',
                  background: 'rgba(76,175,80,0.28)', color: '#fff', fontSize: '11px', fontWeight: '800',
                  cursor: placed.O >= 9 ? 'not-allowed' : 'pointer', opacity: placed.O >= 9 ? 0.45 : 1
                }}
              >
                +1 Book (1)
              </button>
            </div>
          </div>
          <div style={{ fontSize: '11px', color: '#88a3e0', textAlign: 'center', fontWeight: '600' }}>
            Click an item button on the workbench image (or use + / − below) to pack books
          </div>
        </div>

        {/* Scenario Details */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px', padding: '4px 6px' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(92, 124, 250, 0.22), rgba(255, 193, 7, 0.14))',
            border: '1.5px solid rgba(255, 193, 7, 0.55)',
            borderRadius: '14px',
            padding: '14px 16px',
            boxShadow: '0 6px 20px rgba(0,0,0,0.25)'
          }}>
            <div style={{ fontSize: '12px', color: 'var(--gold)', fontWeight: '900', letterSpacing: '1px', marginBottom: '6px', textTransform: 'uppercase' }}>
              📌 Your Challenge Question
            </div>
            <p style={{ fontSize: '18px', color: '#ffffff', lineHeight: '1.5', margin: '0 0 10px 0', fontWeight: '700' }}>
              {scenario.story}
            </p>
            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13.5px', color: '#dbe4ff', lineHeight: '1.6', fontWeight: '600' }}>
              {scenario.details.map((d, idx) => (
                <li key={idx}>{d}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => { SFX.click(); setShowHint(h => !h); }}
              style={{
                background: 'rgba(255,193,7,0.12)', border: '1px solid rgba(255,193,7,0.35)',
                color: 'var(--gold)', borderRadius: '8px', padding: '5px 12px', fontSize: '12px',
                fontWeight: '700', cursor: 'pointer'
              }}
            >
              {showHint ? 'Hide Hint' : '💡 Need a Hint?'}
            </button>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff' }}>
              Packed: <span style={{ color: 'var(--gold)', fontSize: '16px' }}>{currentNumber}</span> books
            </div>
          </div>
          {showHint && (
            <div style={{
              fontSize: '12px', color: '#ffe082', background: 'rgba(255,193,7,0.1)',
              padding: '8px 10px', borderRadius: '8px', borderLeft: '3px solid var(--gold)'
            }}>
              {scenario.hint}
            </div>
          )}
        </div>
      </div>

      {/* Columns & Shelves */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '14px',
        width: '100%',
        minHeight: '235px',
        alignItems: 'stretch'
      }}>
        {/* HUNDREDS COLUMN */}
        <div style={{
          background: 'rgba(92,124,250,0.06)',
          border: '1.5px solid rgba(92,124,250,0.25)',
          borderRadius: '16px',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#5c7cfa', letterSpacing: '0.5px' }}>HUNDREDS</div>
            <div style={{ fontSize: '11px', color: '#88a3e0' }}>100-Book Crates</div>
          </div>

          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '5px', justifyContent: 'center',
            alignContent: 'center', minHeight: '96px', width: '100%'
          }}>
            {Array.from({ length: placed.H }).map((_, i) => (
              <div key={i} style={{ animation: 'bounceIn 0.2s ease forwards' }}>
                <Base10Block type="hundred" size={34} label={false} />
              </div>
            ))}
            {placed.H === 0 && (
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', fontStyle: 'italic' }}>0 Crates</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => handleAdjust('H', -1)}
              disabled={placed.H === 0 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.H === 0 ? 'rgba(255,255,255,0.05)' : '#e74c3c',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.H === 0 ? 'not-allowed' : 'pointer',
                opacity: placed.H === 0 ? 0.3 : 1
              }}
            >-</button>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', minWidth: '22px', textAlign: 'center' }}>
              {placed.H}
            </span>
            <button
              onClick={() => handleAdjust('H', 1)}
              disabled={placed.H === 9 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.H === 9 ? 'rgba(255,255,255,0.05)' : '#27ae60',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.H === 9 ? 'not-allowed' : 'pointer',
                opacity: placed.H === 9 ? 0.3 : 1
              }}
            >+</button>
          </div>
        </div>

        {/* TENS COLUMN */}
        <div style={{
          background: 'rgba(255,138,80,0.06)',
          border: '1.5px solid rgba(255,138,80,0.25)',
          borderRadius: '16px',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#ff8a50', letterSpacing: '0.5px' }}>TENS</div>
            <div style={{ fontSize: '11px', color: '#ffb899' }}>10-Book Bundles</div>
          </div>

          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center',
            alignContent: 'center', minHeight: '96px', width: '100%'
          }}>
            {Array.from({ length: placed.T }).map((_, i) => (
              <div key={i} style={{ animation: 'bounceIn 0.2s ease forwards' }}>
                <Base10Block type="ten" size={8} label={false} />
              </div>
            ))}
            {placed.T === 0 && (
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', fontStyle: 'italic' }}>0 Bundles</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => handleAdjust('T', -1)}
              disabled={placed.T === 0 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.T === 0 ? 'rgba(255,255,255,0.05)' : '#e74c3c',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.T === 0 ? 'not-allowed' : 'pointer',
                opacity: placed.T === 0 ? 0.3 : 1
              }}
            >-</button>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', minWidth: '22px', textAlign: 'center' }}>
              {placed.T}
            </span>
            <button
              onClick={() => handleAdjust('T', 1)}
              disabled={placed.T === 9 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.T === 9 ? 'rgba(255,255,255,0.05)' : '#27ae60',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.T === 9 ? 'not-allowed' : 'pointer',
                opacity: placed.T === 9 ? 0.3 : 1
              }}
            >+</button>
          </div>
        </div>

        {/* ONES COLUMN */}
        <div style={{
          background: 'rgba(76,175,80,0.06)',
          border: '1.5px solid rgba(76,175,80,0.25)',
          borderRadius: '16px',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#4caf50', letterSpacing: '0.5px' }}>ONES</div>
            <div style={{ fontSize: '11px', color: '#9be79e' }}>Single Books</div>
          </div>

          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '4px', justifyContent: 'center',
            alignContent: 'center', minHeight: '96px', width: '100%'
          }}>
            {Array.from({ length: placed.O }).map((_, i) => (
              <div key={i} style={{ animation: 'bounceIn 0.2s ease forwards' }}>
                <Base10Block type="one" size={12} />
              </div>
            ))}
            {placed.O === 0 && (
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', fontStyle: 'italic' }}>0 Books</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => handleAdjust('O', -1)}
              disabled={placed.O === 0 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.O === 0 ? 'rgba(255,255,255,0.05)' : '#e74c3c',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.O === 0 ? 'not-allowed' : 'pointer',
                opacity: placed.O === 0 ? 0.3 : 1
              }}
            >-</button>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', minWidth: '22px', textAlign: 'center' }}>
              {placed.O}
            </span>
            <button
              onClick={() => handleAdjust('O', 1)}
              disabled={placed.O === 9 || showFeedback}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none',
                background: placed.O === 9 ? 'rgba(255,255,255,0.05)' : '#27ae60',
                color: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: placed.O === 9 ? 'not-allowed' : 'pointer',
                opacity: placed.O === 9 ? 0.3 : 1
              }}
            >+</button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div style={{
          width: '100%',
          padding: '10px 16px',
          borderRadius: '12px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: '700',
          background: showFeedback ? 'rgba(46,204,113,0.18)' : 'rgba(231,76,60,0.18)',
          border: `1px solid ${showFeedback ? '#2ecc71' : '#e74c3c'}`,
          color: showFeedback ? '#a3f7c4' : '#ffb3ab',
          animation: isWrong ? 'shake 0.4s ease' : 'fadeIn 0.3s ease'
        }}>
          {feedbackMsg}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleReset}
          disabled={showFeedback}
          style={{
            padding: '12px 22px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.06)', color: '#e0e0ff', fontSize: '14px',
            fontWeight: '700', cursor: showFeedback ? 'not-allowed' : 'pointer'
          }}
        >
          ↺ Clear Crates
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={showFeedback}
          style={{
            padding: '12px 34px',
            borderRadius: '12px',
            border: 'none',
            background: showFeedback ? '#2ecc71' : 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            color: '#fff',
            fontSize: '16px',
            fontWeight: '800',
            cursor: showFeedback ? 'default' : 'pointer',
            boxShadow: '0 6px 20px rgba(29,78,216,0.35)'
          }}
        >
          {showFeedback ? '✓ Shipment Verified!' : '📦 Verify Packed Books'}
        </button>
      </div>
    </div>
  );
}
