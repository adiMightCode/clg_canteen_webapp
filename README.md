# 🍎 Foodie App - College Canteen Ordering System

## 1. Project Overview
Foodie is a full-stack, role-based food ordering application built natively for university and college campuses. It bridges the gap between campus canteens and students/teachers by offering a highly efficient, real-time ordering and queue management system. 

Designed with an ultra-premium "80s minimalist Apple-like" design system, it provides butter-smooth interactions, rich animated feedback, and highly readable status indicators.

**Target Audience:**
- **Students**: Place orders for pickup or delivery immediately.
- **Teachers**: Specialized view identical to students, with the system inherently trusting them for delayed "tab" payments.
- **Canteen Staff**: Manage live incoming orders, update statuses through custom dashboards, toggle item availability, and resolve payment decisions.

---

## 2. Core Features
- **Role-Based Authentication & Guarding**: Secure user identity flow redirecting immediately to custom dashboard boundaries (Student / Teacher / Canteen).
- **Cart & Order System**: Rich responsive context allowing users to add/subtract quantities via a floating interactive checkout bar.
- **Delivery Configuration**: Pick between "Pickup" or "Delivery". Delivery forces the user to specify distinct campus sectors (e.g. RG / IG) and exact Room Numbers.
- **Granular Payment Engine**:
  - Unpaid vs Paid lifecycle separates from the actual "Cooking -> Ready" lifecycle.
  - Generates calculated "Pending Due Amounts" aggressively flagged via persistent banners on user dashboards.
  - "Post-Ready Payments": Cashiers decide if an item is "Paid" or "Unpaid" strictly *after* the food is ready.
- **Live Canteen Dashboard Management**: Admins can approve/decline incoming entries, manage an active menu catalog (with image support), toggle switch stock availabilities, and trace historical fulfilled orders.
- **Realtime Syncing**: Everything is built on real-time snapshot listeners using Firebase Cloud Firestore, preventing manual refresh necessities.

---

## 3. Tech Stack
- **Framework**: React Native with Expo
- **Routing**: Expo Router (File-based routing)
- **Backend**: Firebase Cloud Firestore (Database) & Firebase Auth (Authentication)
- **UI System**: Vanilla `Animated` hooks mapping custom physics. Strict reliance on a centralized Design System `constants/theme.ts`.

---

## 4. App Flow (High-Level)
1. **Gatekeeping**: `app/_layout.tsx` mounts and actively watches Auth states. `app/index.tsx` functions purely as a router interceptor.
2. **Login/Signup**: Standard credentials load user docs to retrieve the `role` enum.
3. **Consumer Flow (Student/Teacher)**:
   - `index.tsx`: List of active available menu items parsed directly via snapshot.
   - `checkout.tsx`: Calculates totals, enforces mode/campus conditions, and deposits a `pending` payload into Firestore.
   - `orders.tsx`: Real-time history fetching. Exposes the Unpaid banner.
4. **Canteen Staff Flow**:
   - `index.tsx`: Only surfaces orders that are active (`pending`, `cooking`, `accepted`) or `ready` but pending a formal cashier payment decision.
   - `manageMenu.tsx`: Catalog interface for the menu schema.

---

## 5. Installation Steps
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Configure Firebase**:
   Ensure `firebaseConfig.js` is populated with valid web integration keys holding rulesets matching standard read/write policies.
3. **Run the Project**:
   ```bash
   npx expo start
   ```
   *Note: Use the 'c' command character clear the Metro bundler cache if UI changes are stubborn.*

---

## 6. Folder Structure
```text
/app
 ├── _layout.tsx         # Global wrap, context mounting, auth guardian
 ├── index.tsx           # Switch-rail interceptor pointing to role tabs
 ├── login.tsx / signup.tsx / setup-profile.tsx 
 ├── /student            # Student tab routing
 ├── /teacher            # Teacher tab routing
 └── /canteen            # Admin/Canteen tab routing
/components
 ├── AnimatedButton.tsx  # Centralized physics-based bouncy button primitive
 ├── AnimatedCard.tsx    # Centralized physics-backed card primitive
 ├── StatusBadge.tsx     # Colored pill logic mapper
 └── ... specific feature cards
/context
 ├── AuthContext.tsx     # Provides generic User identity footprint
 └── CartContext.tsx     # Provides volatile runtime cart calculations
/constants
 └── theme.ts            # The definitive UI rules (COLORS, RADIUS, TYPOGRAPHY)
```

---

## 7. Future Improvements
- Implement integrated RazorPay/Stripe natively directly inside the pending payment banners.
- Introduce Push Notifications for "Order Ready" lifecycle changes.
- Add daily revenue metric charts directly to Canteen History boards.
