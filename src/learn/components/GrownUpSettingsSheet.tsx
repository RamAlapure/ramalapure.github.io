import { useEffect, useState } from 'react';
import { applyPref, THEME_CHANGE_EVENT, type ResolvedTheme } from '@/scripts/theme.ts';
import { LEVELS, levelLabelKey, type LevelId } from '../curriculum/levels';
import { useLearnI18n } from '../context/LearnI18nContext';
import type { ProfileSummary } from '../storage/store';
import { learnerAvatarEmoji } from '../storage/profile-avatar';

interface GrownUpSettingsSheetProps {
  onOpenParentHub: () => void;
  onClose: () => void;
  profiles: ProfileSummary[];
  onSelectLearner: (profileId: string) => void;
  level?: LevelId;
  onLevelChange?: (level: LevelId) => void;
}

function readResolvedTheme(): ResolvedTheme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function GrownUpSettingsSheet({
  onOpenParentHub,
  onClose,
  profiles,
  onSelectLearner,
  level,
  onLevelChange,
}: GrownUpSettingsSheetProps) {
  const { tUi } = useLearnI18n();
  const [theme, setTheme] = useState<ResolvedTheme>(readResolvedTheme());

  useEffect(() => {
    setTheme(readResolvedTheme());

    function handleThemeChange() {
      setTheme(readResolvedTheme());
    }

    document.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);
    return () => document.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
  }, []);

  function selectTheme(next: ResolvedTheme) {
    if (next === theme) return;
    applyPref(next);
    setTheme(next);
  }

  return (
    <div
      className="learn-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={tUi('settings.grownUpTitle')}
      onClick={onClose}
    >
      <div className="learn-grownup-sheet" onClick={(event) => event.stopPropagation()}>
        <div className="learn-grownup-sheet-head">
          <h2 className="learn-section-title">{tUi('settings.grownUpTitle')}</h2>
          <button type="button" className="learn-icon-btn" aria-label={tUi('pin.cancel')} onClick={onClose}>
            ✕
          </button>
        </div>
        <p className="learn-subtitle">{tUi('settings.grownUpHint')}</p>

        {profiles.length > 1 ? (
          <div className="learn-grownup-field">
            <span className="learn-field-label">{tUi('settings.learner')}</span>
            <div className="learn-setting-chips" role="group" aria-label={tUi('settings.learner')}>
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  className={`learn-profile-chip ${profile.isActive ? 'is-active' : ''}`.trim()}
                  aria-pressed={profile.isActive}
                  disabled={profile.isActive}
                  onClick={() => {
                    onClose();
                    onSelectLearner(profile.id);
                  }}
                >
                  {learnerAvatarEmoji(profile.avatar)}{' '}
                  {profile.needsName ? tUi('profile.defaultName') : profile.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {level && onLevelChange ? (
          <div className="learn-grownup-field">
            <span className="learn-field-label">{tUi('settings.classLevel')}</span>
            <div className="learn-setting-chips" role="group" aria-label={tUi('settings.classLevel')}>
              {LEVELS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`learn-profile-chip ${level === option ? 'is-active' : ''}`.trim()}
                  aria-pressed={level === option}
                  onClick={() => onLevelChange(option)}
                >
                  {tUi(levelLabelKey(option))}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="learn-grownup-field">
          <span className="learn-field-label">{tUi('settings.theme')}</span>
          <div className="learn-setting-chips" role="group" aria-label={tUi('settings.theme')}>
            <button
              type="button"
              className={`learn-profile-chip ${theme === 'light' ? 'is-active' : ''}`.trim()}
              aria-pressed={theme === 'light'}
              onClick={() => selectTheme('light')}
            >
              ☀️ {tUi('settings.themeLight')}
            </button>
            <button
              type="button"
              className={`learn-profile-chip ${theme === 'dark' ? 'is-active' : ''}`.trim()}
              aria-pressed={theme === 'dark'}
              onClick={() => selectTheme('dark')}
            >
              🌙 {tUi('settings.themeDark')}
            </button>
          </div>
        </div>

        <button type="button" className="learn-btn learn-btn-secondary learn-grownup-parent-link" onClick={onOpenParentHub}>
          🔒 {tUi('home.openParentHub')}
        </button>
      </div>
    </div>
  );
}
