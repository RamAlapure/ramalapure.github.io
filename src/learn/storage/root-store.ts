import type { LevelId } from '../curriculum/levels';
import { normalizeLevel } from '../curriculum/levels';
import { canonicalSubjectId, type SubjectId } from '../curriculum/subjects';
import type { LearnLanguage } from '../i18n/types';
import { skillKey } from '../progress/mastery';
import { normalizeBadgeKeys } from '../rewards/badges';
import { normalizeActivityResult } from './attempt-metadata';
import type {
  ActivityResult,
  ChildProfile,
  LearnPreferences,
  LearnRewards,
  LearnSessions,
  LearnSettings,
  LearnStore,
  SkillRecord,
} from './types';
import {
  defaultLearnPreferences,
  migrateLearnPreferences,
  SUBJECT_SCHEMA_VERSION,
} from './preferences';
import { normalizeLearnerAvatar, type LearnerAvatar } from './profile-avatar';

export type AgeGroup = LevelId;

export interface ProfileData {
  profile: ChildProfile;
  conceptLessonsViewed?: string[];
  activityResults: ActivityResult[];
  skills: Record<string, SkillRecord>;
  rewards: LearnRewards;
  sessions: LearnSessions;
  preferences: LearnPreferences;
}

export interface LearnRootStore {
  activeProfileId: string;
  settings: LearnSettings;
  profiles: Record<string, ProfileData>;
}

const ROOT_KEY = 'learn-store-v3';
const LEGACY_V2_KEY = 'learn-store-v2';

export const MAX_PROFILES = 6;
export const DEFAULT_LEARNER_NAME = 'Learner';

let lastStorageWriteError: string | null = null;

export function getLastStorageWriteError(): string | null {
  return lastStorageWriteError;
}

export function clearLastStorageWriteError(): void {
  lastStorageWriteError = null;
}

export function profileNeedsName(name?: string): boolean {
  const trimmed = (name ?? '').trim();
  return trimmed.length === 0 || trimmed === DEFAULT_LEARNER_NAME;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `learner-${Date.now()}`;
}

export function emptyProfileData(
  name = 'Learner',
  ageGroup: AgeGroup = 'nursery',
  avatar?: LearnerAvatar,
  language: LearnLanguage = 'en',
): ProfileData {
  const id = createId();
  return {
    profile: {
      id,
      name,
      ageGroup,
      avatar,
      language,
      createdAt: new Date().toISOString(),
    },
    conceptLessonsViewed: [],
    activityResults: [],
    skills: {},
    rewards: {
      points: 0,
      totalStars: 0,
      badges: [],
      dailyStreak: 0,
    },
    sessions: {
      sessionsCompleted: 0,
      bySubject: {},
    },
    preferences: defaultLearnPreferences(ageGroup),
  };
}

export function emptyRootStore(): LearnRootStore {
  const profile = emptyProfileData();
  return {
    activeProfileId: profile.profile.id,
    settings: {
      soundEnabled: true,
      slowSpeech: false,
      highContrast: false,
      language: 'en',
    },
    profiles: {
      [profile.profile.id]: profile,
    },
  };
}

function isOldBySubjectFormat(
  bySubject: Record<string, unknown> | undefined,
): bySubject is Partial<Record<SubjectId, number>> {
  if (!bySubject) return false;
  return Object.values(bySubject).some((value) => typeof value === 'number');
}

