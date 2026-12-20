import { useEffect, useState } from 'react';
import type { SubjectId } from '../../../app/types';
import { getActivityCount, getTotalActivityCount } from '../../../curriculum/activities';
import { levelLabelKey, normalizeLevel } from '../../../curriculum/levels';
import { getSubjectsForLevel } from '../../../curriculum/subjects';
import { useLearnI18n } from '../../../context/LearnI18nContext';
import {
  DEFAULT_DAILY_GOAL,
  DEFAULT_SESSION_LENGTH,
  DAILY_LIMIT_OPTIONS,
  getEnabledSubjects,
  getLearnPreferences,
  MAX_DAILY_GOAL,
  SESSION_LENGTH_OPTIONS,
  SUBJECT_SCHEMA_VERSION,
} from '../../../storage/preferences';
import type { DifficultyMode, LearnPreferences, LearnStore } from '../../../storage/types';

interface LearningSetupPanelProps {
  store: LearnStore;
  onUpdatePreferences: (preferences: Partial<LearnPreferences>) => void;
}

export function LearningSetupPanel({ store, onUpdatePreferences }: LearningSetupPanelProps) {
  const { tUi, tUiDigits, tSubject } = useLearnI18n();
  const level = normalizeLevel(store.profile?.ageGroup);
  const levelLabel = tUi(levelLabelKey(level));
  const levelSubjects = getSubjectsForLevel(level);
  const current = getLearnPreferences(store);
  const [sessionLength, setSessionLength] = useState(current.sessionLength ?? DEFAULT_SESSION_LENGTH);
  const [dailyGoal, setDailyGoal] = useState(current.dailyGoal ?? DEFAULT_DAILY_GOAL);
  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>(current.difficultyMode ?? 'adaptive');
  const [dailyLimitMinutes, setDailyLimitMinutes] = useState(current.dailyLimitMinutes ?? 0);
  const [enabledSubjects, setEnabledSubjects] = useState<SubjectId[]>(getEnabledSubjects(store));
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const prefs = getLearnPreferences(store);
    setSessionLength(prefs.sessionLength ?? DEFAULT_SESSION_LENGTH);
    setDailyGoal(prefs.dailyGoal ?? DEFAULT_DAILY_GOAL);
    setDifficultyMode(prefs.difficultyMode ?? 'adaptive');
    setDailyLimitMinutes(prefs.dailyLimitMinutes ?? 0);
    setEnabledSubjects(getEnabledSubjects(store));
    setSaveMessage('');
  }, [store.profile?.id, store.preferences, levelSubjects]);

  function toggleSubject(subjectId: SubjectId) {
    setEnabledSubjects((currentSubjects) => {
      if (currentSubjects.includes(subjectId)) {
        if (currentSubjects.length <= 1) return currentSubjects;
        return currentSubjects.filter((id) => id !== subjectId);
      }
      return [...currentSubjects, subjectId];
    });
    setSaveMessage('');
  }

  function save() {
    onUpdatePreferences({
      sessionLength,
      dailyGoal: Math.max(1, Math.min(MAX_DAILY_GOAL, Math.trunc(dailyGoal))),
      difficultyMode,
      dailyLimitMinutes,
      enabledSubjects,
      subjectSchemaVersion: SUBJECT_SCHEMA_VERSION,
    });
    setSaveMessage(tUi('parent.saved'));
  }

  return (
    <div className="learn-panel-section">
      <h2 className="learn-section-title">{tUi('parent.manage.learning')}</h2>

      <div className="learn-dashboard-card learn-form-stack">
        <h3 className="learn-dashboard-heading">{tUi('parent.learning.roundGoal')}</h3>

        <label className="learn-field" htmlFor="learning-session-length">
          <span className="learn-field-label">{tUi('parent.learning.sessionLength')}</span>
          <select
            id="learning-session-length"
            className="learn-text-input"
            value={sessionLength}
            onChange={(event) => {
              setSessionLength(Number(event.target.value));
              setSaveMessage('');
            }}
          >
            {SESSION_LENGTH_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {tUi('parent.learning.sessionOption', { count: size })}
              </option>
            ))}
          </select>
        </label>

        <label className="learn-field" htmlFor="learning-daily-goal">
          <span className="learn-field-label">{tUi('parent.learning.dailyGoal')}</span>
          <input
            id="learning-daily-goal"
            className="learn-text-input"
            type="number"
            min={1}
            max={MAX_DAILY_GOAL}
            value={dailyGoal}
            onChange={(event) => {
              setDailyGoal(Number(event.target.value));
              setSaveMessage('');
            }}
          />
        </label>

        <label className="learn-field" htmlFor="learning-difficulty">
          <span className="learn-field-label">{tUi('parent.learning.difficulty')}</span>
          <select
            id="learning-difficulty"
            className="learn-text-input"
            value={difficultyMode}
            onChange={(event) => {
              setDifficultyMode(event.target.value as DifficultyMode);
              setSaveMessage('');
            }}
          >
            <option value="adaptive">{tUi('parent.learning.difficultyAdaptive')}</option>
            <option value="easier">{tUi('parent.learning.difficultyEasier')}</option>
            <option value="harder">{tUi('parent.learning.difficultyHarder')}</option>
          </select>
        </label>

        <label className="learn-field" htmlFor="learning-time-limit">
          <span className="learn-field-label">{tUi('parent.learning.dailyLimit')}</span>
          <select
            id="learning-time-limit"
            className="learn-text-input"
            value={dailyLimitMinutes}
            onChange={(event) => {
              setDailyLimitMinutes(Number(event.target.value));
              setSaveMessage('');
            }}
          >
            {DAILY_LIMIT_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes === 0 ? tUi('parent.learning.limitOff') : tUi('parent.learning.limitMinutes', { count: minutes })}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="learn-dashboard-card">
        <div className="learn-subjects-header">
          <h3 className="learn-dashboard-heading">{tUi('parent.learning.subjects')}</h3>
          <span className="learn-level-pill">{levelLabel}</span>
        </div>
        <p className="learn-subtitle">
          {tUiDigits('parent.subjectsSummary', {
            count: getTotalActivityCount(level),
            level: levelLabel,
          })}
        </p>
        <table className="learn-data-table learn-subject-table">
          <thead>
            <tr>
              <th>{tUi('parent.subject')}</th>
              <th className="is-num">{tUi('parent.learning.activityColumn')}</th>
              <th className="is-check">{tUi('parent.learning.show')}</th>
            </tr>
          </thead>
          <tbody>
            {levelSubjects.map((subject) => {
              const enabled = enabledSubjects.includes(subject.id);
              return (
                <tr key={subject.id}>
                  <td>{subject.emoji} {tSubject(subject.id)}</td>
                  <td className="is-num">{getActivityCount(level, subject.id)}</td>
                  <td className="is-check">
                    <input
                      type="checkbox"
                      checked={enabled}
                      aria-label={tUi('parent.learning.showSubject', { subject: tSubject(subject.id) })}
                      onChange={() => toggleSubject(subject.id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button type="button" className="learn-btn" onClick={save}>
        {tUi('parent.learning.save')}
      </button>
      {saveMessage ? <p className="learn-subtitle" role="status">{saveMessage}</p> : null}
    </div>
  );
}
