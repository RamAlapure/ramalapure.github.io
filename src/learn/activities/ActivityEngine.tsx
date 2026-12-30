import { Suspense } from 'react';
import type { Activity } from '../app/types';
import type { OnActivityComplete } from '../progress/activity-completion';
import { getActivityRenderer } from './registry';

interface ActivityEngineProps {
  activity: Activity;
  onComplete: OnActivityComplete;
  onUnlockSkip?: () => void;
  showPlaceValueScaffold?: boolean;
}

export function ActivityEngine({
  activity,
  onComplete,
  onUnlockSkip,
  showPlaceValueScaffold,
}: ActivityEngineProps) {
  const Renderer = getActivityRenderer(activity.type);
  return (
    <Suspense fallback={<div className="learn-loading" aria-busy="true" />}>
      <Renderer
        activity={activity}
        onComplete={onComplete}
        onUnlockSkip={onUnlockSkip}
        showPlaceValueScaffold={showPlaceValueScaffold}
      />
    </Suspense>
  );
}