function normalizeBySubject(
  bySubject: Record<string, unknown> | undefined,
): LearnSessions['bySubject'] {
  if (!bySubject || Object.keys(bySubject).length === 0) return {};

  if (isOldBySubjectFormat(bySubject)) {
    const subjects: Partial<Record<SubjectId, number>> = {};
    for (const [subjectId, count] of Object.entries(bySubject)) {
      if (typeof count === 'number') {
        const canonical = canonicalSubjectId(subjectId);
        subjects[canonical] = (subjects[canonical] ?? 0) + count;
      }
    }
    return { nursery: subjects };
  }

  const normalized: LearnSessions['bySubject'] = {};
  for (const [levelKey, levelValue] of Object.entries(bySubject)) {
    if (!levelValue || typeof levelValue !== 'object') continue;
    const level = normalizeLevel(levelKey);
    const subjects: Partial<Record<SubjectId, number>> = {};
    for (const [subjectId, count] of Object.entries(levelValue as Record<string, unknown>)) {
      if (typeof count === 'number') {
        const canonical = canonicalSubjectId(subjectId);
        subjects[canonical] = (subjects[canonical] ?? 0) + count;
      }
    }
    normalized[level] = subjects;
  }
  return normalized;
}

function normalizeSkills(skills: Record<string, SkillRecord> | undefined): Record<string, SkillRecord> {
  if (!skills) return {};
  const next: Record<string, SkillRecord> = {};
  for (const record of Object.values(skills)) {
    if (
      !record ||
      typeof record.skill !== 'string' ||
      record.skill.length === 0 ||
      typeof record.attempts !== 'number' ||
      typeof record.correct !== 'number'
    ) {
      continue;
    }
    const subjectId = canonicalSubjectId(record.subjectId, record.skill);
    const key = skillKey(subjectId, record.skill);
    const existing = next[key];
    if (existing) {
      next[key] = {
        ...existing,
        correct: existing.correct + record.correct,
        attempts: existing.attempts + record.attempts,
        lastPracticedAt: record.lastPracticedAt ?? existing.lastPracticedAt,
        firstAttemptCorrect:
          (existing.firstAttemptCorrect ?? 0) + (record.firstAttemptCorrect ?? 0),
        maxDifficulty: Math.max(existing.maxDifficulty ?? 0, record.maxDifficulty ?? 0),
      };
      continue;
    }
    next[key] = {
      ...record,
      subjectId,
      firstAttemptCorrect: record.firstAttemptCorrect ?? 0,
      maxDifficulty: record.maxDifficulty,
    };
  }
  return next;
}

function normalizeActivityResults(
  results: ActivityResult[] | undefined,
  profileLevel: LevelId,
): ActivityResult[] {
  if (!Array.isArray(results)) return [];
  return results.map((result) =>
    normalizeActivityResult(
      {
        ...result,
        subjectId: canonicalSubjectId(result.subjectId, result.skill),
      },
      profileLevel,
    ),
  );
}

function normalizeProfileData(parsed: Partial<ProfileData>, fallbackName: string): ProfileData {
  const base = emptyProfileData(fallbackName);
  const profile = parsed.profile ?? base.profile;
  return {
    profile: {
      ...profile,
      ageGroup: normalizeLevel(profile.ageGroup),
      avatar: normalizeLearnerAvatar(profile.avatar),
      language: profile.language,
    },
    conceptLessonsViewed: Array.isArray(parsed.conceptLessonsViewed)
      ? [...new Set(parsed.conceptLessonsViewed.filter((id): id is string => typeof id === 'string'))]
      : [],
    activityResults: normalizeActivityResults(parsed.activityResults, normalizeLevel(profile.ageGroup)),
    skills: normalizeSkills(parsed.skills),
    rewards: {
      points: parsed.rewards?.points ?? 0,
      totalStars: parsed.rewards?.totalStars ?? 0,
      badges: normalizeBadgeKeys(parsed.rewards?.badges),
      dailyStreak: parsed.rewards?.dailyStreak ?? 0,
      lastPlayedDate: parsed.rewards?.lastPlayedDate,
    },
    sessions: {
      sessionsCompleted: parsed.sessions?.sessionsCompleted ?? 0,
      bySubject: normalizeBySubject(parsed.sessions?.bySubject as Record<string, unknown>),
      lastSubject: parsed.sessions?.lastSubject
        ? canonicalSubjectId(parsed.sessions.lastSubject)
        : undefined,
    },
    preferences: migrateLearnPreferences(
      parsed.preferences ?? {},
      normalizeLevel(profile.ageGroup),
    ),
  };
}

