import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SortCategoryRendererProps {
  activity: Activity & { type: 'SORT_CATEGORY' };
  onComplete: OnActivityComplete;
}

export function SortCategoryRenderer({ activity, onComplete }: SortCategoryRendererProps) {
  const { categories, items } = activity.content;
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const answered = Object.keys(assignments).length === items.length;
  const correct = answered && items.every((item) => assignments[item.id] === item.categoryId);

  function handleItem(itemId: string) {
    if (answered || assignments[itemId]) return;
    setSelectedItemId(itemId);
  }

  function handleCategory(categoryId: string) {
    if (!selectedItemId || answered || assignments[selectedItemId]) return;
    const next = { ...assignments, [selectedItemId]: categoryId };
    setAssignments(next);
    setSelectedItemId(null);
    if (Object.keys(next).length === items.length) {
      const isCorrect = items.every((item) => next[item.id] === item.categoryId);
      completeWithFeedback(isCorrect, onComplete);
    }
  }

  return (
    <>
      <div className="learn-sort-categories">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`learn-sort-category ${selectedItemId ? 'is-active' : ''}`.trim()}
            onClick={() => handleCategory(category.id)}
            disabled={answered || !selectedItemId}
          >
            <span className="learn-sort-category-label">{category.label}</span>
          </button>
        ))}
      </div>
      <div className="learn-image-grid">
        {items.map((item) => {
          const assigned = assignments[item.id];
          const stateClass = assigned
            ? assignments[item.id] === item.categoryId
              ? answered
                ? 'is-correct'
                : ''
              : answered
                ? 'is-wrong'
                : ''
            : item.id === selectedItemId
              ? 'is-selected'
              : '';
          return (
            <button
              key={item.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-label={item.label}
              onClick={() => handleItem(item.id)}
              disabled={answered || Boolean(assigned)}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{item.image}</span>
              <span className="learn-image-choice-label">{item.label}</span>
            </button>
          );
        })}
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
