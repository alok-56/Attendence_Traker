import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { getRecords, clearRecords } from '../storage/attendanceStorage';
import { COLORS, SPACING, RADIUS, SHADOW } from '../constants';

export default function HistoryScreen() {
  const [records, setRecords] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function load() {
    const data = await getRecords();
    setRecords(data);
  }

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  function confirmClear() {
    Alert.alert(
      'Clear History',
      'All attendance records will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            await clearRecords();
            setRecords([]);
          },
        },
      ],
    );
  }

  function renderItem({ item, index }) {
    const date = new Date(item.timestamp);
    return (
      <View
        style={[styles.row, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}
      >
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{records.length - index}</Text>
        </View>

        <View style={styles.rowBody}>
          <Text style={styles.rowDate}>{formatDate(date)}</Text>
          <View style={styles.timeRow}>
            <Icon
              name="clock"
              size={11}
              color={COLORS.primary}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.rowTime}>{formatTime(date)}</Text>
          </View>
          <View style={styles.officeRow}>
            <Icon
              name="briefcase"
              size={10}
              color={COLORS.textMuted}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.rowOffice}>{item.office}</Text>
          </View>
        </View>

        <View style={styles.rowMeta}>
          <Icon name="navigation" size={12} color={COLORS.textMuted} />
          <Text style={styles.distValue}>{item.distanceFromOffice} m</Text>
          <Text style={styles.distLabel}>from office</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon
            name="calendar"
            size={18}
            color={COLORS.primary}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.title}>Attendance</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{records.length}</Text>
          </View>
          {records.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={confirmClear}>
              <Icon
                name="trash-2"
                size={14}
                color={COLORS.danger}
                style={{ marginRight: 4 }}
              />
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {records.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Icon name="clipboard" size={36} color={COLORS.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No Records Yet</Text>
          <Text style={styles.emptySub}>
            Check in from the home screen when you're at the office.
          </Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
            />
          }
        />
      )}
    </View>
  );
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(d) {
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text },

  countBadge: {
    backgroundColor: COLORS.primaryMuted,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },

  clearBtn: { flexDirection: 'row', alignItems: 'center' },
  clearText: { fontSize: 13, color: COLORS.danger, fontWeight: '600' },

  list: { padding: SPACING.md, gap: SPACING.sm },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.sm,
    ...SHADOW.sm,
  },
  rowEven: { backgroundColor: COLORS.surface },
  rowOdd: { backgroundColor: COLORS.surfaceAlt },

  indexBadge: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },

  rowBody: { flex: 1 },
  rowDate: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  officeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  rowTime: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  rowOffice: { fontSize: 11, color: COLORS.textMuted },

  rowMeta: { alignItems: 'center', gap: 2 },
  distValue: { fontSize: 13, fontWeight: '700', color: COLORS.textSub },
  distLabel: {
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.textSub,
    textAlign: 'center',
    lineHeight: 21,
  },
});