function migrateV2Store(parsed: Partial<LearnStore>): LearnRootStore {
  const profileId = parsed.profile?.id ?? createId();
  const profileData = normalizeProfileData(
    {
      profile: parsed.profile
        ? {
            ...parsed.profile,
            id: profileId,
            ageGroup: normalizeLevel(parsed.profile.ageGroup),
          }
        : undefined,
      activityResults: parsed.activityResults,
      skills: parsed.skills,
      rewards: parsed.rewards,
      sessions: parsed.sessions,
      preferences: parsed.preferences,
    },
    parsed.profile?.name ?? 'Learner',
  );

  return {
    activeProfileId: profileId,
    settings: {
      soundEnabled: parsed.settings?.soundEnabled ?? true,
      slowSpeech: parsed.settings?.slowSpeech ?? false,
      highContrast: parsed.settings?.highContrast ?? false,
      language: parsed.settings?.language ?? 'en',
      parentPin: parsed.settings?.parentPin,
    },
    profiles: {
      [profileId]: profileData,
    },
  };
}

function normalizeRoot(parsed: Partial<LearnRootStore>): LearnRootStore {
  const base = emptyRootStore();
  const profiles: Record<string, ProfileData> = {};

  for (const [id, data] of Object.entries(parsed.profiles ?? {})) {
    profiles[id] = normalizeProfileData(data, data?.profile?.name ?? 'Learner');
  }

  if (Object.keys(profiles).length === 0) {
    return base;
  }

  const activeProfileId =
    parsed.activeProfileId && profiles[parsed.activeProfileId]
      ? parsed.activeProfileId
      : Object.keys(profiles)[0];

  return {
    activeProfileId,
    settings: {
      soundEnabled: parsed.settings?.soundEnabled ?? true,
      slowSpeech: parsed.settings?.slowSpeech ?? false,
      highContrast: parsed.settings?.highContrast ?? false,
      language: parsed.settings?.language ?? 'en',
      parentPin: parsed.settings?.parentPin,
    },
    profiles,
  };
}

export function profileToLearnStore(root: LearnRootStore, profileId = root.activeProfileId): LearnStore {
  const profileData = root.profiles[profileId] ?? root.profiles[root.activeProfileId];
  if (!profileData) {
    return {
      ...emptyProfileData(),
      preferences: defaultLearnPreferences(),
      settings: root.settings,
    };
  }
  return {
    ...profileData,
    preferences: migrateLearnPreferences(
      profileData.preferences ?? {},
      normalizeLevel(profileData.profile.ageGroup),
    ),
    settings: root.settings,
  };
}

export function readRootStore(): LearnRootStore {
  try {
    const rawV3 = localStorage.getItem(ROOT_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<LearnRootStore>;
      const normalized = normalizeRoot(parsed);
      const needsSubjectMigration = Object.entries(normalized.profiles).some(([id, data]) => {
        const rawVersion = parsed.profiles?.[id]?.preferences?.subjectSchemaVersion ?? 0;
        const nextVersion = data.preferences.subjectSchemaVersion ?? 0;
        return rawVersion < SUBJECT_SCHEMA_VERSION && nextVersion >= SUBJECT_SCHEMA_VERSION;
      });
      if (needsSubjectMigration) {
        writeRootStore(normalized);
      }
      return normalized;
    }

    const rawV2 = localStorage.getItem(LEGACY_V2_KEY);
    if (rawV2) {
      const migrated = migrateV2Store(JSON.parse(rawV2) as Partial<LearnStore>);
      writeRootStore(migrated);
      return migrated;
    }

    return writeRootStore(emptyRootStore());
  } catch {
    return emptyRootStore();
  }
}

export function writeRootStore(root: LearnRootStore): LearnRootStore {
  const normalized = normalizeRoot(root);
  try {
    localStorage.setItem(ROOT_KEY, JSON.stringify(normalized));
    lastStorageWriteError = null;
  } catch (error) {
    lastStorageWriteError =
      error instanceof DOMException && error.name === 'QuotaExceededError'
        ? 'quota'
        : 'unavailable';
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('learn-storage-write'));
  }

  return normalized;
}

