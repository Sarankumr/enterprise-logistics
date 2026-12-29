import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../providers/AppContext';
import { useAnalyticsSummary, useFaqs, useHistory, useLegalDoc, useSupportTickets } from '../hooks/useActions';
import { api } from '../services/api';
import { APP_VARIANT } from '../config/appVariant';
import { trackEvent } from '../services/analytics';
import { AppHeader, Button, Card, Input, SectionTitle, StatusChip } from '../components/ui';
import { SkeletonCard } from '../components/Animations';

/* -------------------- FAQ & HELP -------------------- */
const FAQ_CATEGORIES = ['All', 'Payouts & TDS', 'KYC & Onboarding', 'Pricing & GST', 'Orders & Status', 'Packaging & Parcels', 'Disputes & Claims', 'App & Permissions', 'Security & Account'];

export const FaqScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const faqQ = useFaqs(search, category);

  const voteHelpful = async (id: string) => {
    setVoted((p) => ({ ...p, [id]: true }));
    await api.post(`/mobile/faqs/${id}/helpful`).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_faq')} subtitle="14+ Carrier Guides, GST, Payouts & Help" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 36 }}>
        <Input placeholder="Search FAQs, GST, TDS, KYC, SLA..." value={search} onChangeText={setSearch} containerStyle={{ marginBottom: 8 }} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 12 }}>
          {FAQ_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.catChip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontSize: 11, fontWeight: '700' }}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {(faqQ.data || []).map((f: any) => (
          <TouchableOpacity key={f.id} activeOpacity={0.85} onPress={() => setOpenId(openId === f.id ? null : f.id)}>
            <Card style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.accent, fontSize: 10, fontWeight: '800', marginBottom: 3 }}>{f.category?.toUpperCase()}</Text>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5 }}>{f.question}</Text>
                </View>
                <Ionicons name={openId === f.id ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
              </View>
              {openId === f.id ? (
                <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 0.5, borderTopColor: colors.border }}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12.5, lineHeight: 20 }}>{f.answer}</Text>
                  <View style={[styles.rowBetween, { marginTop: 10 }]}>
                    <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                      {f.helpfulCount + (voted[f.id] ? 1 : 0)} vendors found this helpful
                    </Text>
                    <TouchableOpacity
                      disabled={voted[f.id]}
                      onPress={() => { void voteHelpful(f.id); }}
                      style={[styles.helpBtn, { backgroundColor: voted[f.id] ? `${colors.success}1C` : colors.surfaceAlt }]}
                    >
                      <Ionicons name={voted[f.id] ? 'checkmark-circle' : 'thumbs-up-outline'} size={13} color={voted[f.id] ? colors.success : colors.text} />
                      <Text style={{ color: voted[f.id] ? colors.success : colors.text, fontSize: 11, fontWeight: '700' }}>
                        {voted[f.id] ? 'Thanks!' : 'Helpful'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </Card>
          </TouchableOpacity>
        ))}

        {/* Need More Help Card */}
        <Card style={{ marginTop: 8, backgroundColor: colors.primary, borderColor: colors.primary }}>
          <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 15 }}>Still need help?</Text>
          <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 3 }}>
            Ask our AI Operations Bot or open a priority ticket with our carrier desk.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Button title="AI Bot" small variant="accent" onPress={() => navigation.navigate('AiBot')} style={{ flex: 1 }} />
            <Button title="Contact Support" small variant="glass" onPress={() => navigation.navigate('Support')} style={{ flex: 1 }} />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

