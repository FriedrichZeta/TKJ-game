import Calculator from './Calculator.jsx'
import Crimping from './Crimping.jsx'
import DragDrop from './DragDrop.jsx'
import Quiz from './Quiz.jsx'
import Sequence from './Sequence.jsx'

/**
 * Every engine takes {config, hintsLeft, onComplete} and reports
 * onComplete({score, maxScore, mistakes, hintsUsed, timeMs}).
 * A mistake is {id, prompt, given: [], correct: [], explain}; its texts are
 * content strings, or {key, vars} for interface text, so results can switch language.
 */
export const engines = { QZ: Quiz, DD: DragDrop, SQ: Sequence, CR: Crimping, CA: Calculator }
