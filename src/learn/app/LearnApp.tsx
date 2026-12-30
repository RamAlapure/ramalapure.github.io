import {useEffect, useMemo, useRef, useState} from 'react';
import {ActivityScreen} from '../components/ActivityScreen';
import {firstPlaceValueQuestionId} from '../activities/place-value-question';
import {ConceptsScreen} from '../components/ConceptsScreen';
import {HomeScreen} from '../components/HomeScreen';
import {LearnErrorBoundary} from '../components/LearnErrorBoundary';
import {OfflineIndicator} from '../components/OfflineIndicator';
import {ParentPinGate} from '../components/ParentPinGate';
import {ParentScreen} from '../components/ParentScreen';
import {PwaInstallHint} from '../components/PwaInstallHint';
import {ResultScreen} from '../components/ResultScreen';
import {StorageErrorBanner} from '../components/StorageErrorBanner';
import {WelcomeScreen} from '../components/WelcomeScreen';
import {WorksheetsScreen} from '../components/WorksheetsScreen';
import {ShortGamesScreen} from '../games/ShortGamesScreen';
import {LearnAudioProvider} from '../context/LearnAudioContext';
import {LearnI18nProvider} from '../context/LearnI18nContext';
import {translateSubject, translateUi} from '../i18n/translate';
import {registerLearnPwa} from '../pwa';
import {preloadLevelActivities} from '../curriculum/activities';
import {type AdaptiveSessionPlan, buildAdaptiveSession} from '../curriculum/session';
import {type LevelId, normalizeLevel} from '../curriculum/levels';
import {getSubjectsForLevel} from '../curriculum/subjects';
import {estimateLearningMinutes} from '../parent/analytics';
import {activityCompletion, type ActivityCompletion,} from '../progress/activity-completion';
import {localDateKey} from '../storage/dates';
import type {Badge} from '../rewards/badges';
import {POINTS_PER_CORRECT} from '../rewards/constants';
import {getLearnPreferences, getSessionLength, isSubjectEnabled} from '../storage/preferences';
import {clearSessionDraft, readSessionDraft, writeSessionDraft,} from '../storage/session-draft';
import {
  addChildProfile,
  deleteChildProfile,
  emptyStore,
  getActiveProfileId,
  getChildProfiles,
  getProfileSummaries,
  profileNeedsName,
  readStore,
  recordActivityAttempt,
  recordConceptLessonViewed,
  recordSubjectSession,
  resetAll,
  resetProfile,
  setParentPin,
  switchChildProfile,
  updateChildProfile,
  updateLearnPreferences,
  updateProfileLanguage,
  updateSettings,
} from '../storage/store';
import type {LearnStore} from '../storage/types';
import type {ActivityAttemptInput} from '../storage/types';
import type {Activity, LearnScreen, SubjectId} from './types';

type ParentHubState = {
  tab: 'insights' | 'manage';
  insightsPanel: 'overview' | 'progress' | 'focus';
  managePanel: 'learners' | 'learning' | 'app' | 'privacy' | 'support';
  openAddLearner?: boolean;
};

type WorksheetReturnScreen = 'home' | 'welcome';

const WORKSHEET_RETURN_KEY = 'learn-worksheet-return';

function readWorksheetReturn(): WorksheetReturnScreen {
  if (typeof sessionStorage === 'undefined') return 'home';
  return sessionStorage.getItem(WORKSHEET_RETURN_KEY) === 'welcome' ? 'welcome' : 'home';
}

function rememberWorksheetReturn(origin: WorksheetReturnScreen) {
  sessionStorage.setItem(WORKSHEET_RETURN_KEY, origin);
}

