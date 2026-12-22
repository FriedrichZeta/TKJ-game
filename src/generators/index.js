import { bits, convert, convertQuiz } from './numbers.js'
import { broadcastQuiz, classQuiz, hostsQuiz, mask, maskQuiz, sameSubnetQuiz, subnet, workstation } from './subnet.js'

/** For the CA engine: (params, rng) => {kind, text, board?, fields, steps, hint}. */
export const problems = { bits, convert, mask, subnet, workstation }

/** For quiz questions of type "generated": (params, rng) => question fields. */
export const quizzes = {
  convert: convertQuiz, hosts: hostsQuiz, mask: maskQuiz, broadcast: broadcastQuiz, sameSubnet: sameSubnetQuiz, class: classQuiz,
}

/** Turns a generated question into a concrete one, with new numbers each time. */
export const resolveQuestion = (q, rng = Math.random) =>
  (q.type === 'generated' ? { ...q, ...quizzes[q.generator](q.params ?? {}, rng) } : q)
