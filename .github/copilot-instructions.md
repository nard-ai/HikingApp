# HikeUp — GitHub Copilot Instructions

> ⚠️ These instructions are STRICT. Always follow them when generating, editing, or suggesting code for this project.

---

## 📱 Project Overview

**HikeUp** is a React Native + Expo hiking booking and safety platform for **Android only**. It connects hikers with verified organizers, enabling trip discovery, booking, and direct payment coordination.

**Two user roles:**

- 🧗 **Hiker** — browses trips, books, pays organizer directly
- 🧭 **Organizer** — posts trips, manages bookings, confirms/declines

---

## 🛠️ Tech Stack

| Layer     | Technology                          |
| --------- | ----------------------------------- |
| Framework | React Native + Expo SDK 54          |
| Routing   | Expo Router (file-based)            |
| Language  | TypeScript                          |
| Styling   | NativeWind (Tailwind CSS for RN)    |
| Icons     | `@expo/vector-icons` — Feather ONLY |
| Database  | Firebase Firestore                  |
| Auth      | Firebase Auth (Email/Password)      |
| State     | React hooks (useState, useEffect)   |

> ❌ **NEVER use:** `lucide-react-native`, `StyleSheet.create()`, or any UI library not listed above.

---

## 📁 Project Structure

```
HikingApp/
├── app/
│   ├── _layout.tsx              # Root layout — headerShown: false
│   ├── index.tsx                # Welcome/Landing screen
│   ├── auth/
│   │   ├── login.tsx            # Login (Email + Password)
│   │   └── register.tsx         # Register (choose Hiker or Organizer role)
│   ├── hiker/
│   │   ├── _layout.tsx          # Bottom tabs: Explore, Bookings, Passport, Profile
│   │   ├── home.tsx             # Browse & search trips
│   │   ├── trip-details.tsx     # Trip info, organizer, payment details
│   │   ├── booking.tsx          # Select date + confirm booking
│   │   ├── bookings.tsx         # My bookings (pending/confirmed/declined)
│   │   ├── passport.tsx         # Digital climb passport (completed hikes)
│   │   └── profile.tsx          # Account info + logout
│   └── organizer/
│       ├── _layout.tsx          # Bottom tabs: Dashboard, My Trips, Bookings, Profile
│       ├── home.tsx             # Dashboard (stats + quick actions)
│       ├── add-trip.tsx         # Post new trip form
│       ├── trips.tsx            # View & manage own trips
│       ├── bookings.tsx         # Incoming bookings (confirm/decline)
│       └── profile.tsx          # Account info + logout
├── firebaseConfig.ts            # Firebase init — exports: auth, db
├── tailwind.config.js           # Custom brand colors
├── babel.config.js
├── app.json
├── package.json
└── tsconfig.json
```

---

## 🎨 Styling — NativeWind (STRICT)

### Rules

- ✅ **ALWAYS** use `className="..."` with NativeWind utility classes
- ✅ Use brand colors defined in `tailwind.config.js` ONLY
- ❌ **NEVER** use `StyleSheet.create()`
- ❌ **NEVER** use inline styles unless absolutely unavoidable
- ❌ **NEVER** use colors outside the design system

---

### 🟢 Brand Colors — Green (Primary)

| Token       | Hex         | Usage                                    |
| ----------- | ----------- | ---------------------------------------- |
| `green-50`  | #EDF7F3     | Light backgrounds, subtle fills          |
| `green-100` | #CDEADD     | Input backgrounds, hover states          |
| `green-200` | #ADDCC7     | Borders, dividers                        |
| `green-300` | #8DCEB1     | Disabled states                          |
| `green-400` | #6DC09B     | Secondary actions                        |
| `green-500` | #4DB385     | Active tab indicators                    |
| `green-600` | #3F926D     | Button hover states                      |
| `green-700` | **#2D6A4F** | ⭐ **Primary — headers, buttons, icons** |
| `green-800` | #23523D     | Dark backgrounds                         |
| `green-900` | #153225     | Deep accents                             |
| `green-950` | #08120D     | Near-black                               |