export function profileCount(root: LearnRootStore): number {
  return Object.keys(root.profiles).length;
}

export function hasDuplicateProfileName(
  root: LearnRootStore,
  name: string,
  excludeProfileId?: string,
): boolean {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return false;
  return Object.values(root.profiles).some(
    (entry) =>
      entry.profile.id !== excludeProfileId &&
      entry.profile.name.trim().toLowerCase() === normalized,
  );
}

export function updateActiveProfile(
  root: LearnRootStore,
  updater: (profile: ProfileData) => ProfileData,
): LearnRootStore {
  const activeId = root.activeProfileId;
  const current = root.profiles[activeId];
  if (!current) return root;

  return writeRootStore({
    ...root,
    profiles: {
      ...root.profiles,
      [activeId]: updater(current),
    },
  });
}

export function listProfiles(root: LearnRootStore): ChildProfile[] {
  return Object.values(root.profiles).map((entry) => entry.profile);
}

export function switchProfile(root: LearnRootStore, profileId: string): LearnRootStore {
  if (!root.profiles[profileId]) return root;
  return writeRootStore({ ...root, activeProfileId: profileId });
}

export function createProfile(
  root: LearnRootStore,
  name: string,
  ageGroup: AgeGroup,
  avatar: LearnerAvatar = 'boy',
): LearnRootStore {
  if (profileCount(root) >= MAX_PROFILES) return root;
  const trimmed = name.trim() || 'Learner';
  const profile = emptyProfileData(
    trimmed,
    ageGroup,
    avatar,
    root.settings.language ?? 'en',
  );
  return writeRootStore({
    ...root,
    activeProfileId: profile.profile.id,
    profiles: {
      ...root.profiles,
      [profile.profile.id]: profile,
    },
  });
}

export function updateProfileSettings(
  root: LearnRootStore,
  settings: Partial<LearnSettings>,
): LearnRootStore {
  const { language, ...rest } = settings;
  const nextRoot: LearnRootStore = {
    ...root,
    settings: {
      ...root.settings,
      ...rest,
      ...(language ? { language } : {}),
    },
  };

  if (language) {
    const activeId = root.activeProfileId;
    const active = root.profiles[activeId];
    if (active) {
      nextRoot.profiles = {
        ...root.profiles,
        [activeId]: {
          ...active,
          profile: { ...active.profile, language },
        },
      };
    }
  }

  return writeRootStore(nextRoot);
}

export function resetProfileData(root: LearnRootStore, profileId: string): LearnRootStore {
  const current = root.profiles[profileId];
  if (!current) return root;

  const reset = emptyProfileData(
    current.profile.name,
    normalizeLevel(current.profile.ageGroup),
    current.profile.avatar,
    current.profile.language ?? root.settings.language ?? 'en',
  );

  return writeRootStore({
    ...root,
    profiles: {
      ...root.profiles,
      [profileId]: {
        ...reset,
        profile: {
          ...reset.profile,
          id: profileId,
          name: current.profile.name,
          createdAt: current.profile.createdAt,
        },
      },
    },
  });
}

export function resetAllProfiles(): LearnRootStore {
  return writeRootStore(emptyRootStore());
}

export function deleteProfile(root: LearnRootStore, profileId: string): LearnRootStore {
  const profileIds = Object.keys(root.profiles);
  if (profileIds.length <= 1 || !root.profiles[profileId]) {
    return root;
  }

  const { [profileId]: _removed, ...remainingProfiles } = root.profiles;
  const nextActiveId =
    root.activeProfileId === profileId
      ? profileIds.find((id) => id !== profileId) ?? profileIds[0]
      : root.activeProfileId;

  return writeRootStore({
    ...root,
    activeProfileId: nextActiveId,
    profiles: remainingProfiles,
  });
}
