# CyberNova Analytics Mobile App

BSc Mobile and Web Technologies - CET333 Product Development

## Overview

CyberNova Analytics Ltd mobile application - an AI-powered cybersecurity assistant that enables customers to interact with an AI virtual assistant, with smart escalation to human staff when needed.

## Features Implemented

### Core Requirements
- **User Registration** - Collects name, email, phone, company, country, service type with full validation
- **Data Privacy Consent** - Explicit acceptance of Terms & Privacy Policy
- **AI Chat Interface** - Powered by OpenRouter AI (Llama 3.1 8B) with contextual responses
- **Human Escalation** - Automatic keyword detection + manual "Connect to Human" button
- **Demo Scheduling** - Date/time selection for consultation bookings
- **Session Management** - Login state maintained during app session
- **Onboarding** - 3-slide introduction to app features
- **Dark Theme** - Professional cybersecurity UI with blue/cyan palette

### Screens
1. **SplashScreen** - Animated brand launch
2. **OnboardingScreen** - 3-slide feature introduction
3. **LoginScreen** - Secure authentication (mock)
4. **RegisterScreen** - New user registration with service selection
5. **HomeScreen** - Dashboard with threat stats, quick actions, scan summary
6. **ChatScreen** - AI assistant with typing indicator, character counter, human transfer
7. **ServiceRequestScreen** - Risk assessment form with demo scheduling
8. **WebinarScreen** - Upcoming/past webinars with registration
9. **ProfileScreen** - User profile, stats, interests management
10. **SettingsScreen** - App preferences, toggles, logout

## Technology Stack

- **Framework**: React Native with Expo (v54)
- **Language**: JavaScript (React Hooks)
- **UI Library**: Expo Linear Gradient, Ionicons, SafeAreaContext
- **Backend & Auth**: Firebase Authentication + Firestore Database
- **AI Integration**: OpenRouter API (Meta Llama 3.1 8B Instruct)
- **State Management**: React Context (AuthContext)
- **Navigation**: Programmatic navigation via props (no React Navigation dependency)

## Firebase Setup (Already Configured)

The app uses Firebase project: **solentra-188bd**

Collections:
- `users` – User profiles (name, email, phone, company, country, serviceType)
- `conversations` – Chat sessions (userId, serviceType, status, timestamps)
  - Subcollection: `messages` (sender, text, timestamp)
- `service_requests` – Demo/assessment requests (user + service details)

Security rules defined in `firestore.rules`.

## Running the App

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Expo Go app on physical device OR Android/iOS emulator

### Installation
```bash
# Navigate to project directory
cd cybernovafinal

# Install dependencies
npm install

# Start Expo development server
npm start
```

### Running on Device
- **Expo Go**: Scan QR code from terminal with Expo Go app
- **Android Emulator**: Press `a` in terminal or `npm run android`
- **iOS Simulator**: Press `i` in terminal or `npm run ios` (macOS only)

## Testing the Features

### Registration Flow
1. Launch app → Splash screen (2s) → Onboarding (3 slides) → Login
2. Tap "Create Account"
3. Fill all fields (required): name, email, phone, company
4. Select country (chip selection)
5. Select service type (radio buttons)
6. Check privacy consent checkbox
7. Set password (min 6 chars)
8. Tap "Create Secure Account" → Success → Navigate to Home

### Chat Flow
1. From Home, tap "AI Assistant" quick action
2. Type a message (max 500 chars, counter shown)
3. Observe typing indicator while AI processes
4. Send "I need a human" to trigger automatic escalation
5. OR tap red "Connect to Human" button to manually transfer
6. Human transfer modal appears, then human agent joins chat

### Demo Scheduling
1. From Home, tap "Assessment" quick action
2. Fill in contact details, select sector
3. Choose "Schedule Consultation" service
4. Date auto-selected (3 days ahead, 10:00 AM)
5. Tap "Change Date" to modify (not implemented in demo)
6. Submit → Confirmation screen shows scheduled datetime

### Profile & Settings
- Edit profile fields (toggles edit mode)
- Manage interests (toggle chips)
- Adjust app settings (toggles are visual only)
- Sign out returns to Login

## Known Limitations

- **No persistent backend**: User data & conversations stored in memory only; reset on app restart
- **API key exposed**: OpenRouter key hardcoded for demo purposes; in production use backend proxy
- **No real authentication**: Mock login/register with simulated delay
- **Date picker simplified**: Demo date auto-set; no native picker UI (would require @react-native-community/datetimepicker)
- **No Firebase integration**: Conversation history not persisted to cloud
- **No actual email/SMS**: Contact details stored only in state

## Portfolio Report Sections Completed

1. ✅ Requirements Specification (FRs & NFRs)
2. ✅ Project Schedule & Gantt chart
3. ✅ Client Contact Records (3 meetings documented)
4. ✅ Methodology (Agile/Scrum with sprint breakdown)
5. ✅ Solution Design (architecture, UI wireframes, database schema, security)
6. ⚠️ Testing & Evaluation (test cases written, results to be documented)
7. ⚠️ Technical Deployment (setup instructions here)
8. ⚠️ Critical Reflection (to be written)

## Demo Video Outline (for submission)

1. **Introduction** (10s): Name, student ID, module, project overview
2. **Splash & Onboarding** (20s): Show animated splash, 3 onboarding slides
3. **Registration** (30s): Fill form, validation errors, success navigation
4. **Dashboard** (20s): Home screen stats, quick actions
5. **AI Chat** (30s): Send messages, typing indicator, context responses
6. **Human Escalation** (20s): Press "Connect to Human" button, modal
7. **Demo Scheduling** (25s): Service request with auto-date, confirmation
8. **Webinars** (15s): Browse upcoming webinars, register
9. **Profile & Settings** (20s): Edit profile, toggle settings, logout
10. **Conclusion** (10s): Summary, features demonstrated, reflection

Total: ~2.5 minutes

## Development Notes

- Built over 12-week period part-time
- Client (tutor) meetings at Weeks 3, 6, 10 for feedback & sign-off
- Methodology: Agile sprints with iterative feature delivery
- UI/UX: Professional dark theme following brand guidelines (CyberNova blue/cyan)
- Security: HTTPS API calls, no hardcoded credentials in production (demo only)

---

**Student**: Aobakwe Ramogojwana (MTEC22-005)
**Module**: CET333 Product Development
**Institution**: University of Sunderland / BSc Mobile and Web Technologies
**Submission**: Week 12, 2025/6
