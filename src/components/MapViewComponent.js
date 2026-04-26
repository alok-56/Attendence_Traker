import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { COLORS, OFFICE, GEOFENCE_RADIUS, MAP_DELTA, SHADOW, RADIUS } from '../constants';

export default function MapViewComponent({ userLocation, isInside }) {
  const region = userLocation
    ? { ...userLocation, ...MAP_DELTA }
    : { latitude: OFFICE.latitude, longitude: OFFICE.longitude, ...MAP_DELTA };

  return (
    <View style={styles.wrapper}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
      >
        <Circle
          center={{ latitude: OFFICE.latitude, longitude: OFFICE.longitude }}
          radius={GEOFENCE_RADIUS}
          fillColor={COLORS.geofenceFill}
          strokeColor={COLORS.geofenceStroke}
          strokeWidth={2}
        />
        <Marker
          coordinate={{ latitude: OFFICE.latitude, longitude: OFFICE.longitude }}
          title={OFFICE.name}
          description={OFFICE.address}
          pinColor={COLORS.primary}
        />
      </MapView>

      <View style={[styles.badge, { backgroundColor: isInside ? COLORS.secondary : COLORS.danger }]}>
        <Text style={styles.badgeText}>{isInside ? 'Inside Zone' : 'Outside Zone'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.md,
  },
  map: {
    flex: 1,
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
});