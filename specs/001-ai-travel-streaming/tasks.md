# Tasks: AI Travel Streaming Planner

**Input**: Design documents from `/Users/jzhang/trip-planner/specs/001-ai-travel-streaming/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No tests requested in feature specification - implementing without TDD

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Frontend project**: `frontend/src/`, `frontend/tests/` at repository root
- **Feature modules**: `frontend/src/features/[feature-name]/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure per implementation plan in frontend/src/
- [x] T002 [P] Initialize package.json with Vue 3.4+, TypeScript 5.0+, Vite 5.0+, Ant Design Vue 4.0+, Pinia 2.0+, Vue Router 4.0+, Axios 1.6+ dependencies
- [x] T003 [P] Configure vite.config.ts with proxy to backend API and build settings
- [x] T004 [P] Configure tsconfig.json with Vue 3 support, strict mode, and path aliases
- [x] T005 [P] Configure eslint.config.js with Vue 3 and TypeScript rules per project constitution
- [x] T006 [P] Create .env.example with VITE_API_BASE_URL, VITE_AMAP_API_KEY configurations
- [x] T007 Create main.ts entry point with Vue app initialization
- [x] T008 Create App.vue root component with basic layout structure

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Create router/index.ts with routes for home, plan view, and day detail pages
- [x] T010 [P] Create services/api.ts with Axios instance, interceptors, and error handling
- [x] T011 [P] Create types/trip.types.ts with TripRequest, TravelPlan, DayPlan, Activity interfaces
- [x] T012 [P] Create types/api.types.ts with ApiResponse, StreamEvent types per contracts/openapi.yaml
- [x] T013 [P] Create types/map.types.ts with GeoLocation, MapMarker, RouteInfo interfaces
- [x] T014 [P] Create types/index.ts exporting all type definitions
- [x] T015 [P] Create utils/constants.ts with API endpoints, event types, and app constants
- [x] T016 [P] Create utils/validators.ts with form validation rules per data-model.md
- [x] T017 [P] Create utils/formatters.ts with data formatting utility functions
- [x] T018 Create stores/streaming.ts Pinia store for SSE stream state management
- [x] T019 Create stores/trip.ts Pinia store for trip form and plan state management
- [x] T020 Create composables/useStreaming.ts for stream connection and event handling
- [x] T021 Create services/streaming.service.ts for SSE API integration

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Complete Trip Form and Generate Plan (Priority: P1) 🎯 MVP

**Goal**: Deliver functional trip preference form with validation and submission to backend API

**Independent Test**: Fill form with valid inputs, click "Generate Plan", verify request sent to backend and streaming response begins within 2 seconds

### Implementation for User Story 1

- [x] T022 [US1] Create features/trip-form/components/TripForm.vue with Ant Design Vue form
- [x] T023 [US1] Create features/trip-form/components/DateRangePicker.vue with date validation
- [x] T024 [US1] Create features/trip-form/components/PreferenceSelector.vue for travel preferences
- [x] T025 [US1] Create features/trip-form/components/FormField.vue reusable form field component
- [x] T026 [US1] Create features/trip-form/index.ts module exports
- [x] T027 [US1] Create views/HomeView.vue with TripForm and streaming initiation logic
- [x] T028 [US1] Implement form validation per validators.ts rules in TripForm.vue
- [x] T029 [US1] Connect form to streaming service for plan generation request
- [x] T030 [US1] Add offline error handling and user feedback for network issues

**Checkpoint**: User Story 1 complete - form submission triggers SSE streaming

---

## Phase 4: User Story 2 - View AI Deep Thinking Process (Priority: P1) 🎯 MVP

**Goal**: Deliver streaming text display with character-by-character rendering and thinking process visualization

**Independent Test**: Submit valid trip request and verify text streams character-by-character with thinking process markers visible

### Implementation for User Story 2

- [x] T031 [US2] Create features/streaming/components/StreamingViewer.vue with real-time text rendering
- [x] T032 [US2] Create features/streaming/components/ThinkingProcess.vue with thinking section demarcation
- [x] T033 [US2] Create features/streaming/components/StreamControls.vue with pause/resume/replay buttons
- [x] T034 [US2] Create features/streaming/index.ts module exports
- [x] T035 [US2] Implement character-by-character rendering with cursor in StreamingViewer.vue
- [x] T036 [US2] Implement thinking vs itinerary section visual distinction per streaming.md
- [x] T037 [US2] Implement auto-scroll to keep new content in view
- [x] T038 [US2] Implement pause/resume/replay functionality in StreamControls.vue
- [x] T039 [US2] Handle connection interruption with user notification per spec.md edge cases

**Checkpoint**: User Story 2 complete - streaming display with full controls working

---

## Phase 5: User Story 3 - Browse Generated Travel Plan (Priority: P1) 🎯 MVP

