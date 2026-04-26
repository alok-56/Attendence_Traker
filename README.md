# Geofence Attendance App

## Screens

**Home** — shows a live map, current distance from office, and the Check In button.

**History** — shows all saved attendance records. Can be cleared anytime.

---

## Office Location

The office coordinates are set once in `src/constants/index.js`. Nothing is fetched from a server. To change the office just update the latitude and longitude and rebuild the app.

```js
export const OFFICE = {
  latitude: 37.78825,
  longitude: -122.4324,
  name: 'HQ Office',
};

export const GEOFENCE_RADIUS = 100; 
```

---

## Run

```bash
npx react-native run-android
```