/* -------------------- TERMS / PRIVACY (COUNTRY & STATE) -------------------- */
export const LegalScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { colors, countryCode, stateCode, setRegion } = useApp();
  const type = route?.params?.type === 'privacy' ? 'privacy' : 'terms';
  const docQ = useLegalDoc(type, countryCode, stateCode);
  const sections = String(docQ.data?.content || '').split('\n\n').filter(Boolean);

  const quickRegions = [
    { c: 'IN', s: 'TN', lbl: 'IN · TN' },
    { c: 'IN', s: 'MH', lbl: 'IN · MH' },
    { c: 'US', s: 'CA', lbl: 'US · CA' },
    { c: 'AE', s: 'DXB', lbl: 'AE · DXB' },
    { c: 'GB', s: 'ENG', lbl: 'UK · ENG' },
    { c: 'DE', s: 'BE', lbl: 'DE · BE' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title={type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        subtitle={`${stateCode}, ${countryCode} · Effective ${docQ.data?.version || ''}`}
        showBack
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 36 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 12 }}>
          {quickRegions.map((r) => {
            const active = r.c === countryCode && r.s === stateCode;
            return (
              <TouchableOpacity
                key={r.lbl}
                onPress={() => setRegion(r.c, r.s)}
                style={[styles.catChip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontSize: 11, fontWeight: '800' }}>{r.lbl}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {docQ.isLoading ? (
          <>
            <SkeletonCard height={110} />
            <SkeletonCard height={140} />
          </>
        ) : (
          <>
            <Card style={{ marginBottom: 12, backgroundColor: colors.primary, borderColor: colors.primary }}>
              <View style={styles.rowBetween}>
                <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 16 }}>
                  {docQ.data?.stateName}, {docQ.data?.countryName}
                </Text>
                <StatusChip label={`v${docQ.data?.version}`} tone="info" />
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 4 }}>
                Tax Regime: {docQ.data?.taxRegime} {docQ.data?.taxRatePct}% · {sections.length} policy clauses
              </Text>
            </Card>

            {sections.map((block, idx) => {
              const nl = block.indexOf('\n');
              const hasHeading = nl > 0 && nl < 85;
              const heading = hasHeading ? block.slice(0, nl) : `Clause ${idx + 1}`;
              const body = hasHeading ? block.slice(nl + 1) : block;
              return (
                <Card key={idx} style={{ marginBottom: 10 }}>
                  <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5, marginBottom: 5 }}>{heading}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12.8, lineHeight: 20 }}>{body}</Text>
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
};

/* -------------------- CONTACT SUPPORT -------------------- */
export const SupportScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const ticketsQ = useSupportTickets();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Missing fields', 'Please add a subject and message.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/mobile/support/tickets', { app: APP_VARIANT.appType, subject, message });
      setSubject('');
      setMessage('');
      ticketsQ.refetch();
      trackEvent('support_ticket_created');
      Alert.alert('Ticket Submitted', 'Our support team has been notified.');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_support')} showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Card>
          <Input label="Subject" value={subject} onChangeText={setSubject} placeholder="Brief issue summary" />
          <Input label="Message" value={message} onChangeText={setMessage} multiline numberOfLines={4} placeholder="Describe your order, GST, or KYC issue..." />
          <Button title="Submit Support Ticket" variant="accent" loading={submitting} onPress={handleSubmit} icon="send-outline" />
        </Card>
        <SectionTitle title="My Tickets" />
        {(ticketsQ.data || []).map((tk: any) => (
          <Card key={tk.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>{tk.ticketNumber}</Text>
              <StatusChip label={tk.status} />
            </View>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600', marginTop: 4 }}>{tk.subject}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{tk.message}</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

/* -------------------- HISTORY -------------------- */
export const HistoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const hQ = useHistory();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_history')} showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 32 }}>
        {(hQ.data || []).map((h: any) => (
          <Card key={h.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 13.5, flex: 1 }}>{h.title}</Text>
              <StatusChip label={h.type} tone="info" />
            </View>
            <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 4 }}>{h.description}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 10.5, marginTop: 5 }}>
              {new Date(h.createdAt).toLocaleString()}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

/* -------------------- RATE APP -------------------- */
export const RateAppScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const [stars, setStars] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await api.post('/mobile/ratings', { app: APP_VARIANT.appType, stars, feedback });
      trackEvent('app_rated', { stars });
      Alert.alert('Thank You!', `You rated ${APP_VARIANT.appName} ${stars} stars.`);
      setFeedback('');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Could not submit rating.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_rate')} showBack onBack={() => navigation.goBack()} />
      <View style={{ padding: 16 }}>
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 19 }}>Enjoying {APP_VARIANT.appName}?</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
            Tap a star to send feedback directly to our product team.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginVertical: 20 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity key={n} onPress={() => setStars(n)}>
                <Ionicons name={n <= stars ? 'star' : 'star-outline'} size={38} color={colors.warning} />
              </TouchableOpacity>
            ))}
          </View>
          <Input placeholder="Optional feedback..." value={feedback} onChangeText={setFeedback} multiline containerStyle={{ width: '100%' }} />
          <Button title="Submit Rating" variant="accent" loading={loading} onPress={submit} style={{ width: '100%' }} />
        </Card>
      </View>
    </View>
  );
};

/* -------------------- ANALYTICS -------------------- */
export const AnalyticsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, t } = useApp();
  const aQ = useAnalyticsSummary();
  const d = aQ.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={t('drawer_analytics')} subtitle="Backend event & order metrics" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 32 }}>
        {!d ? (
          <SkeletonCard height={160} />
        ) : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {[
                ['Orders', d.totalOrders],
                ['Delivered', d.deliveredOrders],
                ['Paid', d.completedPayments],
                ['Events', d.totalEvents],
                ['KYC Approved', d.totalKycApproved],
                ['Rating', `${d.avgRating} ★`],
              ].map(([label, val]) => (
                <Card key={String(label)} style={{ width: '48.2%' }}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{label}</Text>
                  <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '900', marginTop: 4 }}>{val}</Text>
                </Card>
              ))}
            </View>
            <SectionTitle title="Orders by Status" />
            <Card>
              {Object.entries(d.ordersByStatus || {}).map(([st, count]) => (
                <View key={st} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>{st.replace(/_/g, ' ')}</Text>
                    <Text style={{ color: colors.primary, fontWeight: '800' }}>{String(count)}</Text>
                  </View>
                  <View style={{ height: 8, backgroundColor: colors.surfaceAlt, borderRadius: 99, marginTop: 4 }}>
                    <View style={{ height: 8, width: `${Math.min(100, (Number(count) / Math.max(1, d.totalOrders)) * 100)}%`, backgroundColor: colors.accent, borderRadius: 99 }} />
                  </View>
                </View>
              ))}
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  catChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  helpBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
});