### 🔴 Brand Colors — Red/Orange (Danger/Accent)

| Token     | Hex         | Usage                                   |
| --------- | ----------- | --------------------------------------- |
| `red-50`  | #FCECE9     | Alert backgrounds                       |
| `red-100` | #F6CBC0     | Light danger fills                      |
| `red-200` | #F1AA98     | Borders                                 |
| `red-300` | #EB886F     | Subtle warnings                         |
| `red-400` | **#E76F51** | ⭐ **Accent — logout, decline, alerts** |
| `red-500` | #E0451F     | Strong danger                           |
| `red-600` | #B83919     | Hover danger                            |
| `red-700` | #902C14     | Dark danger                             |
| `red-800` | #67200E     | Deep danger                             |
| `red-900` | #3F1309     | Near-black danger                       |
| `red-950` | #160703     | Darkest danger                          |

---

### 🧩 UI Component Patterns

```tsx
// ─── Page Layout ────────────────────────────────────────
<ScrollView className="flex-1 bg-gray-50">
  <View className="bg-green-700 px-6 pt-12 pb-6">
    <Text className="text-green-100 text-sm">Subtitle</Text>
    <Text className="text-white text-2xl font-bold mt-1">Page Title</Text>
  </View>
  {/* content */}
</ScrollView>

// ─── Card ────────────────────────────────────────────────
<View className="bg-white mx-4 mb-4 rounded-2xl p-4 shadow-sm">
  {/* card content */}
</View>

// ─── Primary Button ──────────────────────────────────────
<TouchableOpacity className="bg-green-700 flex-row items-center justify-center p-4 rounded-xl gap-2">
  <Feather name="check-circle" size={18} color="#fff" />
  <Text className="text-white font-bold text-base">Confirm</Text>
</TouchableOpacity>

// ─── Danger/Logout Button ────────────────────────────────
<TouchableOpacity className="bg-red-400 flex-row items-center justify-center p-4 rounded-xl gap-2">
  <Feather name="log-out" size={18} color="#fff" />
  <Text className="text-white font-bold text-base">Logout</Text>
</TouchableOpacity>

// ─── Outline Button ──────────────────────────────────────
<TouchableOpacity className="border border-green-700 flex-row items-center justify-center p-4 rounded-xl gap-2">
  <Feather name="calendar" size={18} color="#2D6A4F" />
  <Text className="text-green-700 font-bold text-base">View Bookings</Text>
</TouchableOpacity>

// ─── Input with Icon ─────────────────────────────────────
<View className="flex-row items-center bg-white border border-gray-200 rounded-xl px-3 py-3 gap-2 mb-3">
  <Feather name="mail" size={18} color="#888" />
  <TextInput className="flex-1 text-sm text-gray-800" placeholder="Email" />
</View>

// ─── Section Title ───────────────────────────────────────
<Text className="text-base font-bold text-gray-800 mb-2">Section Title</Text>

// ─── Info Row ────────────────────────────────────────────
<View className="flex-row items-center gap-2 mb-1">
  <Feather name="map-pin" size={14} color="#2D6A4F" />
  <Text className="text-sm text-gray-500">Benguet, Philippines</Text>
</View>

// ─── Verified Badge ──────────────────────────────────────
<View className="bg-green-50 px-3 py-1 rounded-full flex-row items-center gap-1 self-start">
  <Feather name="shield" size={12} color="#2D6A4F" />
  <Text className="text-green-700 text-xs font-semibold">Verified Organizer</Text>
</View>

// ─── Status Badge ────────────────────────────────────────
// Pending
<View className="bg-orange-100 px-3 py-1 rounded-full">
  <Text className="text-orange-500 text-xs font-semibold">Pending</Text>
</View>
// Confirmed
<View className="bg-green-100 px-3 py-1 rounded-full">
  <Text className="text-green-700 text-xs font-semibold">Confirmed</Text>
</View>
// Declined
<View className="bg-red-100 px-3 py-1 rounded-full">
  <Text className="text-red-400 text-xs font-semibold">Declined</Text>
</View>

// ─── Payment Info Row ────────────────────────────────────
<View className="flex-row items-center gap-2 bg-green-50 px-3 py-3 rounded-xl mb-2">
  <Feather name="smartphone" size={16} color="#2D6A4F" />
  <Text className="text-sm text-gray-700">GCash: 09XX-XXX-XXXX</Text>
</View>

// ─── Alert/Warning Box ───────────────────────────────────
<View className="flex-row items-center gap-2 bg-red-50 px-3 py-3 rounded-xl">
  <Feather name="info" size={14} color="#E76F51" />
  <Text className="text-xs text-red-400 flex-1">Down payment: ₱500 to reserve slot</Text>
</View>

// ─── Empty State ─────────────────────────────────────────
<View className="flex-1 justify-center items-center mt-20 gap-3">
  <Feather name="inbox" size={48} color="#ccc" />
  <Text className="text-lg font-bold text-gray-300">No items yet</Text>
  <Text className="text-sm text-gray-300">Items will appear here</Text>
</View>

// ─── Loading State ───────────────────────────────────────
<View className="flex-1 justify-center items-center">
  <ActivityIndicator size="large" color="#2D6A4F" />
</View>

// ─── Stats Card (Dashboard) ──────────────────────────────
<View className="flex-1 bg-white rounded-2xl p-4 items-center gap-1 shadow-sm">
  <Feather name="users" size={22} color="#2D6A4F" />
  <Text className="text-2xl font-bold text-green-700">0</Text>
  <Text className="text-xs text-gray-400 text-center">Total Bookings</Text>
</View>
```

