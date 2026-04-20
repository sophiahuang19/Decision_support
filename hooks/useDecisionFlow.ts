'use client';

import { useReducer, useCallback, useState } from 'react';
import type { FlowState, FactorCard, SynthesisResult } from '@/lib/types';
import { decomposeDecision } from '@/actions/decompose';
import { synthesizeDecision } from '@/actions/synthesize';
import { logFinalChoice } from '@/actions/decisions';

type Action =
  | { type: 'START_SUBMIT' }
  | { type: 'CARDS_READY'; decisionId: string; cards: FactorCard[] }
  | { type: 'SWIPE_RIGHT'; label: string }
  | { type: 'SWIPE_LEFT'; label: string }
  | { type: 'START_SYNTHESIS' }
  | { type: 'SYNTHESIS_READY'; synthesis: SynthesisResult }
  | { type: 'LOGGED' }
  | { type: 'RESET' };

function reducer(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case 'START_SUBMIT':
      return { phase: 'submitting_decision' };
    case 'CARDS_READY':
      return { phase: 'swiping', decisionId: action.decisionId, cards: action.cards, swipedRight: [], swipedLeft: [] };
    case 'SWIPE_RIGHT':
      if (state.phase !== 'swiping') return state;
      return { ...state, swipedRight: [...state.swipedRight, action.label] };
    case 'SWIPE_LEFT':
      if (state.phase !== 'swiping') return state;
      return { ...state, swipedLeft: [...state.swipedLeft, action.label] };
    case 'START_SYNTHESIS':
      if (state.phase !== 'swiping') return state;
      return { phase: 'synthesizing', decisionId: state.decisionId };
    case 'SYNTHESIS_READY':
      if (state.phase !== 'synthesizing') return state;
      return { phase: 'synthesis_ready', decisionId: state.decisionId, synthesis: action.synthesis };
    case 'LOGGED':
      if (state.phase !== 'synthesis_ready') return state;
      return { phase: 'logged', decisionId: state.decisionId };
    case 'RESET':
      return { phase: 'idle' };
    default:
      return state;
  }
}

export function useDecisionFlow() {
  const [state, dispatch] = useReducer(reducer, { phase: 'idle' });
  const [error, setError] = useState<string | null>(null);

  const startDecision = useCallback(async (rawInput: string) => {
    setError(null);
    dispatch({ type: 'START_SUBMIT' });
    try {
      const result = await decomposeDecision(rawInput);
      if (result.error || !result.decisionId) {
        setError(result.error ?? 'Something went wrong. Please try again.');
        dispatch({ type: 'RESET' });
        return;
      }
      dispatch({ type: 'CARDS_READY', decisionId: result.decisionId, cards: result.cards });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
      dispatch({ type: 'RESET' });
    }
  }, []);

  const swipeCard = useCallback(
    async (label: string, direction: 'right' | 'left', remainingCount: number) => {
      if (state.phase !== 'swiping') return;
      if (direction === 'right') dispatch({ type: 'SWIPE_RIGHT', label });
      else dispatch({ type: 'SWIPE_LEFT', label });

      if (remainingCount === 1) {
        // Last card — synthesize
        const swipedRight = direction === 'right'
          ? [...state.swipedRight, label]
          : state.swipedRight;
        const swipedLeft = direction === 'left'
          ? [...state.swipedLeft, label]
          : state.swipedLeft;

        dispatch({ type: 'START_SYNTHESIS' });
        try {
          const { synthesis } = await synthesizeDecision(state.decisionId, swipedRight, swipedLeft);
          dispatch({ type: 'SYNTHESIS_READY', synthesis });
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Failed to synthesize.');
        }
      }
    },
    [state]
  );

  const logChoice = useCallback(
    async (choice: string) => {
      if (state.phase !== 'synthesis_ready') return;
      await logFinalChoice(state.decisionId, choice);
      dispatch({ type: 'LOGGED' });
    },
    [state]
  );

  const reset = useCallback(() => { dispatch({ type: 'RESET' }); setError(null); }, []);

  return { state, error, startDecision, swipeCard, logChoice, reset };
}
