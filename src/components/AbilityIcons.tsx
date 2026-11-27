import React from 'react';
import { AbilityId } from '../game/types';

export const HeartPipIcon: React.FC<{ state: 'full' | 'empty' }> = ({ state }) => (
  <svg viewBox="0 0 16 16" className="w-5 h-5 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
    <path
      d="M2 4h4v1h4V4h4v4h-1v2h-2v2H9v2H7v-2H5v-2H3V8H2V4z"
      fill="#1c1410"
    />
    {state === 'full' ? (
      <>
        <path d="M3 5h3v1h4V5h3v3h-1v2h-2v2H9v1H7v-1H5v-2H4V8H3V5z" fill="#dc2626" />
        <rect x="4" y="6" width="2" height="2" fill="#fca5a5" />
      </>
    ) : (
      <path d="M3 5h3v1h4V5h3v3h-1v2h-2v2H9v1H7v-1H5v-2H4V8H3V5z" fill="#44403c" />
    )}
  </svg>
);

export const GomuFruitIcon: React.FC<{ active?: boolean }> = ({ active = true }) => (
  <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
    {/* Curly green stem */}
    <rect x="11" y="2" width="2" height="4" fill="#16a34a" />
    <rect x="13" y="2" width="3" height="2" fill="#22c55e" />
    {/* Dark outline */}
    <rect x="5" y="7" width="14" height="12" fill="#2e1065" />
    <rect x="7" y="5" width="10" height="16" fill="#2e1065" />
    {/* Purple body */}
    <rect x="6" y="8" width="12" height="10" fill={active ? '#9333ea' : '#6b7280'} />
    <rect x="8" y="6" width="8" height="14" fill={active ? '#9333ea' : '#6b7280'} />
    {/* Highlight */}
    <rect x="7" y="8" width="4" height="3" fill={active ? '#c084fc' : '#9ca3af'} />
    {/* Swirls */}
    <rect x="8" y="13" width="3" height="1" fill="#4c1d95" />
    <rect x="8" y="14" width="1" height="2" fill="#4c1d95" />
    <rect x="13" y="10" width="3" height="1" fill="#4c1d95" />
    <rect x="15" y="11" width="1" height="2" fill="#4c1d95" />
  </svg>
);

export const AbilitySvgIcon: React.FC<{ id: AbilityId }> = ({ id }) => {
  switch (id) {
    case 'punch':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="9" width="6" height="6" fill="#1c1410" />
          <rect x="5" y="10" width="5" height="4" fill="#d97706" />
          <rect x="10" y="7" width="9" height="10" fill="#1c1410" />
          <rect x="11" y="8" width="7" height="8" fill="#f7c59f" />
          <rect x="12" y="9" width="3" height="2" fill="#fde6cf" />
        </svg>
      );
    case 'pistol':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          {/* Long stretched arm */}
          <rect x="2" y="10" width="12" height="4" fill="#1c1410" />
          <rect x="2" y="11" width="12" height="2" fill="#f7c59f" />
          {/* Big fist */}
          <rect x="13" y="7" width="9" height="10" fill="#1c1410" />
          <rect x="14" y="8" width="7" height="8" fill="#f7c59f" />
          <rect x="15" y="9" width="3" height="2" fill="#fde6cf" />
          <rect x="18" y="9" width="1" height="6" fill="#dc2626" />
        </svg>
      );
    case 'gatling':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="4" width="10" height="5" fill="#1c1410" />
          <rect x="4" y="5" width="8" height="3" fill="#fb923c" />
          <rect x="9" y="10" width="12" height="5" fill="#1c1410" />
          <rect x="10" y="11" width="10" height="3" fill="#f7c59f" />
          <rect x="5" y="16" width="11" height="5" fill="#1c1410" />
          <rect x="6" y="17" width="9" height="3" fill="#fde047" />
        </svg>
      );
    case 'bazooka':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="5" width="9" height="6" fill="#1c1410" />
          <rect x="4" y="6" width="7" height="4" fill="#f7c59f" />
          <rect x="3" y="13" width="9" height="6" fill="#1c1410" />
          <rect x="4" y="14" width="7" height="4" fill="#f7c59f" />
          {/* Impact burst */}
          <rect x="13" y="6" width="8" height="12" fill="#b91c1c" />
          <rect x="15" y="8" width="4" height="8" fill="#fde047" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          {/* Stretched diagonal grapple */}
          <path d="M3 19L16 6" stroke="#1c1410" strokeWidth="5" />
          <path d="M3 19L16 6" stroke="#f7c59f" strokeWidth="2.5" />
          <rect x="14" y="3" width="7" height="7" fill="#1c1410" />
          <rect x="15" y="4" width="5" height="5" fill="#c084fc" />
          <rect x="16" y="5" width="2" height="2" fill="#fde047" />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" fill="#1c1410" />
          <rect x="6" y="3" width="12" height="18" fill="#1c1410" />
          <rect x="5" y="5" width="14" height="14" fill="#f7c59f" />
          <rect x="7" y="4" width="10" height="16" fill="#f7c59f" />
          <rect x="8" y="6" width="4" height="4" fill="#fde6cf" />
          <rect x="5" y="9" width="2" height="6" fill="#dc2626" />
          <rect x="17" y="9" width="2" height="6" fill="#dc2626" />
        </svg>
      );
    case 'gear2':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
          {/* Rising steam puffs */}
          <rect x="5" y="3" width="3" height="3" fill="#ffffff" />
          <rect x="14" y="2" width="4" height="3" fill="#ffe4e6" />
          <rect x="17" y="6" width="3" height="2" fill="#ffffff" />
          {/* Crimson aura outline + steaming pink fist */}
          <rect x="5" y="10" width="5" height="6" fill="#0f1722" />
          <rect x="6" y="11" width="4" height="4" fill="#e11d48" />
          <rect x="9" y="8" width="10" height="10" fill="#0f1722" />
          <rect x="10" y="9" width="8" height="8" fill="#fda4af" />
          <rect x="11" y="10" width="4" height="2" fill="#ffe4e6" />
          <rect x="12" y="14" width="5" height="2" fill="#fb7185" />
          {/* Speed burst sparks */}
          <rect x="3" y="17" width="3" height="2" fill="#fde047" />
          <rect x="19" y="15" width="3" height="2" fill="#fde047" />
        </svg>
      );
  }
};