---

## 🖼️ Icons — Feather ONLY

- ✅ **Always use:** `import { Feather } from '@expo/vector-icons'`
- ❌ **Never use:** `lucide-react-native` — incompatible with Expo SDK 54

| Purpose              | Icon             |
| -------------------- | ---------------- |
| Search               | `search`         |
| Location             | `map-pin`        |
| Rating / Trust Score | `star`           |
| Calendar / Date      | `calendar`       |
| Hiker / User         | `user`           |
| Organizer            | `compass`        |
| Confirm / Book       | `check-circle`   |
| Logout               | `log-out`        |
| Back                 | `arrow-left`     |
| Dashboard            | `grid`           |
| Trips / Map          | `map`            |
| Passport             | `award`          |
| SOS / Alert          | `alert-triangle` |
| Verified / Shield    | `shield`         |
| Payment / Bank       | `credit-card`    |
| GCash                | `smartphone`     |
| Add New              | `plus-circle`    |
| Settings             | `settings`       |
| Difficulty           | `bar-chart-2`    |
| Duration             | `clock`          |
| Slots / Group        | `users`          |
| Price / Tag          | `tag`            |
| Decline / Close      | `x-circle`       |
| Pending              | `clock`          |
| Safety               | `shield`         |
| Mountain / Triangle  | `triangle`       |
| Info                 | `info`           |

---

## 🔥 Firebase

### Config

```ts
// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  /* config here */
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### Rules

- ✅ Always import `auth` and `db` from `../../firebaseConfig`
- ✅ Use `auth.currentUser?.uid` for current user
- ✅ Always wrap in `try/catch/finally`
- ✅ Always set `setLoading(false)` in `finally`
- ❌ Never hardcode user IDs or credentials

### Collections

#### `users`

```ts
{
  name: string,
  email: string,
  phone: string,
  role: 'hiker' | 'organizer',
  createdAt: Timestamp
}
```

#### `trips`

```ts
{
  mountain: string,
  location: string,
  description: string,
  difficulty: 'Easy' | 'Moderate' | 'Hard',
  duration: string,
  slots: number,
  price: number,
  downpayment: number,
  gcash: string,
  bank: string,
  organizerId: string,   // Firebase Auth UID
  rating: number,
  createdAt: Timestamp
}
```

#### `bookings`

```ts
{
  tripId: string,
  hikerId: string,       // Firebase Auth UID
  tripName: string,
  location: string,
  price: number,
  downpayment: number,
  gcash: string,
  bank: string,
  selectedDate: string,
  status: 'pending' | 'confirmed' | 'declined',
  createdAt: Timestamp
}
```

---

## 🧱 Component Pattern (Standard Template)

```tsx
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function ScreenName() {
  const router = useRouter();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Firebase logic here
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2D6A4F" />
      </View>
    );

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-green-700 px-6 pt-12 pb-6">
        <Text className="text-green-100 text-sm">Subtitle</Text>
        <Text className="text-white text-2xl font-bold mt-1">Screen Title</Text>
      </View>
      {/* Content */}
    </ScrollView>
  );
}
```

---

## 🗺️ Navigation

```ts
import { useRouter, useLocalSearchParams } from "expo-router";

