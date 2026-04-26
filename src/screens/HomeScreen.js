import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  Linking,
  ScrollView,
  AppState,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
import Icon from 'react-native-vector-icons/Feather';
import MapViewComponent from '../components/MapViewComponent';
import { checkGeofence, formatDistance } from '../utils/geofence';
import { saveRecord } from '../storage/attendanceStorage';
import {
  COLORS,
  SPACING,
  RADIUS,
  SHADOW,
  OFFICE,
  GEOFENCE_RADIUS,
} from '../constants';

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [geofence, setGeofence] = useState({
    inside: false,
    distanceMeters: Infinity,
  });
  const [permitted, setPermitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checkinBusy, setCheckinBusy] = useState(false);

  const watchId = useRef(null);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    requestAndStart();
    const sub = AppState.addEventListener('change', next => {
      if (appState.current.match(/inactive|background/) && next === 'active') {
        requestAndStart();
      }
      appState.current = next;
    });
    return () => {
      sub.remove();
      if (watchId.current !== null) Geolocation.clearWatch(watchId.current);
    };
  }, []);

  async function requestAndStart() {
    const granted = await askPermission();
    setPermitted(granted);
    if (!granted) {
      setLoading(false);
      return;
    }
    startTracking();
  }

  async function askPermission() {
    if (Platform.OS === 'android') {
      try {
        const res = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message:
              'Needed to verify you are at the office before checking in.',
            buttonPositive: 'Allow',
          },
        );
        return res === PermissionsAndroid.RESULTS.GRANTED;
      } catch {
        return false;
      }
    }
    return true;
  }

  function startTracking() {
    Geolocation.getCurrentPosition(
      pos => {
        updateLocation(pos.coords);
        setLoading(false);
      },
      err => {
        handleGeoError(err);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
    if (watchId.current !== null) Geolocation.clearWatch(watchId.current);
    watchId.current = Geolocation.watchPosition(
      pos => updateLocation(pos.coords),
      err => handleGeoError(err),
      {
        enableHighAccuracy: true,
        distanceFilter: 5,
        interval: 5000,
        fastestInterval: 3000,
      },
    );
  }

  function updateLocation(coords) {
    setLocation(coords);
    setGeofence(checkGeofence(coords));
  }

  function handleGeoError(err) {
    if (err.code === 2) {
      Alert.alert('GPS Disabled', 'Enable location services to continue.', [
        { text: 'Settings', onPress: openSettings },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  }

  async function handleCheckIn() {
    if (!geofence.inside || checkinBusy) return;
    setCheckinBusy(true);
    try {
      await saveRecord({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        latitude: location.latitude,
        longitude: location.longitude,
        distanceFromOffice: geofence.distanceMeters,
        office: OFFICE.name,
      });
      Alert.alert('Checked In', `Attendance recorded at ${OFFICE.name}.`);
    } catch {
      Alert.alert('Error', 'Could not save record. Try again.');
    } finally {
      setCheckinBusy(false);
    }
  }

  function openSettings() {
    Platform.OS === 'ios'
      ? Linking.openURL('app-settings:')
      : Linking.openSettings();
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Acquiring location…</Text>
      </View>
    );
  }

  if (!permitted) {
    return (
      <View style={styles.centered}>
        <View style={styles.errIconWrap}>
          <Icon name="map-pin" size={36} color={COLORS.primary} />
        </View>
        <Text style={styles.errTitle}>Location Access Needed</Text>
        <Text style={styles.errSub}>
          Allow location permission so we can verify you're at the office before
          check-in.
        </Text>
        <TouchableOpacity style={styles.btnPrimary} onPress={openSettings}>
          <Icon
            name="settings"
            size={15}
            color={COLORS.white}
            style={{ marginRight: 6 }}
          />
          <Text style={styles.btnPrimaryText}>Open Settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good {timeOfDay()}</Text>
            <Text style={styles.officeName}>{OFFICE.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.historyBtn}
            onPress={() => navigation.navigate('History')}
          >
            <Icon
              name="clock"
              size={14}
              color={COLORS.primaryDark}
              style={{ marginRight: 5 }}
            />
            <Text style={styles.historyBtnText}>History</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.mapWrap}>
          <MapViewComponent
            userLocation={location}
            isInside={geofence.inside}
          />
        </View>

        <View
          style={[
            styles.card,
            geofence.inside ? styles.cardIn : styles.cardOut,
          ]}
        >
          <View style={styles.cardRow}>
            <Icon
              name={geofence.inside ? 'check-circle' : 'x-circle'}
              size={16}
              color={geofence.inside ? COLORS.secondary : COLORS.danger}
              style={{ marginRight: 6 }}
            />
            <Text
              style={[
                styles.cardStatus,
                {
                  color: geofence.inside ? COLORS.secondaryDark : COLORS.danger,
                },
              ]}
            >
              {geofence.inside ? 'Inside Geofence' : 'Outside Geofence'}
            </Text>
          </View>
          <Text style={styles.cardDist}>
            {formatDistance(geofence.distanceMeters, geofence.inside)}
          </Text>
          {location && (
            <View style={styles.coordsRow}>
              <Icon
                name="navigation"
                size={10}
                color={COLORS.textMuted}
                style={{ marginRight: 4 }}
              />
              <Text style={styles.cardCoords}>
                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Icon
              name="briefcase"
              size={13}
              color={COLORS.textMuted}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.infoLabel}>Office</Text>
          </View>
          <Text style={styles.infoValue}>{OFFICE.address}</Text>

          <View style={[styles.infoRow, { marginTop: SPACING.sm }]}>
            <Icon
              name="disc"
              size={13}
              color={COLORS.textMuted}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.infoLabel}>Geofence Radius</Text>
          </View>
          <Text style={styles.infoValue}>{GEOFENCE_RADIUS} metres</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.checkInBtn,
            !geofence.inside && styles.checkInDisabled,
          ]}
          onPress={handleCheckIn}
          disabled={!geofence.inside || checkinBusy}
          activeOpacity={0.85}
        >
          {checkinBusy ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <View style={styles.checkInInner}>
              <Icon
                name={geofence.inside ? 'log-in' : 'slash'}
                size={18}
                color={COLORS.white}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.checkInText}>
                {geofence.inside ? 'Check In' : 'Not in range to check in'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: SPACING.md, paddingBottom: 40 },
  centered: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  greeting: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  officeName: {
    fontSize: 20,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 2,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryMuted,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  historyBtnText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
    fontSize: 13,
  },

  mapWrap: {
    height: 280,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOW.md,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  cardIn: { borderLeftWidth: 4, borderLeftColor: COLORS.secondary },
  cardOut: { borderLeftWidth: 4, borderLeftColor: COLORS.danger },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  cardStatus: { fontSize: 14, fontWeight: '700' },
  cardDist: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
    marginTop: 2,
  },
  coordsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  cardCoords: { fontSize: 11, color: COLORS.textMuted },

  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    marginTop: 2,
    marginBottom: 4,
    marginLeft: 19,
  },

  checkInBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.md,
  },
  checkInDisabled: { backgroundColor: COLORS.border },
  checkInInner: { flexDirection: 'row', alignItems: 'center' },
  checkInText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },

  loadingText: { marginTop: SPACING.md, color: COLORS.textSub, fontSize: 14 },
  errIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  errTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  errSub: {
    fontSize: 14,
    color: COLORS.textSub,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 21,
  },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: RADIUS.full,
  },
  btnPrimaryText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
