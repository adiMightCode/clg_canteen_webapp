# 🧠 Project Internal Logic (KNOWN.md)

This file acts as a deep architectural brain-dump of the Foodie App. It exists to map strict operational philosophies natively established across the codebase preventing any developers from accidentally contaminating the data-flow logic or UX bounds.

---

## 1. 🏗️ ARCHITECTURE & STATE

### State Management
- **AuthContext**: Only concerned with user *identity*. It executes an `onAuthStateChanged` listener. If a user is active, it reaches into the `users` Firestore collection to harvest the specific `role`, `name`, and `phone`. Crucially, it manages **no navigational routing**, keeping the state purely informational.
- **Expo Router & Route Guarding**: The responsibility of navigation sits strictly within `app/_layout.tsx` acting as a global layout wrapper and `app/index.tsx`. The layout mounts the Context globally, while `app/index.tsx` detects the user role payload and throws a `router.replace` specifically matching their group stack.

### Design System Abstractions
The app has fully shed standard React Native `<Button>` and `<TouchableOpacity>` primitives. The interface is exclusively powered through `theme.ts` coupled with `AnimatedButton` and `AnimatedCard`. All layouts natively scale against `bounces={true} overScrollMode="always"`. 

---

## 2. 🔄 COMPLETE APP FLOW

### Auth Flow
1. User logs in -> Firebase registers session.
2. `AuthContext` sees `user.uid` -> Fetches the user doc to resolve the `role`.
3. `app/_layout.tsx` / `app/index.tsx` observes the resolved context block.
4. User is pushed definitively to `/student/`, `/teacher/`, or `/canteen/`.

### Order Creation (Consumer)
1. Consumer taps floating "+" components passing objects to the global `CartContext`.
2. Transition to `checkout.tsx` prompts optional configuration for logical fields determining "Campus Context".
3. Place Order triggers an `addDoc` to the `orders` collection writing a Zero-Trust Initialization payload (Payment status enforces `pending` heavily, irrespective of user state).

### Order Fulfillment (Canteen)
1. Canteen `index` intercepts the new `pending` document.
2. Lifecycle proceeds: `Accept` -> `Cooking`. 
3. `Cooking` transitions to `Ready`. At this junction, the standard progression stops.

---

## 3. 💰 PAYMENT SYSTEM (CRITICAL)

The payment architecture fundamentally separates *physical food* from *financial status*.
You can hand a teacher food, but mentally log the transaction as an overdue financial request mathematically isolated from whether the food was eaten.

### The Two Variables
- `paymentStatus`: Simple String. E.g., `pending`, `paid`.
- `paymentDecision`: Nullable String. Values: `null`, `paid`, `unpaid`.

### Cashier Enforcement
When food hits `status === 'ready'`, the physical item is done. However, **the Order is not fulfilled** until the cashier makes a `paymentDecision`. 
- **Immediate Payment**: Cashier selects "Paid". System patches `paymentDecision: 'paid'`, `paymentStatus: 'paid'`, `paidAt: serverTimestamp()`.
- **Delayed ("Tab") Payment**: Cashier selects "Unpaid". System patches `paymentDecision: 'unpaid'`, `paymentStatus: 'pending'`, `paidAt: null`.

### Unpaid Banners
If an order is intentionally flagged as `unpaid`, it remains in a floating debt state on the user's dashboard. A live aggregator maps all user-owned records. If `status !== 'cancelled' && status !== 'declined'` AND `paymentDecision === 'unpaid'`, the total is added to a massive warning banner.

---

## 4. 🚫 NON-CHARGEABLE RECORD RULES

A crucial math rule exists in consumer `orders.tsx`: **Declined and Cancelled Orders are never calculated against active debt boundaries.**
If a user forces a cancellation within the accepted 3-minute tolerance window, or an Admin rejects an order manually due to lack of stock, that monetary payload exists exclusively for read-only history and dies financially.

---

## 5. 📊 DATA STRUCTURE (FIRESTORE)

### Collection: `orders`
The master document schema handling the absolute source of truth for transactions:
- `userId` (String) - Firebase Auth UID linker.
- `userName`, `userRole` (String) - Duplicated metadata to drastically reduce read queries.
- `items` (Array) - Flat catalog of objects `{id, name, price, quantity}`.
- `totalAmount` (Number) - Net value evaluated at initialization.
- `status` (String) - Physical lifecycle: `pending | declined | cancelled | cooking | ready`.
- `deliveryMode` (String) - `pickup | delivery`.
- `campus`, `roomNumber` (String) - Delivery spatial contexts.
- **Payment Block**:
  - `paymentDecision` ('paid' | 'unpaid' | null)
  - `paymentStatus` ('pending' | 'paid')
  - `paidAt` (Timestamp | null)
- `timestamp` (Timestamp) - Core reference point defining lifecycle creation.

---

## 6. ⚠️ RULES TO NEVER CROSS

1. **Do not put routing inside Context files.** Expo Router throws massive unmounted context warnings. 
2. **Never intertwine Orders and Payments.** Changing a status to `ready` shouldn't magically set it to `paid`. They are two entirely isolated funnels mathematically managed inside Firestore endpoints.
3. **Do not use native colors / hex.** All aesthetic touches must derive from `constants/theme.ts`.
4. **Never hard delete an order.** Cancelled/Declined statuses are soft deletes for tracking volume metrics cleanly.

---

## 7. 🧠 HOW TO ONBOARD FAST