const router = useRouter();

// Navigate
router.push("/hiker/home");
router.replace("/"); // Always use replace() for logout

// Navigate with params
router.push({ pathname: "/hiker/trip-details", params: { tripId: trip.id } });

// Read params
const { tripId } = useLocalSearchParams();
```

---

## 👤 User Roles & Flows

### Hiker Flow

```
Welcome → Login/Register → Hiker Home
  → Trip Details → Booking → My Bookings
  → Passport (completed hikes)
  → Profile (account info + logout)
```

### Organizer Flow

```
Welcome → Login/Register → Organizer Dashboard
  → Add Trip → My Trips
  → Incoming Bookings (confirm/decline)
  → Profile (account info + logout)
```

---

## 💳 Payment System

- ❌ No in-app payment processing
- ✅ Organizers display GCash / bank details on trip
- ✅ Hikers pay organizers directly outside the app
- ✅ Down payment shown on booking screen
- ✅ Organizer manually confirms after receiving payment

---

## ✅ DO's & ❌ DON'Ts

### ✅ Always DO

- Use `className` with NativeWind utility classes
- Use `Feather` icons from `@expo/vector-icons`
- Use `expo-router` for all navigation
- Handle `loading`, `error`, and `empty` states on every screen
- Keep components small and focused (under 250 lines)
- Follow the folder structure (`app/hiker/`, `app/organizer/`)
- Use brand colors only (`green-700`, `red-400`)
- Use `try/catch/finally` for all async Firebase calls

### ❌ Never DO

- Use `StyleSheet.create()` — use NativeWind instead
- Use `lucide-react-native` — use Feather instead
- Use inline styles unless absolutely unavoidable
- Use colors outside the design system
- Mix Hiker and Organizer screens/logic
- Leave screens without loading or empty states
- Create components over 300 lines — split them
- Duplicate UI code — extract reusable components

---

## 🚧 Feature Status

| Feature                              | Status     |
| ------------------------------------ | ---------- |
| Welcome / Landing                    | ✅ Done    |
| Login & Register                     | ✅ Done    |
| Hiker Home (browse trips)            | ✅ Done    |
| Trip Details                         | ✅ Done    |
| Booking (save to Firestore)          | ✅ Done    |
| My Bookings — Hiker                  | ✅ Done    |
| Organizer Dashboard                  | ✅ Done    |
| Add Trip (save to Firestore)         | ✅ Done    |
| Organizer Bookings (confirm/decline) | ✅ Done    |
| Hiker Profile + Logout               | ✅ Done    |
| Organizer Profile + Logout           | ✅ Done    |
| Organizer My Trips                   | ⚠️ UI only |
| Digital Climb Passport               | ⚠️ UI only |
| Trust Score & Safety Badges          | ❌ Missing |
| SOS / Real-time Safety Alerts        | ❌ Missing |
| Social Adventure Circles             | ❌ Missing |
| Trip Matching / AI Recommendations   | ❌ Missing |
| Organizer Verification System        | ❌ Missing |
| Expo Go phone fix                    | ❌ Missing |

---

## 📝 Important Notes

- App is **Android only**
- Auth state resets on browser refresh (web dev only) — works fine on Android device
- Firestore is in **test mode** — update security rules before production
- Primary color: `green-700` → `#2D6A4F`
- Accent/danger color: `red-400` → `#E76F51`
- Design inspiration: Airbnb, modern travel/booking apps — clean, minimal, mobile-first
