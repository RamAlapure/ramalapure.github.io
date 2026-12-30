import type { Activity, PlaceValuePlace, PlaceValueQuestion } from '../app/types';

export const PLACE_VALUE_PLACES: readonly PlaceValuePlace[] = [
  'thousands',
  'hundreds',
  'tens',
  'ones',
];

const PLACE_VALUE_POWERS: Record<PlaceValuePlace, number> = {
  ones: 0,
  tens: 1,
  hundreds: 2,
  thousands: 3,
};

export interface PlaceValueQuestionDetails {
  columns: Array<{ place: PlaceValuePlace; digit: number }>;
  targetIndex: number;
  value: number;
}

export function getPlaceValueQuestionDetails(
  question: PlaceValueQuestion,
): PlaceValueQuestionDetails {
  if (
    !Number.isSafeInteger(question.number) ||
    question.number <= 0 ||
    !Number.isInteger(question.digit) ||
    question.digit < 0 ||
    question.digit > 9
  ) {
    throw new Error('Place-value questions require a positive whole number and a digit from 0 to 9.');
  }

  const digits = String(question.number).split('').map(Number);
  if (digits.length > PLACE_VALUE_PLACES.length) {
    throw new Error('Place-value question numbers can have at most four digits.');
  }

  const columns = digits.map((digit, index) => ({
    place: PLACE_VALUE_PLACES[PLACE_VALUE_PLACES.length - digits.length + index]!,
    digit,
  }));
  const targetIndex = columns.findIndex(({ place }) => place === question.place);
  if (targetIndex < 0 || columns[targetIndex]?.digit !== question.digit) {
    throw new Error('The place-value question digit does not match the specified place.');
  }

  return {
    columns,
    targetIndex,
    value: question.digit * (10 ** PLACE_VALUE_POWERS[question.place]),
  };
}

export function getPlaceValuePlaceForAnswer(
  digit: number,
  value: number,
): PlaceValuePlace | undefined {
  if (!Number.isInteger(digit) || digit <= 0 || !Number.isSafeInteger(value)) return undefined;
  return PLACE_VALUE_PLACES.find(
    (place) => digit * (10 ** PLACE_VALUE_POWERS[place]) === value,
  );
}

export function firstPlaceValueQuestionId(session: readonly Activity[]): string | undefined {
  return session.find(
    (activity) =>
      activity.type === 'MULTIPLE_CHOICE' &&
      activity.content.placeValueQuestion !== undefined,
  )?.id;
}
