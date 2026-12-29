import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useNotificationActions, usePaginatedNotifications } from '../hooks/useActions';
import { AppHeader, Button, Card, StatusChip } from '../components/ui';
import { SkeletonCard } from '../components/Animations';

export const NotificationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const ntfQ = usePaginatedNotifications();
  const { markRead, markAllRead } = useNotificationActions();

  const items = ntfQ.data?.pages.flatMap((p) => p.items) || [];
  const unreadCount = ntfQ.data?.pages[0]?.unreadCount || 0;

  const handleTap = (n: any) => {
    if (!n.read) markRead.mutate(n.id);
    if (n.deepLink?.startsWith('orders/')) {
      navigation.navigate('OrderDetail', { id: n.deepLink.split('/')[1] });
    } else if (n.deepLink === 'kyc') {
      navigation.navigate('Kyc');
    } else if (n.deepLink === 'payments') {
      navigation.navigate('Payments');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Inbox & Alerts"
        subtitle={`${unreadCount} unread · Paginated feed`}
        showBack={Boolean(navigation?.canGoBack?.())}
        onBack={() => navigation.goBack()}
        rightIcon="checkmark-done-outline"
        onRightPress={() => markAllRead.mutate()}
      />

      {ntfQ.isLoading ? (
        <View style={{ padding: 14 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 14, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={ntfQ.isRefetching} onRefresh={() => { void ntfQ.refetch(); }} />}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleTap(item)}>
              <Card
                style={{
                  marginBottom: 10,
                  borderLeftWidth: 4,
                  borderLeftColor: item.read ? colors.border : colors.accent,
                }}
              >
                <View style={styles.row}>
                  <Text style={{ color: colors.text, fontWeight: item.read ? '600' : '800', fontSize: 13.5, flex: 1 }}>
                    {item.title}
                  </Text>
                  <StatusChip label={item.category} />
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>{item.body}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 10.5, marginTop: 6 }}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </Card>
            </TouchableOpacity>
          )}
          ListFooterComponent={
            ntfQ.hasNextPage ? (
              <Button
                title="Load More Notifications"
                variant="outline"
                loading={ntfQ.isFetchingNextPage}
                onPress={() => ntfQ.fetchNextPage()}
              />
            ) : (
              <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 11.5, marginTop: 8 }}>
                You're all caught up
              </Text>
            )
          }
          ListEmptyComponent={
            <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
              <Ionicons name="notifications-off-outline" size={32} color={colors.textSecondary} />
              <Text style={{ color: colors.text, fontWeight: '700', marginTop: 8 }}>No notifications</Text>
            </Card>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
