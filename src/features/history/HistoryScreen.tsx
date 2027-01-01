import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/shared/components/ui/Screen';
import { useGoBack } from '@/shared/hooks/use-go-back';

import { HistoryHeader } from './components/HistoryHeader';

import { HistoryTabs } from './components/HistoryTabs';
import { OrdersTab } from './components/OrderTab';
import { StatementsTab } from './components/StatementsTab';
import { TradesTab } from './components/TradesTab';
import { historyHeader, historyTabs } from './constants';
import type { HistoryTab } from './types';

const VISIBLE = { flex: 1 } as const;
const HIDDEN = { display: 'none' } as const;

function historyTab(value: string | undefined): HistoryTab | undefined {
  return value === 'trades' || value === 'orders' || value === 'statements' ? value : undefined;
}

export default function HistoryScreen() {
  const router = useRouter();
  const goBack = useGoBack();

  // a notification can open this screen on a chosen tab
  const params = useLocalSearchParams<{ tab?: string }>();

  const [tab, setTab] = useState<HistoryTab>(() => historyTab(params.tab) ?? 'trades');
  const [previousTabParam, setPreviousTabParam] = useState(params.tab);
  if (params.tab !== previousTabParam) {
    setPreviousTabParam(params.tab);
    const nextTab = historyTab(params.tab);
    if (nextTab) setTab(nextTab);
  }

  const selectTab = (nextTab: HistoryTab) => {
    setTab(nextTab);
    router.setParams({ tab: nextTab });
  };

  return (
    <Screen>
      <View className="flex-1 px-4 pt-5">
        <HistoryHeader
          title={historyHeader.title}
          subtitle={historyHeader.subtitle}
          onBack={goBack}
        />

        <View className="pt-5">
          <HistoryTabs options={historyTabs} value={tab} onChange={selectTab} />
        </View>

        <View style={tab === 'trades' ? VISIBLE : HIDDEN}>
          <TradesTab />
        </View>

        <View style={tab === 'orders' ? VISIBLE : HIDDEN}>
          <OrdersTab />
        </View>

        <View style={tab === 'statements' ? VISIBLE : HIDDEN}>
          <StatementsTab />
        </View>
      </View>
    </Screen>
  );
}
