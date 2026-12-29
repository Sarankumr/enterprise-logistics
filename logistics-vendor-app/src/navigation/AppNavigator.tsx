import React, { useRef, useEffect } from 'react';
import { Platform, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { usePaginatedNotifications } from '../hooks/useActions';
import { APP_VARIANT } from '../config/appVariant';
import { DrawerMenu } from '../components/DrawerMenu';

import { WelcomeScreen } from '../screens/WelcomeScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { OrderDetailScreen } from '../screens/OrderDetailScreen';
import { VendorAnalyticsScreen } from '../screens/VendorAnalyticsScreen';
import { AccountSettingsScreen } from '../screens/AccountSettingsScreen';
import { PermissionsScreen } from '../screens/PermissionsScreen';
import { HsnTaxScreen } from '../screens/HsnTaxScreen';
import { PackagingBookScreen } from '../screens/PackagingBookScreen';
import { PaymentScreen } from '../screens/PaymentScreen';
import { KycScreen } from '../screens/KycScreen';
import { AiBotScreen } from '../screens/AiBotScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import {
  AnalyticsScreen,
  FaqScreen,
  HistoryScreen,
  LegalScreen,
  RateAppScreen,
  SupportScreen,
} from '../screens/ExtrasScreens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const navRef = createNavigationContainerRef<any>();

const linking = {
  prefixes: [Linking.createURL('/'), `${APP_VARIANT.scheme}://`],
  config: {
    screens: {
      MainTabs: {
        screens: {
          HomeTab: 'home',
          OrdersTab: 'orders',
          AnalyticsTab: 'analytics',
          AlertsTab: 'notifications',
          AccountTab: 'account',
        },
      },
      OrderDetail: 'orders/:id',
      Book: 'packaging',
      Payments: 'payments',
      Kyc: 'kyc',
      AiBot: 'ai-bot',
      Permissions: 'permissions',
      HsnTax: 'hsn',
      History: 'history',
      Faq: 'faq',
      Support: 'support',
      Legal: 'policy/:type',
      RateApp: 'rate',
      Profile: 'profile',
    },
  },
};

const MainTabs: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useApp();
  const ntfQ = usePaginatedNotifications();
  const unread = ntfQ.data?.pages?.[0]?.unreadCount || 0;
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'ios' ? 14 : 8);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 66 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#0F172A',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -3 },
        },
        tabBarIconStyle: {
          width: 48,
          height: 30,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 2 },
        tabBarBadge: route.name === 'AlertsTab' && unread > 0 ? unread : undefined,
        tabBarBadgeStyle: {
          backgroundColor: colors.error,
          color: '#FFFFFF',
          fontSize: 10,
          fontWeight: '800',
        },
        tabBarIcon: ({ color, focused }) => {
          let icon: keyof typeof Ionicons.glyphMap = 'grid-outline';
          if (route.name === 'HomeTab') icon = focused ? 'grid' : 'grid-outline';
          else if (route.name === 'OrdersTab') icon = focused ? 'cube' : 'cube-outline';
          else if (route.name === 'AnalyticsTab') icon = focused ? 'analytics' : 'analytics-outline';
          else if (route.name === 'AlertsTab') icon = focused ? 'notifications' : 'notifications-outline';
          else if (route.name === 'AccountTab') icon = focused ? 'person-circle' : 'person-circle-outline';

          return (
            <View
              style={{
                width: 48,
                height: 30,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 15,
                backgroundColor: focused ? `${colors.accent}1E` : 'transparent',
              }}
            >
              <Ionicons name={icon} size={22} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Overview' }} />
      <Tab.Screen name="OrdersTab" component={OrdersScreen} options={{ title: 'Dispatches' }} />
      <Tab.Screen name="AnalyticsTab" component={VendorAnalyticsScreen} options={{ title: 'Analytics' }} />
      <Tab.Screen name="AlertsTab" component={NotificationsScreen} options={{ title: 'Inbox' }} />
      <Tab.Screen name="AccountTab" component={AccountSettingsScreen} options={{ title: 'Account' }} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { colors, isDark, ready, onboarded, user } = useApp();
  const responseSub = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    responseSub.current = Notifications.addNotificationResponseReceivedListener((resp) => {
      const deepLink = (resp.notification.request.content.data?.deepLink as string) || '';
      if (!navRef.isReady()) return;
      if (deepLink.startsWith('orders/')) navRef.navigate('OrderDetail', { id: deepLink.split('/')[1] });
      else if (deepLink === 'kyc') navRef.navigate('Kyc');
      else if (deepLink === 'hsn') navRef.navigate('HsnTax');
      else if (deepLink === 'analytics') navRef.navigate('MainTabs', { screen: 'AnalyticsTab' });
      else if (deepLink === 'payments') navRef.navigate('Payments');
      else if (deepLink === 'support') navRef.navigate('Support');
      else navRef.navigate('MainTabs', { screen: 'AlertsTab' });
    });
    return () => {
      responseSub.current?.remove();
    };
  }, []);

  if (!ready) return null;

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer ref={navRef} theme={navTheme} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!onboarded ? (
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
        ) : !user ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
            <Stack.Screen name="Book" component={PackagingBookScreen} />
            <Stack.Screen name="Payments" component={PaymentScreen} />
            <Stack.Screen name="Kyc" component={KycScreen} />
            <Stack.Screen name="AiBot" component={AiBotScreen} />
            <Stack.Screen name="Permissions" component={PermissionsScreen} />
            <Stack.Screen name="HsnTax" component={HsnTaxScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} />
            <Stack.Screen name="Faq" component={FaqScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="Legal" component={LegalScreen} />
            <Stack.Screen name="RateApp" component={RateAppScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>

      {user ? (
        <DrawerMenu
          navigate={(screen, params) => {
            if (navRef.isReady()) navRef.navigate(screen, params);
          }}
        />
      ) : null}
    </NavigationContainer>
  );
};
