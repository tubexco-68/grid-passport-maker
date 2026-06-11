# Grid Passport Maker AI

A smart passport photo application that automatically arranges passport photos in a grid format on 3x5 inch photo paper using AI-powered features.

## Features

- **20+ Passport Size Standards**: USA, UK, Canada, Australia, India, China, Japan, Brazil, South Africa, and more
- **Grid Options**: 4, 6, 8, 9, 12 photos per 3x5 sheet
- **AI Features**:
  - Face detection and auto-centering
  - Background removal (on-device)
  - Photo enhancement (brightness, contrast, saturation)
  - Compliance checking (face size, expression, background)
- **Export Options**: PDF, PNG, JPEG
- **Print Ready**: Direct print functionality
- **Cross-Platform**: Desktop (Electron) + Web (PWA)

## Installation

### Prerequisites
- Node.js 18+
- pnpm

### Clone Repository
```bash
git clone https://github.com/yourusername/grid-passport-maker.git
cd grid-passport-maker
pnpm install
```

### Development
```bash
# Start development server (web + desktop)
pnpm dev

# Build for production
pnpm build

# Build for specific platforms
pnpm build:win    # Windows
pnpm build:mac    # macOS
pnpm build:linux  # Linux
```

## Technology Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Desktop | Electron 32 |
| State Management | Zustand |
| Styling | Tailwind CSS + shadcn/ui |
| AI/ML | MediaPipe + ONNX Runtime |
| Image Processing | Fabric.js |

## Project Structure

```
grid-passport-maker/
├── packages/
│   ├── passport-core/      # Passport sizes & grid engine
│   └── ai-engine/          # AI services (face detection, BG removal)
├── apps/
│   ├── web/              # Web application (PWA)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── contexts/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── store/
│   │   │   └── utils/
│   │   ├── public/        # AI models
│   │   └── assets/        # Images/icons
│   └── desktop/          # Electron wrapper
│       ├── src/
│       │   ├── main.ts
│       │   └── preload.ts
│       └── public/        # App icons
└── README.md
```

## Usage

### 1. Select Country
Choose your country to get the correct passport photo dimensions.

### 2. Choose Grid
Select how many photos you want on a 3x5 sheet (4, 6, 8, 9, or 12).

### 3. Configure Settings
Set orientation (portrait/landscape) and resolution (300/600 DPI).

### 4. Upload Photos
Drag and drop or upload photos to be arranged in the grid.

### 5. AI Processing
Automatically:
- Detect and center faces
- Remove backgrounds
- Enhance photo quality
- Check compliance

### 6. Export & Print
Save as PDF, PNG, or JPEG, or print directly.

## License

MIT
