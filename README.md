# Up Course App (React Native)

Up Course is a mobile learning platform built with React Native (Expo).
It allows users to explore programming courses, watch video lessons directly from YouTube, and track their learning progress using Firestore as the backend.
The project focuses on scalability, performance, and code readability suitable for beginner and intermediate developers.

---

## Overview

This application is a React Native version of the original web-based Up Course app.
It replicates and enhances the existing features with a mobile-first experience and integrates YouTube API for real-time video content along with Firebase for persistent data storage.

---

## Tech Stack

| Category         | Technology                                   |
| ---------------- | -------------------------------------------- |
| Framework        | React Native (Expo)                          |
| Navigation       | React Navigation – Drawer & Stack Navigation |
| Backend          | Firebase Firestore + Flask (Manufacturing)   |
| API Integration  | YouTube Data API v3                          |
| Styling          | NativeWind and React Native Paper (planned)  |
| State Management | React Context API (future: Redux )           |
| Language         | JavaScript (ESNext)                          |

---

## Features (Phase 1)

- Course listing: browse all available programming courses
- Search: find a course by name or topic
- Course details: fetch and display lessons from the YouTube API
- Favorites: save and manage favorite courses
- User authentication (planned): Firebase authentication
- Responsive UI for Android and iOS
- Firestore integration for storing user data and progress
- Manufacturing control center: suppliers, rolls, production orders, employee commissions

---

## Setup and Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Abdulrhman-Rabea/Up-Course-React-Native-version-.git
cd Up-Course-React-Native-version
```

### 2. Install Dependencies

````bash
npm install


### 3. Configure Environment Variables
Create a `.env` file in the root directory and add your keys:
```bash
YOUTUBE_API_KEY=your_youtube_api_key
FIREBASE_API_KEY=your_firebase_api_key
````

### 4. Run the Application

```bash
npx expo start
```

Then scan the QR code using the Expo Go app on your device.

---

## Manufacturing Operations Platform

The app now يتضمن لوحة تحكم كاملة لإدارة مصنع الملابس بما في ذلك الموردين، الرولات، أوامر الإنتاج، وحساب عمولات الموظفين. الواجهة مبنية باستخدام React Native Paper وتتكامل مع خادم Flask حديث يوفر REST API موحدة.

### قدرات رئيسية
- لوحة تحكم تعرض الملخص المالي، حالة المخزون، وأداء الموظفين.
- إدارة الموردين: بيانات الاتصال، الرولات الموردة، وسجل الاستخدام.
- مراقبة الرولات: الطول المتبقي، التكلفة، ونسبة الاستهلاك.
- تسجيل أوامر الإنتاج مع حساب تلقائي لاستهلاك القماش، التكلفة، والأرباح.
- تتبع عمولات الموظفين وإجمالي القطع المنتجة لكل موظف.

## API and Backend Setup

### YouTube API

1. Visit Google Cloud Console
2. Enable YouTube Data API v3
3. Generate an API key and add it to your `.env` file

### Firebase Firestore

1. Go to Firebase Console
2. Create a new project
3. Enable Firestore Database and Authentication
4. Add your Firebase configuration in `/services/firebase.js`

### Flask Manufacturing Backend

1. انتقل إلى مجلد الواجهة الخلفية:
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # على ويندوز: .venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. أنشئ قاعدة البيانات (سيتم إنشاء الجداول تلقائياً عند أول تشغيل). أسهل طريقة هي استخدام سكريبت التهيئة السريع:
   ```bash
   python -m backend.seed
   ```
   أو يمكنك تشغيل الخادم مباشرة وسيقوم بإنشاء قاعدة البيانات الفارغة.
3. شغل الخادم:
   ```bash
   flask --app backend.app:create_app run --host 0.0.0.0 --port 5000
   ```
4. تأكد أن تطبيق Expo يشير إلى نفس العنوان (يمكن تعديل المتغير في `app.json` تحت `extra.MANUFACTURING_API_URL`).

---

## Future Enhancements

- Firebase Authentication (Google or Email sign-in)
- Dark mode support

---

## Development Standards

- Clean, maintainable, and well-documented code
- Reusable UI components and modular services
- Scalable navigation structure (Drawer → Stack → Tabs )
- Responsive design for multiple device sizes
- Consistent naming conventions and folder organization

---

## License

This project is open source and available under the MIT License.