**Goal**: Deliver complete travel plan overview with day-by-day breakdown and navigation

**Independent Test**: Complete Stories 1 and 2, verify complete travel plan displays with all days and major activities listed

### Implementation for User Story 3

- [x] T040 [US3] Create features/streaming/components/PlanOverview.vue with day timeline display
- [x] T041 [US3] Create features/trip-plan/components/DayNavigation.vue with day tabs and arrow keys
- [x] T042 [US3] Create features/trip-plan/components/DayCard.vue for day summary display
- [x] T043 [US3] Create features/trip-plan/index.ts module exports
- [x] T044 [US3] Create views/PlanView.vue integrating StreamingViewer and PlanOverview
- [x] T045 [US3] Implement day timeline rendering with headers and activity summaries
- [x] T046 [US3] Implement day navigation with keyboard support (arrow keys)
- [x] T047 [US3] Implement "Modify and Regenerate" functionality with localStorage persistence
- [x] T048 [US3] Render completed plan Markdown content in PlanOverview.vue

**Checkpoint**: User Stories 1-3 complete - core MVP functionality working

---

## Phase 6: User Story 4 - Explore Day Details with Map Integration (Priority: P2)

**Goal**: Deliver interactive map showing attractions, markers, and routes for each day

**Independent Test**: Click on any day, verify interactive map displays with location markers, attraction details panel, and route lines

### Implementation for User Story 4

- [ ] T049 [US4] Create features/map/components/MapView.vue with 高德地图 JS API integration
- [ ] T050 [US4] Create features/map/components/MarkerLayer.vue for attraction markers
- [ ] T051 [US4] Create features/map/components/RouteLine.vue for route visualization
- [ ] T052 [US4] Create features/map/index.ts module exports
- [ ] T053 [US4] Create composables/useMap.ts for map initialization and control methods
- [ ] T054 [US4] Create composables/useMarkers.ts for marker creation and management
- [ ] T055 [US4] Implement map lazy loading per research.md performance recommendations
- [ ] T056 [US4] Implement marker click showing info cards with attraction details
- [ ] T057 [US4] Implement route line drawing between attractions in chronological order
- [ ] T058 [US4] Create views/DayDetailView.vue integrating map and day details

**Checkpoint**: User Story 4 complete - interactive map with markers and routes working

---

## Phase 7: User Story 5 - Check Weather Information (Priority: P2)

**Goal**: Deliver weather forecast display integrated into day details view

**Independent Test**: View day details, verify weather cards display with temperature, conditions, and relevant icons

### Implementation for User Story 5

- [ ] T059 [US5] Create features/weather/components/WeatherCard.vue weather summary display
- [ ] T060 [US5] Create features/weather/components/WeatherDetail.vue expanded weather view
- [ ] T061 [US5] Create features/weather/index.ts module exports
- [ ] T062 [US5] Implement weather card with temperature, conditions, and alerts per data-model.md
- [ ] T063 [US5] Implement hourly forecast display on weather card click
- [ ] T064 [US5] Implement weather alert warnings for rain during outdoor activities
- [ ] T065 [US5] Integrate weather display into DayDetailView.vue

**Checkpoint**: User Story 5 complete - weather information integrated into day view

---

## Phase 8: User Story 6 - Get Restaurant Recommendations (Priority: P2)

**Goal**: Deliver restaurant recommendations near each attraction with filtering

**Independent Test**: View day details, verify restaurant cards appear with ratings, cuisine type, and distance

### Implementation for User Story 6

- [ ] T066 [US6] Create features/restaurant/components/RestaurantList.vue restaurant list display
- [ ] T067 [US6] Create features/restaurant/components/RestaurantCard.vue individual restaurant card
- [ ] T068 [US6] Create features/restaurant/components/RestaurantFilter.vue dietary and price filters
- [ ] T069 [US6] Create features/restaurant/index.ts module exports
- [ ] T070 [US6] Implement restaurant card with name, cuisine, price, rating, distance
- [ ] T071 [US6] Implement restaurant filtering by cuisine, price range, dietary options
- [ ] T072 [US6] Implement restaurant bookmark functionality with localStorage persistence
- [ ] T073 [US6] Integrate restaurant display into DayDetailView.vue

**Checkpoint**: User Story 6 complete - restaurant recommendations with filtering working

---

## Phase 9: User Story 7 - Review Transportation Options (Priority: P3)

**Goal**: Deliver transportation options between locations with navigation support

**Independent Test**: View day details, verify transportation cards display options with duration, cost, and route details

### Implementation for User Story 7

