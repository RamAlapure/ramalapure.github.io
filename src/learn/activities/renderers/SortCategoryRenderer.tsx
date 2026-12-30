import { useState } from 'react';
import type { Activity } from '../../app/types';
import type { OnActivityComplete } from '../../progress/activity-completion';
import { useLearnI18n } from '../../context/LearnI18nContext';
import { ActivityFeedback } from '../ActivityFeedback';
import { completeWithFeedback } from '../complete-with-feedback';

interface SortCategoryRendererProps {
  activity: Activity & { type: 'SORT_CATEGORY' };
  onComplete: OnActivityComplete;
}

export function SortCategoryRenderer({ activity, onComplete }: SortCategoryRendererProps) {
  const { tUi } = useLearnI18n();
  const { categories, items } = activity.content;
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [answered, setAnswered] = useState(false);
  const allAssigned = Object.keys(assignments).length === items.length;
  const correct = answered && items.every((item) => assignments[item.id] === item.categoryId);

  function handleItem(itemId: string) {
    if (answered) return;
    setSelectedItemId((current) => current === itemId ? null : itemId);
  }

  function handleCategory(categoryId: string) {
    if (!selectedItemId || answered) return;
    const next = { ...assignments, [selectedItemId]: categoryId };
    setAssignments(next);
    setSelectedItemId(null);
  }

  function checkAssignments() {
    if (answered || !allAssigned || selectedItemId) return;
    const isCorrect = items.every((item) => assignments[item.id] === item.categoryId);
    setAnswered(true);
    completeWithFeedback(isCorrect, onComplete);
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
          const stateClass = answered && assigned
            ? assignments[item.id] === item.categoryId ? 'is-correct' : 'is-wrong'
            : item.id === selectedItemId ? 'is-selected' : '';
          return (
            <button
              key={item.id}
              type="button"
              className={`learn-image-choice ${stateClass}`.trim()}
              aria-pressed={item.id === selectedItemId}
              onClick={() => handleItem(item.id)}
              disabled={answered}
            >
              <span className="learn-image-choice-symbol" aria-hidden="true">{item.image}</span>
              <span className="learn-image-choice-label">{item.label}</span>
              {assigned ? (
                <span className="learn-sort-assignment">
                  {categories.find((category) => category.id === assigned)?.label}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="learn-actions">
        <button
          type="button"
          className="learn-btn"
          onClick={checkAssignments}
          disabled={answered || !allAssigned || Boolean(selectedItemId)}
        >
          {tUi('games.check')}
        </button>
      </div>
      <ActivityFeedback answered={answered} correct={correct} />
    </>
  );
}
