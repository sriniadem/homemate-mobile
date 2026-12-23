import type { ReactNode } from 'react';

import { AppText } from './app-text';
import { EmptyState } from './empty-state';
import { Screen } from './screen';

interface PlaceholderTabProps {
  title: string;
  description: string;
  children?: ReactNode;
}

/** Step 6 skeleton screen; replaced by the real feature screens in Step 8. */
export function PlaceholderTab({ title, description, children }: PlaceholderTabProps) {
  return (
    <Screen edges={['top']}>
      <AppText variant="title">{title}</AppText>
      <EmptyState title="Coming soon" message={description} />
      {children}
    </Screen>
  );
}
