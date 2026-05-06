# Payment Gateway Assignment

A simulated frontend payment gateway application built to demonstrate form validation, state management, and API polling mechanisms.

## Tech Stack
- **Framework:** Next.js (App Router)
- **UI Library:** React
- **State Management:** Zustand
- **Language:** TypeScript
- **Styling:** Vanilla CSS (Inline & Global)

---

## Setup Instructions

1. **Install Dependencies**
   Run the following command to install the necessary packages (`next`, `react`, `zustand`, etc.):
   ```bash
   npm install
   ```

2. **Environment Configuration**
   The project requires a `.env.local` file at the root directory to store configurable variables. You can create one and add the following default configuration:
   ```env
   # API and Storage
   PAYMENT_API_BASE_URL=http://localhost:3000
   NEXT_PUBLIC_HISTORY_STORAGE_KEY=payment_history
   NEXT_PUBLIC_MAX_PAYMENT_AMOUNT=1000000

   # Retry and Timeout config
   NEXT_PUBLIC_MAX_RETRIES=3
   NEXT_PUBLIC_PAYMENT_TIMEOUT_MS=6000

   # Simulated Gateway Probabilities (Server-Side Only)
   GATEWAY_TIMEOUT_THRESHOLD=0.15
   GATEWAY_FAILURE_THRESHOLD=0.40
   
   # Simulated Gateway Delays (ms)
   GATEWAY_TIMEOUT_DELAY_MS=8000
   GATEWAY_FAILURE_DELAY_MS=800
   GATEWAY_SUCCESS_DELAY_MS=1200
   ```

3. **Run the Development Server**
   Start the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## Assumptions Made

1. **Simulated Backend:** Since there is no real payment processor (like Stripe), the API route (`/api/pay`) acts as a mock backend. It uses `Math.random()` and the configured `.env` thresholds to artificially simulate real-world scenarios (60% success, 25% failure, 15% timeout).
2. **Local Persistence:** The transaction history relies on the browser's `localStorage` rather than a remote database. This ensures history persists across page reloads without requiring a full database setup for the scope of the assignment.
3. **Card Validation:** The card number validation strictly enforces the Luhn algorithm. Card type detection (Visa, Mastercard, Amex) determines the formatting (e.g., Amex is 4-6-5 format and has a 4-digit CVV, others use 4-4-4-4 and a 3-digit CVV). 
4. **File System Casing:** Standardized folder names to lowercase (e.g., `hooks`, `utils`) to prevent strict-casing import collisions that often break builds when deploying from macOS to case-sensitive Linux servers.

---

## Future Improvements (Given More Time)

If I had more time to expand upon this project, I would focus on:

1. **Comprehensive Testing:** 
   - Write unit tests using Jest/Vitest for utility functions (Luhn algorithm, validations, formatting).
   - Write End-to-End (E2E) tests using Cypress or Playwright to simulate user journeys through the payment, retry, and history flows.
2. **Micro-Animations & UX Polish:** 
   - Add a 3D flip animation to the Card Preview so that it physically turns over to reveal the CVV when the user focuses on the CVV input field.
   - Implement skeletal loading states for the transaction history.
3. **Backend Integration:** Replace the simulated `/api/pay` route and `localStorage` with a real persistence layer (e.g., PostgreSQL using Prisma) so transactions are tied to a user session and persisted globally.
5. **Localization (i18n):** Implement an internationalization library to support multiple languages and use `Intl.NumberFormat` to dynamically handle locale-aware currency symbol placement and comma separation.