- [ ] T074 [US7] Create features/transportation/components/TransportationCard.vue transport option display
- [ ] T075 [US7] Create features/transportation/components/RouteDetails.vue detailed route instructions
- [ ] T076 [US7] Create features/transportation/index.ts module exports
- [ ] T077 [US7] Implement transportation card with mode, duration, cost, and route description
- [ ] T078 [US7] Implement alternative routes display on transportation card click
- [ ] T079 [US7] Implement 高德地图 navigation launch on "Navigate" button click
- [ ] T080 [US7] Implement step-by-step public transit directions display
- [ ] T081 [US7] Integrate transportation display into DayDetailView.vue

**Checkpoint**: User Story 7 complete - transportation options with navigation working

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T082 [P] Add loading states and skeleton components for better UX
- [ ] T083 [P] Implement responsive layout for mobile, tablet, desktop
- [ ] T084 Add accessibility features (keyboard navigation, ARIA labels, screen reader support)
- [ ] T085 [P] Add error boundaries and graceful error handling
- [ ] T086 Add internationalization support (zh-CN, en-US) per quickstart.md
- [ ] T087 [P] Optimize performance (lazy loading, code splitting, virtual scrolling)
- [ ] T088 Update App.vue layout and navigation across all views
- [ ] T089 [P] Add assets/styles/main.scss global styles per plan.md structure
- [ ] T090 [P] Add assets/styles/theme.scss Ant Design Vue theme customization
- [ ] T091 Run lint and typecheck, fix any issues
- [ ] T092 [P] Verify all quickstart.md development commands work correctly

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-9)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed) after Foundation
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 10)**: Depends on all desired user stories being complete

### User Story Dependencies

| User Story | Priority | Dependencies | Independence Level |
|------------|----------|--------------|-------------------|
| US1: Trip Form | P1 | Phase 2 | Independent - enables all others |
| US2: Streaming Display | P1 | Phase 2, US1 | Independent - requires streaming service |
| US3: Plan Overview | P1 | Phase 2, US1, US2 | Depends on US1/2 completion |
| US4: Map Integration | P2 | Phase 2 | Independent module |
| US5: Weather | P2 | Phase 2 | Independent module |
| US6: Restaurants | P2 | Phase 2 | Independent module |
| US7: Transportation | P3 | Phase 2 | Independent module |

### Within Each User Story

- Models (types) before services
- Services before components
- Components before views
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel
- User Story 4, 5, 6, 7 are independent of each other and can be done in parallel
- All polish tasks marked [P] can run in parallel

---

## Parallel Example: Foundational Phase

```bash
# Launch all [P] tasks in Phase 2 together:
Task T010: Create services/api.ts with Axios instance
Task T011: Create types/trip.types.ts
Task T012: Create types/api.types.ts
Task T013: Create types/map.types.ts
Task T014: Create types/index.ts
Task T015: Create utils/constants.ts
Task T016: Create utils/validators.ts
Task T017: Create utils/formatters.ts
```

---

## Parallel Example: P2 User Stories

```bash
# User Stories 4, 5, 6 can be developed in parallel:
Developer A: Task T049-T058 (Map Integration - US4)
Developer B: Task T059-T065 (Weather - US5)
Developer C: Task T066-T073 (Restaurants - US6)
```

---

## Implementation Strategy

### MVP First (User Stories 1-3 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (Trip Form)
4. Complete Phase 4: User Story 2 (Streaming Display)
5. Complete Phase 5: User Story 3 (Plan Overview)
6. **STOP and VALIDATE**: Test Stories 1-3 together
7. Deploy/demo MVP with core functionality

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP core)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Story 4 → Test independently → Deploy/Demo
6. Add User Story 5 → Test independently → Deploy/Demo
7. Add User Story 6 → Test independently → Deploy/Demo
8. Add User Story 7 → Test independently → Deploy/Demo
9. Complete Phase 10: Polish → Final deployment

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 + 2 + 3 (core flow)
   - Developer B: User Story 4 (Map)
   - Developer C: User Story 5 (Weather)
   - Developer D: User Story 6 + 7 (Recommendations)
3. Stories complete and integrate into DayDetailView.vue

---

## Task Summary

| Category | Count |
|----------|-------|
| Total Tasks | 92 |
| Setup (Phase 1) | 8 |
| Foundational (Phase 2) | 13 |
| User Story 1 (P1) | 9 |
| User Story 2 (P1) | 9 |
| User Story 3 (P1) | 9 |
| User Story 4 (P2) | 10 |
| User Story 5 (P2) | 7 |
| User Story 6 (P2) | 8 |
| User Story 7 (P3) | 8 |
| Polish (Phase 10) | 11 |

### MVP Scope (User Stories 1-3)

- **Tasks**: T001-T048 (48 tasks)
- **Key Deliverable**: Functional trip form with SSE streaming and plan overview
- **Recommended Stop**: After T048, validate Stories 1-3 before proceeding

### Parallel Execution Ready

- 8 tasks in Setup phase
- 7 tasks in Foundational phase marked [P]
- All P2/P3 user stories can execute in parallel after Foundational
