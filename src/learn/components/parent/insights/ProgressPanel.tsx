import { useLearnI18n } from '../../../context/LearnI18nContext';
import { evaluatePromotion } from '../../../curriculum/promotion';
import { levelLabelKey, normalizeLevel } from '../../../curriculum/levels';
import { getSubjectMastery } from '../../../parent/analytics';
import {
  buildSkillStrandGroups,
  skillProgressEmoji,
  strandLabelKey,
  type SkillLadderItem,
} from '../../../progress/skill-ladder';
import { getBadgesForLevel, hasBadge } from '../../../rewards/badges';
import type { LearnStore } from '../../../storage/types';

interface ProgressPanelProps {
  store: LearnStore;
}

function formatLastPracticed(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return '1d';
  return `${diffDays}d`;
}

export function ProgressPanel({ store }: ProgressPanelProps) {
  const { language, tUi, tUiDigits, tBadge, tSkill, tMastery } = useLearnI18n();
  const subjectRows = getSubjectMastery(store, language);
  const level = normalizeLevel(store.profile?.ageGroup);
  const levelLabel = tUi(levelLabelKey(level));
  const strandGroups = buildSkillStrandGroups(store, level);
  const promotion = evaluatePromotion(store);
  const badges = store.rewards?.badges ?? [];
  const levelBadges = getBadgesForLevel(level);

  function skillStateLabel(item: SkillLadderItem): string {
    if (item.state === 'locked') return tUi('parent.skillState.locked');
    if (item.state === 'not-started') return tUi('parent.skillState.notStarted');
    return tMastery(item.state);
  }

  function skillDetail(item: SkillLadderItem): string {
    if (item.state === 'locked') {
      const skills = item.blockedBy.map((skillId) => tSkill(skillId)).join(', ');
      return tUi('parent.skillLockedNeeds', { skills });
    }
    if (item.attempts === 0) return tUi('parent.skillNotStartedHint');
    return tUiDigits('parent.skillProgressDetail', {
      percent: item.masteryPercent,
      attempts: item.attempts,
    });
  }

  return (
    <>
      <p className="learn-subtitle">{tUi('parent.progress.lifetimeHint')}</p>

      {promotion ? (
        <div className="learn-promotion-banner" role="status">
          <p className="learn-promotion-title">
            {tUi('parent.promotion.ready', {
              level: tUi(promotion.labelKey),
              percent: promotion.readyPercent,
            })}
          </p>
          <p className="learn-promotion-note">{tUi('parent.promotion.note')}</p>
        </div>
      ) : null}

      <div className="learn-panel-section">
        <h2 className="learn-section-title">{tUi('parent.subjectMastery')}</h2>
        <table className="learn-data-table">
          <thead>
            <tr>
              <th>{tUi('parent.subject')}</th>
              <th>{tUi('parent.mastery')}</th>
              <th>{tUi('parent.last')}</th>
            </tr>
          </thead>
          <tbody>
            {subjectRows.map((row) => (
              <tr key={row.subjectId}>
                <td>{row.emoji} {row.label}</td>
                <td>{row.starsDisplay} {row.masteryPercent}%</td>
                <td>{formatLastPracticed(row.lastPracticedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="learn-panel-section">
        <div className="learn-subjects-header">
          <h2 className="learn-section-title">{tUi('parent.progress.strandLadder')}</h2>
          <span className="learn-level-pill">{levelLabel}</span>
        </div>
        <p className="learn-subtitle">{tUi('parent.progress.strandHint')}</p>

        {strandGroups.length > 0 ? (
          <div className="learn-strand-groups">
            {strandGroups.map((group) => (
              <section key={group.strand} className="learn-strand-group">
                <div className="learn-strand-header">
                  <h3 className="learn-strand-title">{tUi(strandLabelKey(group.strand))}</h3>
                  <span className="learn-strand-summary">
                    {tUiDigits('parent.strandProgress', {
                      ready: group.readyCount,
                      total: group.totalCount,
                    })}
                  </span>
                </div>
                <ul className="learn-strand-list">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.id}
                      className={`learn-strand-skill ${skill.state === 'locked' ? 'is-locked' : ''}`.trim()}
                    >
                      <div className="learn-strand-skill-main">
                        <span className="learn-strand-skill-status" aria-hidden="true">
                          {skillProgressEmoji(skill.state)}
                        </span>
                        <div className="learn-strand-skill-copy">
                          <strong className="learn-strand-skill-name">{tSkill(skill.id)}</strong>
                          <span className="learn-strand-skill-meta">{skillDetail(skill)}</span>
                        </div>
                      </div>
                      <span className="learn-strand-skill-state">{skillStateLabel(skill)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="learn-subtitle">{tUi('skills.empty')}</p>
        )}
      </div>

      <div className="learn-panel-section">
        <h2 className="learn-section-title">{tUi('parent.badges')}</h2>
        <div className="learn-badge-grid">
          {levelBadges.map((badge) => {
            const earned = hasBadge(badges, level, badge.id);
            return (
              <div key={badge.id} className={`learn-badge-card ${earned ? '' : 'is-locked'}`.trim()}>
                <span className="learn-badge-emoji" aria-hidden="true">{badge.emoji}</span>
                <span className="learn-badge-name">{tBadge(badge.id)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
