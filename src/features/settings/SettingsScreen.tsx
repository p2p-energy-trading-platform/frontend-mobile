import { useState } from 'react';
import { ScrollView } from 'react-native';

import { PageHeader } from '@/shared/components/ui/PageHeader';
import { AppShell } from '@/shared/components/ui/layout/AppShell';

import { AccountReadinessCard } from './components/AccountReadinessCard';
import { DisplayNameCard } from './components/DisplayNameCard';
import { PersonalDetailsCard } from './components/PersonalDetailsCard';
import { ProfileCard } from './components/ProfileCard';
import { ProfileSectionSelect } from './components/ProfileSectionSelect';

export default function SettingsScreen() {
  const [displayName, setDisplayName] = useState('Aisha Al-Zaabi');

  return (
    <AppShell initials="AA">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-4 px-4 pb-8 pt-4"
      >
        <PageHeader title="Settings" subtitle="Account, security, and preferences" />
        <AccountReadinessCard />
        <ProfileSectionSelect />
        <ProfileCard displayName={displayName} />
        <DisplayNameCard displayName={displayName} onSave={setDisplayName} />
        <PersonalDetailsCard />
      </ScrollView>
    </AppShell>
  );
}
