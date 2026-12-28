# React Concepts Consolidated (Days 15–22)

Every React concept practiced across the WTN frontend phase is demonstrated inside **EduManage** and documented below with its exact implementation file.

| Day | Concept | Definition & Purpose | Implementation File |
|---|---|---|---|
| 15 | **JSX & Functional Components** | Declarative UI syntax inside plain JavaScript functions returning React elements. | [StudentCard.jsx](../frontend/src/components/StudentCard.jsx) |
| 15 | **Component Composition** | Building complex views by combining focused reusable components (`Sidebar`, `Header`, `Footer`, `Outlet`). | [App.jsx](../frontend/src/App.jsx) |
| 16 | **Props & Destructuring** | Immutable parent-to-child data flow using destructured props (`{ studentId, studentName, department, email }`). | [StudentCard.jsx](../frontend/src/components/StudentCard.jsx) |
| 16 | **`useState` & Functional Updates** | Local reactive state with safe updates (`setCount(prev => prev + 1)`). | [Counter.jsx](../frontend/src/components/Counter.jsx) |
| 16 | **Derived State & Validation** | Calculating totals/averages directly from input state without redundant state variables. | [MarksCalculator.jsx](../frontend/src/components/MarksCalculator.jsx) |
| 17 | **Event Handling** | React synthetic events (`onClick`, `onChange`, `onSubmit` + `preventDefault()`). | [EventHandling.jsx](../frontend/src/components/EventHandling.jsx) |
| 17 | **`useRef` & DOM Access** | Persistent mutable refs for focusing inputs, reading uncontrolled values, and measuring DOM geometry. | [RefDemo.jsx](../frontend/src/components/RefDemo.jsx) |
| 17 | **Class Lifecycle & `useEffect` Cleanup** | Comparing `componentDidMount`/`Update`/`WillUnmount` with `useEffect` setup and `clearInterval` cleanup. | [LifecycleDashboard.jsx](../frontend/src/components/LifecycleDashboard.jsx) |
| 18 | **Controlled vs Uncontrolled Forms** | React state as source of truth vs DOM-managed inputs read on submit via `FormData`/refs. | [ControlledRegistrationForm.jsx](../frontend/src/components/forms/ControlledRegistrationForm.jsx), [UncontrolledRegistrationForm.jsx](../frontend/src/components/forms/UncontrolledRegistrationForm.jsx) |
| 19 | **Higher Order Components (HOC)** | Function wrapping a component to inject reusable lifecycle logging without mutating the original. | [withLogger.jsx](../frontend/src/hoc/withLogger.jsx) |
| 19 | **Render Props** | Sharing stateful counter/search logic by invoking a supplied `render` function prop. | [CounterProvider.jsx](../frontend/src/components/render-props/CounterProvider.jsx) |
| 20 | **Context API & Custom Hooks** | Sharing auth, student, and course state across routes without prop drilling (`useAuth`, `useStudents`, `useCourses`). | [StudentProvider.jsx](../frontend/src/context/StudentProvider.jsx) |
| 20 | **Protected Routes** | Redirecting unauthenticated visitors to `/login` while preserving safe return URLs. | [ProtectedRoute.jsx](../frontend/src/routes/ProtectedRoute.jsx) |
| 21 | **Nested & Dynamic Routing** | Persistent `StudentLayout` with `<Outlet />`, breadcrumbs, and `useParams()` profiles (`/students/:studentId`). | [StudentLayout.jsx](../frontend/src/layouts/StudentLayout.jsx), [StudentProfilePage.jsx](../frontend/src/pages/students/StudentProfilePage.jsx) |
| 22 | **REST API Integration (`fetch`)** | Centralized HTTP client with `AbortController` timeouts, `204` handling, and error mapping. | [httpClient.js](../frontend/src/api/httpClient.js) |

## Representative Code Examples

**Reusable `fetch` client handling `204 No Content` & `AbortController` ([httpClient.js](../frontend/src/api/httpClient.js)):**
```js
if (response.status === 204 || response.status === 205) {
  return null
}
```

**Nested protected routes ([App.jsx](../frontend/src/App.jsx)):**
```jsx
<Route path="/students" element={<ProtectedRoute><StudentLayout /></ProtectedRoute>}>
  <Route index element={<StudentDirectoryPage />} />
  <Route path="register" element={<StudentRegistrationPage />} />
  <Route path="summary" element={<StudentSummaryPage />} />
  <Route path=":studentId" element={<StudentProfilePage />} />
  <Route path=":studentId/edit" element={<StudentEditPage />} />
</Route>
```
