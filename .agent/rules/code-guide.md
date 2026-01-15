---
trigger: always_on
---

# Frontend Agent Rules & Best Practices

Derived from project history and configuration analysis.

## 1. Technology Stack

- **Framework**: React 19 + Vite (TypeScript)
- **UI Library**: Tailwind CSS + Radix UI (Shadcn UI pattern).
  - _Note_: `styled-components` is present in dependencies but `shadcn` (Tailwind) appears to be the primary modern direction. Prefer Tailwind for new components.
- **Routing**: React Router v7 (`react-router-dom`).
- **State/API**: Axios + OpenAPI Generated Clients (`openapi-typescript-codegen`).

## 2. Architectural Patterns

### API Integration

- **Do NOT write manual fetchers or types**. Use the generated `ApiClient` services and DTOs.
- **Access Pattern**: Call services directly via the `apiService` instance (which extends `ApiClient`).
  - Example: `await apiService.bars.barControllerFindAllBarsV1(...)`
  - Do NOT create wrapper methods in `src/services/api.ts` (e.g., `getBars`) unless adding specific business logic (auth, transformation).
- **Regenerate Client**: When backend DTOs change, run:
  ```bash
  npm run openapi:local
  # or
  npm run openapi:generate
  ```
- **Configuration**: Centralize API URL and app config in `src/config/app.ts`.

### Component Design

- **Structure**: Feature-based components.
- **Navigation**: Avoid complex overlays/modals for primary features (e.g., "My Tickets"). Use dedicated pages (`/my-events`) and Routes.
- **Mobile-First**: The project uses `@capacitor` libraries, indicating a mobile/hybrid focus. Ensure responsive design.

## 3. Deployment & Environment

### Cloud Run Compatibility

- **Environment Variables**:
  - Frontend is deployed to Google Cloud Run via Docker/Terraform.
  - **Crucial**: Vite environment variables (`VITE_...`) are baked in at _build time_.
  - **Runtime Config**: For variables that must change per environment (Dev/Prod) without rebuilding, use the "Runtime Injection" pattern (e.g., `env.sh` generating `window.env` or `env-config.js`) if implemented, or ensure Terraform passes correct build args.
  - _History Lesson_: Make sure `VITE_API_URL` is correctly reachable from the _client's browser_, not the container's localhost.

### Pipeline

- **CI/CD**: Uses GitHub Actions => Terraform => Cloud Run.
- **Verification**: Always test `npm run build` locally before pushing to catch TypeScript errors that Vite dev mode might miss.

## 4. Coding Standards

- **Typing**: Strict TypeScript. Match Frontend Interfaces to Backend DTOs exactly.
- **Linting**: Run `npm run lint:fix` and `npm run format` before finalizing tasks.

## 5. Workflow Reminders

- **Refactoring**: When moving logic from Overlay to Page, ensure Router is updated and old components are cleaned up.
- **New Features**: Check if a backend migration is needed (e.g., new columns like `isOnboarded`). If so, coordinate backend changes first.

6. Testing Standards
   Core Rules
   ZERO TOLERANCE for any: Always use API-generated types from /api/models/.
   Type Import Pattern: Use import type for all DTO imports.
   Use ONLY API Types: Import from /api/models/BarResDto, /api/models/UserResDto, etc.
   i Want always a type on object
   Test Framework: Vitest + Testing Library (@testing-library/react, @testing-library/user-event)

CHECK IF THE CODE REQUESTED ALREADY EXISTE BEFORE DEVELOP
