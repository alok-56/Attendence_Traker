export const COLORS = {
  primary: '#0A84FF',
  primaryLight: '#3FA4FF',
  primaryDark: '#0060C7',
  primaryMuted: '#E6F2FF',

  secondary: '#30D158',
  secondaryLight: '#5DDF7C',
  secondaryDark: '#1FA843',
  secondaryMuted: '#E3F9EB',

  danger: '#FF453A',
  dangerMuted: '#FFE9E8',
  warning: '#FFD60A',
  warningMuted: '#FFF9DB',

  bg: '#F2F5FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F7',
  border: '#DDE3EE',

  text: '#0D1B2A',
  textSub: '#4A5568',
  textMuted: '#8896A8',
  white: '#FFFFFF',

  geofenceFill: 'rgba(10,132,255,0.10)',
  geofenceStroke: 'rgba(10,132,255,0.45)',
  shadow: '#0D1B2A',
};

export const SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const RADIUS = { sm: 8, md: 12, lg: 18, xl: 24, full: 9999 };

export const SHADOW = {
  sm: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 10,
  },
};

export const OFFICE = {
  latitude: 23.323411,
  longitude: 85.005909,
  name: 'Ranchi Office',
  address: 'Bero Pakar meri, Ranchi Jharkhand',
};

export const GEOFENCE_RADIUS = 100;

export const MAP_DELTA = { latitudeDelta: 0.003, longitudeDelta: 0.003 };

export const STORAGE_KEY = '@attendance_records';
