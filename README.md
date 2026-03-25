# VaultSpark - DeFi Platform

A modern DeFi application built with React, TypeScript, and Firebase, featuring programmable liquidity, auto-compounding vaults, and dynamic fee models.

## 🚀 Features

- **Firebase Authentication** with Google sign-in
- **Firestore Database** for user profiles and transactions
- **Web3 Integration** with wallet connectivity
- **Modern UI** with shadcn/ui components and Tailwind CSS
- **TypeScript** for type safety
- **Vite** for fast development and builds

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Framework**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Web3**: Ethers.js + MetaMask

## 📋 Prerequisites

- Node.js 18+ & npm
- Git
- Firebase project (for production)

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/dhruv-college/Hack-Hustle-2026.git
cd Hack-Hustle-2026

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your Firebase config

# Start development server
npm run dev
```

## ⚙️ Environment Setup

1. **Create a Firebase project** at [Firebase Console](https://console.firebase.google.com/)
2. **Enable Authentication** (Google provider)
3. **Create Firestore Database**
4. **Copy your Firebase config** to `.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
2. **Connect to Vercel** 
3. **Add environment variables** in Vercel dashboard
4. **Deploy automatically**

```bash
# Deploy to Vercel
npm run build
```

### Other Platforms

```bash
# Build for production
npm run build

# Preview build
npm run preview
```

## 📁 Project Structure

```
├── src/
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React contexts (Auth, etc.)
│   ├── lib/           # Firebase config and utilities
│   ├── pages/         # Page components
│   └── hooks/         # Custom hooks
├── public/            # Static assets
└── contracts/         # Smart contracts
```

## 🔧 Firebase Security Rules

Update your Firestore rules to allow authenticated users:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /profiles/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /user_roles/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.
