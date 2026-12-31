import type { MultiplicationQuestion } from '../app/types';

export function getMultiplicationQuestionProduct(question: MultiplicationQuestion): number {
  const { groups, itemsPerGroup } = question;
  if (
    !Number.isInteger(groups) ||
    !Number.isInteger(itemsPerGroup) ||
    groups < 1 ||
    itemsPerGroup < 1 ||
    groups > 99 ||
    itemsPerGroup > 10
  ) {
    throw new Error('Multiplication question factors must be positive integers, with groups at most 99 and items per group at most 10.');
  }
  return groups * itemsPerGroup;
}
