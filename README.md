# OmniClalc - Advanced Calculator with Mobile Support

A modern, high-performance calculator application with both basic and advanced scientific capabilities, designed with a clean UI/UX and optimized for speed, accuracy, and usability. Built with React, TypeScript, and Capacitor for web, Android, and iOS.

![OmniClalc Calculator](https://img.shields.io/badge/OmniClalc-Calculator-blue)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6)
![Capacitor](https://img.shields.io/badge/Capacitor-5.0-119EFF)

## Features

### Core Calculator (Basic)
- Standard operations: addition, subtraction, multiplication, division
- Percentage, square, square root
- Memory functions: M+, M-, MR, MC
- Clear (C), All Clear (AC), backspace
- Real-time calculation preview
- Keyboard input support

### Scientific Calculator
- Trigonometric functions: sin, cos, tan (degree/radian toggle)
- Inverse trig functions
- Logarithmic functions: log, ln
- Exponents and powers
- Factorial, permutations, combinations
- Constants: π, e
- Expression evaluation with history

### Advanced Features
- Calculation history with search and filters
- Save/bookmark important calculations
- Export results (PDF, text)
- Unit converter (length, weight, temperature, speed, data)
- Currency converter (with demo rates)
- Time/date calculator (coming soon)
- Programmer mode (binary, octal, hexadecimal conversions, bitwise operations)
- AI assistant (demo mode with step-by-step explanations)
- OCR scanner for handwritten math problems (demo mode)
- Themes: Dark/light mode + 6 accent colors
- PWA support

### Math Arena Game
- Speed Run: Solve as many problems as you can in 60 seconds
- Puzzle Mode: Logic and pattern problems
- Boss Level: Complex multi-step challenges
- Daily Challenge: New challenge every day
- XP and leveling system
- Streak counter
- Achievements system
- Unlock themes by leveling up

### Mobile Features
- Native Android and iOS apps via Capacitor
- Haptic feedback support
- Camera integration for OCR scanner
- Native status bar and splash screen
- Optimized for mobile screens and touch gestures

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand (with persistence)
- **Animation**: Framer Motion
- **Math Engine**: Math.js
- **Mobile**: Capacitor (Android + iOS)
- **Charts**: Recharts
- **PDF Export**: jsPDF
- **OCR**: Tesseract.js (ready for integration)

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Android Studio (for Android development)
- Xcode (for iOS development - macOS only)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd claculator-basic

# Install dependencies
npm install
```

### Web Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Mobile Development

#### Android

```bash
# Build the web app and sync with Android
npm run mobile:android

# Or step by step:
npm run build
npx cap sync android
npx cap open android
```

#### iOS (macOS only)

```bash
# Build the web app and sync with iOS
npm run mobile:ios

# Or step by step:
npm run build
npx cap sync ios
npx cap open ios
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run test` | Run Vitest tests |
| `npm run mobile:sync` | Sync web build with mobile platforms |
| `npm run mobile:android` | Run on Android device/emulator |
| `npm run mobile:ios` | Run on iOS device/simulator |
| `npm run mobile:open:android` | Open Android project in Android Studio |
| `npm run mobile:open:ios` | Open iOS project in Xcode |

## Project Structure

```
├── android/              # Android native project
├── ios/                  # iOS native project (macOS only)
├── public/               # Static assets
├── src/
│   ├── components/       # React components
│   │   ├── ui/          # UI components (Button, etc.)
│   │   └── Layout.tsx   # App layout with navigation
│   ├── lib/             # Utility functions
│   ├── pages/           # Page components
│   │   ├── Calculator.tsx
│   │   ├── Scientific.tsx
│   │   ├── History.tsx
│   │   ├── Converters.tsx
│   │   ├── Programmer.tsx
│   │   ├── MathArena.tsx
│   │   ├── AIAssistant.tsx
│   │   ├── OCRScanner.tsx
│   │   └── Settings.tsx
│   ├── stores/          # Zustand state stores
│   │   ├── calculatorStore.ts
│   │   ├── themeStore.ts
│   │   ├── gameStore.ts
│   │   └── mobileStore.ts
│   ├── types/           # TypeScript type definitions
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── capacitor.config.ts   # Capacitor configuration
├── tailwind.config.js  # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

## Architecture

### State Management
- **Theme Store**: Manages dark/light mode and accent colors
- **Calculator Store**: Handles calculator logic, memory, and history
- **Game Store**: Manages Math Arena progress, XP, and achievements
- **Mobile Store**: Handles native mobile features (haptics, keyboard, etc.)

### Component Structure
- **Layout**: Navigation sidebar/header with responsive design
- **Calculator**: Basic calculator with keypad and display
- **Scientific**: Extended keypad with scientific functions
- **History**: Searchable list with export functionality
- **Converters**: Multi-category unit and currency converter
- **Programmer**: Base conversions and bitwise operations
- **MathArena**: Game interface with problem solving
- **AIAssistant**: Chat interface for math explanations
- **OCRScanner**: Image upload and text recognition
- **Settings**: App configuration and preferences

## Features in Detail

### Math Arena Game
The built-in game makes math practice engaging:

1. **XP System**: Earn XP for correct answers
2. **Leveling**: Level up by accumulating XP (100 XP base, 1.5x multiplier per level)
3. **Achievements**: Unlock achievements for milestones
4. **Themes**: Unlock accent colors by reaching level thresholds:
   - Blue: Level 5
   - Purple: Level 10
   - Green: Level 20
   - Orange: Level 35
   - Pink: Level 50

### Mobile Capabilities
- **Haptics**: Vibration feedback on button presses
- **Camera**: Native camera access for OCR scanning
- **Status Bar**: Dynamic status bar styling
- **Splash Screen**: Branded launch experience
- **Safe Areas**: Proper handling of notches and home indicators

## Building for Production

### Web
```bash
npm run build
```
Output: `dist/` folder ready for deployment

### Android APK
```bash
npm run mobile:android:build
```
Output: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

### iOS IPA
```bash
npm run mobile:ios:build
```
Requires proper signing configuration in Xcode

## Customization

### Adding New Themes
Edit `src/stores/themeStore.ts`:
1. Add new theme option to the union type
2. Add corresponding CSS class in `src/index.css`
3. Update level unlock requirements in `src/stores/gameStore.ts`

### Adding New Units to Converter
Edit `src/pages/Converters.tsx`:
1. Add new unit to the `categories` array
2. Define conversion rates relative to base unit
3. Add special conversion logic for temperature if needed

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- [Math.js](https://mathjs.org/) for robust mathematical operations
- [Capacitor](https://capacitorjs.com/) for native mobile capabilities
- [shadcn/ui](https://ui.shadcn.com/) for accessible UI components
- [Framer Motion](https://www.framer.com/motion/) for smooth animations
- [Lucide](https://lucide.dev/) for beautiful icons

---

Made with ❤️ for math enthusiasts


## Project documentation

- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