function parseParentDeepLink(): ParentHubState | null {
  const parent = new URLSearchParams(window.location.search).get('parent');
  if (!parent) return null;

  if (parent === 'manage' || parent === 'learners') {
    return { tab: 'manage', insightsPanel: 'overview', managePanel: 'learners' };
  }
  if (parent === 'learning') {
    return { tab: 'manage', insightsPanel: 'overview', managePanel: 'learning' };
  }
  if (parent === 'privacy') {
    return { tab: 'manage', insightsPanel: 'overview', managePanel: 'privacy' };
  }
  if (parent === 'focus') {
    return { tab: 'insights', insightsPanel: 'focus', managePanel: 'learners' };
  }
  if (parent === 'progress') {
    return { tab: 'insights', insightsPanel: 'progress', managePanel: 'learners' };
  }
  return { tab: 'insights', insightsPanel: 'overview', managePanel: 'learners' };
}

export default function LearnApp() {
  const [screen, setScreen] = useState<LearnScreen | null>(null);
  const [subjectId, setSubjectId] = useState<SubjectId | null>(null);
  const [session, setSession] = useState<Activity[]>([]);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAssessed, setSessionAssessed] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [badgeUnlocked, setBadgeUnlocked] = useState<Badge | null>(null);
  const [answerStreak, setAnswerStreak] = useState(0);
  const [activityKey, setActivityKey] = useState(0);
  const [sessionPlan, setSessionPlan] = useState<AdaptiveSessionPlan | null>(null);
  const [store, setStore] = useState<LearnStore>(emptyStore);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [parentHubState, setParentHubState] = useState<ParentHubState | null>(null);
  const [parentReturnScreen, setParentReturnScreen] = useState<LearnScreen>('welcome');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [worksheetReturn, setWorksheetReturn] = useState<WorksheetReturnScreen>('home');
  const [gamesReturn, setGamesReturn] = useState<WorksheetReturnScreen>('welcome');
  const [contentReady, setContentReady] = useState(false);
  const activityStartedAt = useRef(Date.now());
  const learnerLevel = normalizeLevel(store.profile?.ageGroup);
  const levelSubjects = useMemo(
    () => getSubjectsForLevel(learnerLevel),
    [learnerLevel],
  );

  useEffect(() => {
    registerLearnPwa();
    const loaded = readStore();
    setStore(loaded);
    const openWorksheets = new URLSearchParams(window.location.search).get('worksheets') === '1';
    if (openWorksheets) {
      const url = new URL(window.location.href);
      url.searchParams.delete('worksheets');
      const nextSearch = url.searchParams.toString();
      window.history.replaceState({}, '', `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`);
      setWorksheetReturn(readWorksheetReturn());
      setScreen('worksheets');
      return;
    }

    const deepLink = parseParentDeepLink();
    if (deepLink) {
      setParentHubState(deepLink);
      const summaries = getProfileSummaries();
      const soleNamedProfile =
        summaries.length === 1 && summaries[0] && !summaries[0].needsName;
      setParentReturnScreen(soleNamedProfile ? 'home' : 'welcome');
      setScreen('parent');
      return;
    }

    const draft = readSessionDraft();
    const profileId = loaded.profile?.id;
    if (draft && profileId && draft.profileId === profileId && draft.session.length > 0) {
      setSubjectId(draft.subjectId);
      setSessionPlan(draft.sessionPlan);
      setSession(draft.session);
      setSessionIndex(draft.sessionIndex);
      setSessionCorrect(draft.sessionCorrect);
      setSessionAssessed(draft.sessionAssessed ?? draft.sessionCorrect);
      setSessionPoints(draft.sessionPoints);
      setAnswerStreak(draft.answerStreak);
      setActivityKey(draft.activityKey);
      setScreen('activity');
      return;
    }

    const summaries = getProfileSummaries();
    const soleNamedProfile =
      summaries.length === 1 && summaries[0] && !summaries[0].needsName;
    setScreen(soleNamedProfile ? 'home' : 'welcome');
  }, []);

  useEffect(() => {
    activityStartedAt.current = Date.now();
  }, [activityKey, sessionIndex]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, sessionIndex, activityKey]);

  useEffect(() => {
    if (!bannerMessage) return undefined;
    const timer = window.setTimeout(() => setBannerMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [bannerMessage]);

  useEffect(() => {
    if (screen !== 'activity' || !subjectId || session.length === 0 || !store.profile?.id) {
      return;
    }

    writeSessionDraft({
      profileId: store.profile.id,
      subjectId,
      session,
      sessionIndex,
      sessionCorrect,
      sessionAssessed,
      sessionPoints,
      answerStreak,
      sessionPlan,
      activityKey,
    });
  }, [
    activityKey,
    answerStreak,
    screen,
    session,
    sessionAssessed,
    sessionCorrect,
    sessionIndex,
    sessionPlan,
    sessionPoints,
    store.profile?.id,
    subjectId,
  ]);

  const language = store.settings.language;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const needsLevelContent =
    screen === 'home' || screen === 'parent' || (screen === 'activity' && session.length === 0);

  useEffect(() => {
    if (!needsLevelContent) {
      setContentReady(true);
      return undefined;
    }

    let cancelled = false;
    setContentReady(false);
    preloadLevelActivities(learnerLevel, language)
      .then(() => {
        if (!cancelled) setContentReady(true);
      })
      .catch((error) => {
        console.error('Failed to load learn content', error);
        if (!cancelled) setContentReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [needsLevelContent, learnerLevel, language]);

  const subject = useMemo(
    () => levelSubjects.find((item) => item.id === subjectId) ?? null,
    [levelSubjects, subjectId],
  );

  const subjectLabel = subject ? translateSubject(language, subject.id) : '';

  const activity = session[sessionIndex] ?? null;

  function handleLevelChange(level: LevelId) {
    const name = store.profile?.name ?? 'Learner';
    setStore(updateChildProfile(name, level, store.profile?.avatar));
  }

  function handleSettingsChange(settings: Partial<LearnStore['settings']>) {
    if (settings.language && settings.language !== store.settings.language) {
      setStore(updateProfileLanguage(settings.language));
      if (screen === 'activity') {
        setActivityKey((key) => key + 1);
      }
      return;
    }
    setStore(updateSettings(settings));
  }

  function resetSessionState() {
    clearSessionDraft();
    setSubjectId(null);
    setSession([]);
    setSessionIndex(0);
    setSessionCorrect(0);
    setSessionAssessed(0);
    setSessionPoints(0);
    setStarsEarned(0);
    setBadgeUnlocked(null);
    setAnswerStreak(0);
    setSessionPlan(null);
  }

  function isDailyLimitReached(currentStore: LearnStore): boolean {
    const limit = getLearnPreferences(currentStore).dailyLimitMinutes ?? 0;
    if (limit <= 0) return false;
    const todayResults = currentStore.activityResults ?? [];
    const todayKey = localDateKey();
    const todaysResults = todayResults.filter(
      (result) => localDateKey(new Date(result.completedAt)) === todayKey,
    );
    return estimateLearningMinutes(todaysResults) >= limit;
  }

  async function beginSession(nextSubjectId: SubjectId) {
    const current = readStore();
    if (!isSubjectEnabled(current, nextSubjectId)) {
      setBannerMessage(translateUi(language, 'home.subjectDisabled'));
      return;
    }
    if (isDailyLimitReached(current)) {
      setBannerMessage(translateUi(language, 'home.dailyLimit'));
      return;
    }

    const level = normalizeLevel(current.profile?.ageGroup);
    try {
      await preloadLevelActivities(level, language);
    } catch (error) {
      console.error('Failed to load learn content', error);
      setBannerMessage(translateUi(language, 'home.noActivities'));
      return;
    }

    const size = getSessionLength(current);
    const plan = buildAdaptiveSession(nextSubjectId, current, size, language);
    if (plan.activities.length === 0) {
      setBannerMessage(translateUi(language, 'home.noActivities'));
      return;
    }

    setStore(current);
    setSubjectId(nextSubjectId);
    setSessionPlan(plan);
    setSession(plan.activities);
    setSessionIndex(0);
    setSessionCorrect(0);
    setSessionAssessed(0);
    setSessionPoints(0);
    setStarsEarned(0);
    setBadgeUnlocked(null);
    setAnswerStreak(0);
    setActivityKey((key) => key + 1);
    setScreen('activity');
  }

  function advanceSession(completion: ActivityCompletion, resetStreakOnWrong = true) {
    if (!subjectId || !activity) return;

    const responseTimeMs = Date.now() - activityStartedAt.current;
    const assessed = completion.assessed;
    if (assessed) {
      setStore(
        recordActivityAttempt({
          activityId: activity.id,
          subjectId,
          skill: activity.skill,
          correct: completion.correct,
          attempts: completion.attempts,
          firstAttemptCorrect: completion.firstAttemptCorrect,
          difficulty: activity.difficulty,
          level: learnerLevel,
          responseTimeMs,
          completedAt: new Date().toISOString(),
        }),
      );
    }

    if (assessed && completion.correct) {
      setSessionPoints((points) => points + POINTS_PER_CORRECT);
      setAnswerStreak((streak) => streak + 1);
    } else if (assessed && resetStreakOnWrong) {
      setAnswerStreak(0);
    }

    const nextCorrect = sessionCorrect + (assessed && completion.correct ? 1 : 0);
    const nextAssessed = sessionAssessed + (assessed ? 1 : 0);
    const nextIndex = sessionIndex + 1;
    if (nextIndex < session.length) {
      setSessionCorrect(nextCorrect);
      setSessionAssessed(nextAssessed);
      setSessionIndex(nextIndex);
      setActivityKey((key) => key + 1);
      activityStartedAt.current = Date.now();
      return;
    }

    setSessionCorrect(nextCorrect);
    setSessionAssessed(nextAssessed);
    const sessionCompletion = recordSubjectSession(subjectId, nextCorrect, nextAssessed);
    setStore(sessionCompletion.store);
    setStarsEarned(sessionCompletion.starsEarned);
    setBadgeUnlocked(sessionCompletion.badgeUnlocked);
    clearSessionDraft();
    setScreen('result');
  }

  function completeActivity(completion: ActivityCompletion) {
    advanceSession(completion, true);
  }

  function skipActivity() {
    advanceSession(activityCompletion(false, 1, false), false);
  }

  function openWorksheets() {
    const origin: WorksheetReturnScreen = screen === 'welcome' ? 'welcome' : 'home';
    rememberWorksheetReturn(origin);
    setWorksheetReturn(origin);
    setScreen('worksheets');
  }

  function openConcepts() {
    setScreen('concepts');
  }

  function markConceptLessonViewed(activityId: string) {
    setStore(recordConceptLessonViewed(activityId));
  }

  function leaveWorksheets() {
    setScreen(worksheetReturn);
  }

  function openGames() {
    const origin: WorksheetReturnScreen = screen === 'home' ? 'home' : 'welcome';
    setGamesReturn(origin);
    setScreen('games');
  }

  function leaveGames() {
    setScreen(gamesReturn);
  }

  function recordGameAttempt(input: ActivityAttemptInput) {
    if (gamesReturn !== 'home' || !store.profile) return;
    setStore(recordActivityAttempt(input));
  }

  function goHome() {
    setStore(readStore());
    setScreen('home');
  }

  function openParentHub(state?: ParentHubState, returnTo?: LearnScreen) {
    setParentHubState(state ?? { tab: 'insights', insightsPanel: 'overview', managePanel: 'learners' });
    setParentUnlocked(false);
    setParentReturnScreen(returnTo ?? (screen === 'welcome' ? 'welcome' : 'home'));
    setScreen('parent');
  }

  function leaveParentHub() {
    setParentUnlocked(false);
    setStore(readStore());
    setScreen(parentReturnScreen);
  }

  function renderScreen() {
    if (!screen) return null;

    switch (screen) {
      case 'welcome':
        return (
          <>
            <WelcomeScreen
              profiles={getProfileSummaries()}
              learnerLevel={learnerLevel}
              onLevelChange={handleLevelChange}
              onConfirmProfile={(profileId) => {
                setStore(switchChildProfile(profileId));
              }}
              onSaveName={(profileId, name, avatar) => {
                setStore(switchChildProfile(profileId));
                setStore(updateChildProfile(name, undefined, avatar));
                setScreen('home');
              }}
              onCreateProfile={(name, avatar) => {
                setStore(addChildProfile(name, 'nursery', avatar));
                setScreen('home');
              }}
              onRequestNewLearner={() => {
                openParentHub(
                  { tab: 'manage', insightsPanel: 'overview', managePanel: 'learners', openAddLearner: true },
                  'welcome',
                );
              }}
              onOpenParentHub={() => openParentHub(undefined, 'welcome')}
              onOpenGames={openGames}
              onComplete={() => setScreen('home')}
            />
          </>
        );
      case 'home':
        return (
          <HomeScreen
            store={store}
            profiles={getProfileSummaries()}
            subjects={levelSubjects}
            learnerName={store.profile?.name ?? 'Learner'}
            learnerAvatar={store.profile?.avatar}
            learnerLevel={learnerLevel}
            lastSubject={store.sessions?.lastSubject}
            onSelectSubject={beginSession}
            onLevelChange={handleLevelChange}
            onOpenWorksheets={openWorksheets}
            onOpenConcepts={openConcepts}
            onOpenGames={openGames}
            onOpenParentHub={() => openParentHub()}
            onSelectLearner={(profileId) => {
              resetSessionState();
              const next = switchChildProfile(profileId);
              setStore(next);
              if (profileNeedsName(next.profile?.name)) setScreen('welcome');
            }}
          />
        );
      case 'worksheets': {
        const learnerName = store.profile?.name;
        const namedLearner =
          learnerName && !profileNeedsName(learnerName) ? learnerName : undefined;
        return (
          <WorksheetsScreen
            level={learnerLevel}
            learnerName={namedLearner}
            returnScreen={worksheetReturn}
            onBack={leaveWorksheets}
          />
        );
      }
      case 'concepts':
        return (
          <ConceptsScreen
            level={learnerLevel}
            language={language}
            viewedLessonIds={store.conceptLessonsViewed ?? []}
            onMarkViewed={markConceptLessonViewed}
            onBack={() => setScreen('home')}
          />
        );
      case 'games':
        return (
          <ShortGamesScreen
            learnerLevel={learnerLevel}
            language={language}
            results={gamesReturn === 'home' ? store.activityResults : []}
            canRecordProgress={gamesReturn === 'home' && Boolean(store.profile)}
            onRecordAttempt={recordGameAttempt}
            onBack={leaveGames}
          />
        );
      case 'activity': {
        if (!activity || !subject) return null;
        const firstPlaceValueId = firstPlaceValueQuestionId(session);
        return (
          <ActivityScreen
            key={activityKey}
            activity={activity}
            subjectLabel={subjectLabel}
            sessionProgress={{ current: sessionIndex + 1, total: session.length }}
            answerStreak={answerStreak}
            showPlaceValueScaffold={activity.id === firstPlaceValueId}
            onComplete={completeActivity}
            onSkip={skipActivity}
            onBack={() => {
              resetSessionState();
              goHome();
            }}
          />
        );
      }
      case 'result':
        if (!subject) return null;
        return (
          <ResultScreen
            subjectLabel={subjectLabel}
            subjectEmoji={subject.emoji}
            correctCount={sessionCorrect}
            totalCount={sessionAssessed}
            starsEarned={starsEarned}
            sessionPoints={sessionPoints}
            sessionFocus={sessionPlan?.reason}
            badgeUnlocked={badgeUnlocked}
            earnedBadges={store.rewards?.badges ?? []}
            learnerLevel={store.profile?.ageGroup ?? 'nursery'}
            onPlayAgain={() => beginSession(subject.id)}
            onHome={() => {
              resetSessionState();
              goHome();
            }}
          />
        );
      case 'parent':
        if (!parentUnlocked) {
          return (
            <ParentPinGate
              storedPin={store.settings.parentPin}
              onUnlock={() => setParentUnlocked(true)}
              onSetPin={(pin) => setStore((current) => setParentPin(pin, current))}
              onBack={leaveParentHub}
            />
          );
        }
        return (
          <ParentScreen
            store={store}
            profiles={getChildProfiles()}
            activeProfileId={getActiveProfileId()}
            canDeleteProfile={getChildProfiles().length > 1}
            initialTab={parentHubState?.tab}
            initialInsightsPanel={parentHubState?.insightsPanel}
            initialManagePanel={parentHubState?.managePanel}
            initialOpenAddLearner={parentHubState?.openAddLearner}
            onSwitchProfile={(profileId) => {
              const next = switchChildProfile(profileId);
              setStore(next);
              if (profileNeedsName(next.profile?.name)) {
                setParentUnlocked(false);
                setScreen('welcome');
              }
            }}
            onAddProfile={(name, ageGroup, avatar) => {
              const next = addChildProfile(name, ageGroup, avatar);
              setStore(next);
              if (profileNeedsName(next.profile?.name)) {
                setParentUnlocked(false);
                setScreen('welcome');
              }
            }}
            onDeleteProfile={(profileId) => {
              const next = deleteChildProfile(profileId);
              setStore(next);
              setParentUnlocked(false);
              const summaries = getProfileSummaries();
              setScreen(
                summaries.length === 1 && summaries[0] && !summaries[0].needsName
                  ? 'home'
                  : 'welcome',
              );
            }}
            onUpdateProfile={(name, ageGroup, avatar) =>
              setStore(updateChildProfile(name, ageGroup, avatar))
            }
            onUpdateSettings={handleSettingsChange}
            onUpdatePreferences={(preferences) => setStore(updateLearnPreferences(preferences))}
            onChangePin={(pin) => setStore(setParentPin(pin))}
            onResetProfile={() => {
              setStore(resetProfile());
              setBannerMessage(translateUi(language, 'parent.privacy.resetProfileDone'));
            }}
            onResetAll={() => {
              resetSessionState();
              setStore(resetAll());
              setParentUnlocked(false);
              setScreen('welcome');
            }}
            onPracticeSubject={(nextSubjectId) => {
              resetSessionState();
              setParentUnlocked(false);
              beginSession(nextSubjectId);
            }}
            onBack={leaveParentHub}
          />
        );
      default: {
        throw new Error(`Unhandled learn screen: ${screen}`);
      }
    }
  }

  return (
    <LearnI18nProvider settings={store.settings} onSettingsChange={handleSettingsChange}>
      <LearnAudioProvider settings={store.settings} onSettingsChange={handleSettingsChange}>
        <main className="learn-app">
          <OfflineIndicator />
          <StorageErrorBanner />
          {bannerMessage ? (
            <div className="learn-toast-banner" role="status">{bannerMessage}</div>
          ) : null}
          <PwaInstallHint />
          <LearnErrorBoundary
            onReset={() => {
              setParentUnlocked(false);
              goHome();
            }}
          >
            {needsLevelContent && !contentReady ? (
              <div className="learn-loading learn-loading-text" aria-busy="true" />
            ) : (
              renderScreen()
            )}
          </LearnErrorBoundary>
        </main>
      </LearnAudioProvider>
    </LearnI18nProvider>
  );
}