1. Read `app/_layout.tsx` -> Notice the `useEffect` blocking root behavior dynamically. This is the App's brain.
2. Read `context/AuthContext.tsx` -> Notice how simple the block is. It just watches Firebase.
3. Read `app/student/(tabs)/checkout.tsx` -> Notice how a new complex Firestore doc is generated.
4. Read `components/CanteenOrderCard.tsx` -> Study the explicit separation of the buttons between cooking lifecycles and payment decision lifecycles.

---

## 8. 📁 FILE STRUCTURE

```text
app/
  _layout.tsx
  index.tsx
  student/
    (tabs)/
      index.tsx
      checkout.tsx
      history.tsx
  teacher/
  canteen/

components/
  CanteenOrderCard.tsx
  AnimatedButton.tsx
  AnimatedCard.tsx

context/
  AuthContext.tsx
  CartContext.tsx

constants/
  theme.ts

utils/
```

---

## 9. 🧭 NAVIGATION STRUCTURE

```text
/
 → index.tsx (redirect logic)
 → /student
 → /teacher
 → /canteen
```

---

## 10. 🔍 FIRESTORE QUERY PATTERNS

- **Real-time listeners (`onSnapshot`)**: Used extensively to prevent manual refreshing and keep dashboards extremely volatile and up-to-date.
- **Filtering logic**:
  - `userId` matches are strictly enforced for `/student` and `/teacher` queries to isolate data securely.
  - Canteen apps execute global fetches ignoring `userId` to capture the entire active payload.
- **Sorting**: Queries lean on `timestamp` logic rendering `desc` (latest first) to organize history queues correctly.

---

## 11. 🔄 STATE FLOW

1. **`CartContext`** → Holds strictly volatile, local-memory arrays tracking momentary quantities.
2. **`checkout.tsx`** → Reads `CartContext` variables and transcribes them into absolute cloud storage (`Firestore`).
3. **Firestore** → Dispatches `onSnapshot` pings universally hitting hooked clients. Real-time updates reflect across UI boundary layers automatically.
4. **`AuthContext`** → Bootstraps logic distributing exact role credentials globally enabling or restricting behaviors.

---

## 12. ⚠️ ERROR HANDLING STRATEGY

- **Firestore Operations**: Wrapped globally in `try/catch` handlers preventing unhandled Native crashes.
- **Duplicate Prevention**: State-locking buttons (`loading` indicators mapped against `isSubmitting` bounds) block aggressive double tap injections.
- **UI Feedback**: Standardized iOS/Android native `Alert` popups mapping execution success or catching failures.
- **Safe Handling**: Null and undefined states handled via TypeScript optionals operators `?.` or explicit `|| null` definitions preventing critical crashes on historical data.

---

## 13. 🧩 COMPONENT RESPONSIBILITIES

- **CanteenOrderCard**: Central brain handling complex conditional order lifecycle button-rendering plus isolated payment action mutations.
- **AnimatedButton**: Reusable `TouchableOpacity` mapping custom physical bounces substituting standard buttons universally.
- **AnimatedCard**: Reusable surface UI container executing the identical visual bouncing mechanics on lists interactions.
- **Screens**: Grouped via role directories guaranteeing absolute strict permissions without intermingling feature boundaries.

---

## 14. 🔐 ROLE PERMISSIONS

- **Student/Teacher**:
  - Place orders
  - View history
  - *Cannot* modify payment status
- **Canteen**:
  - Accept/Decline orders
  - Update physical status (`cooking`, `ready`)
  - Enforce payment boundaries and update ledger endpoints

---

## 15. ⚡ PERFORMANCE NOTES

- **Lists**: Absolute reliance on `FlatList` component avoiding massive memory fragmentation common using mapped array spans natively.
- **Render Avoidance**: Components mapped tightly attempting to avoid extraneous re-renders during state mutations.
- **Physics Engine**: Avoided heavy Lottie or Reanimated payloads preferring native `Animated` APIs mapping extremely lightweight and fluid micro-interactions.

---

## 16. 🎨 DESIGN SYSTEM DETAILS

- **Theme Lock**: All spacing, fonts, and colors enforce constraints imported exclusively from `constants/theme.ts`.
- **Aesthetic**: Employs a strict rounded UI philosophy coupled with aggressively soft shadows rendering an "Apple-like" minimal aura.
- **Interactions**: Highly receptive UI pressing loops reacting immediately mapping micro hover bounces.

---

## 17. 🧪 TESTING NOTES

When editing features or debugging, strictly adhere to validating the complete cycle:
- Test the full physical lifecycle sequence sequentially (Order -> Accept -> Cooking -> Ready).
- Test extreme edges around payment states (Paid immediately vs unpaid vs delayed clearing).
- Test rapid Cancellation/Decline tolerances observing correct calculations mapping accurately.
- Ensure rigorous testing matching multiple auth profiles verifying isolation paths natively enforcing Route bounds.

---

## 18. 🔄 EDGE CASES

- **Double Clicks**: Addressed directly inside action wrappers binding state logic locking mechanisms visually disabling interaction.
- **Duplicate Orders Prevention**: Empty carts map strict conditional blocks preventing null `addDoc` submissions.
- **Payment Delay Limits**: Supported inherently via separating physical readiness (`ready`) mapped against decoupled isolated `paymentDecision` variables preventing stale dependencies.

---

## 19. 📦 DEPENDENCIES & CONFIG

- **Platform Version**: Geared specifically mirroring configurations tailored natively for Expo compatibility.
- **Firebase Assumption**: Uses explicitly mapped web environment integration strings supporting standard read/write database rules inside Firestore rules engines.
- **Router Logic**: Maps directly into strict implicit configurations deployed via Context loading configurations tied rigidly to `expo-router`.
