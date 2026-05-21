# Master Implementation Plan: Full-Stack Library Management System

This document serves as the **Master Architectural Blueprint** and **External Context Ledger** for the Library Management System (LMS) designed from the exact wireframe details of the Excel workbook. 

To ensure complete memory preservation across all collaborative coding sessions, this document outlines every required database schema, field-level validation, access control rule, and page transition mapped across a **6-Phase Engineering Lifecycle**.

---

## 🗂️ 1. Complete Feature & Screen Registry (Brainstormed from Excel Specs)

Below is the definitive catalog of every page, input field, and logical behavior extracted from the spreadsheet layouts:

### A. Authentication & Session Control
* **Admin Login Screen (`Admin Login`)**
  * *Inputs:* User ID (`Text Box`, value hides when typed), Password (`Text Box`, value hides).
  * *Validations:* Must match `adm` / `adm` credentials.
  * *Behavior:* Redirects to Admin Home Page.
* **User Login Screen (`User Login`)**
  * *Inputs:* User ID (`Text Box`, hides), Password (`Text Box`, hides).
  * *Validations:* Must match `user` / `user` credentials.
  * *Behavior:* Redirects to User Home Page.
* **Log Out Screen (`Log Out`)**
  * *Display:* "You have successfully logged out." message with an interactive redirect link back to the Login gateway.

### B. Core Portals & Layouts
* **Admin Home Page**
  * *Privileges:* Superuser clearance. Displays links to **Maintenance**, **Transactions**, and **Reports**.
  * *Quick View:* Interactive summary grid of Library Category serial ranges:
    * *Science:* `SC(B/M)000001` - `SC(B/M)000004`
    * *Economics:* `EC(B/M)000001` - `EC(B/M)000004`
    * *Fiction:* `FC(B/M)000001` - `FC(B/M)000004`
    * *Children:* `CH(B/M)000001` - `CH(B/M)000004`
    * *Personal Development:* `PD(B/M)000001` - `PD(B/M)000004`
  * *Controls:* Global Log Out button, navigation header.
* **User Home Page**
  * *Privileges:* Standard client view. Displays **Transactions** and **Reports** only (**Maintenance module is strictly hidden**).
  * *Quick View:* Same Category ranges as Admin Home Page.
  * *Controls:* Global Log Out, navigation header.

### C. Maintenance Module (Admin Clearance Only)
* **Maintenance Hub (`Maintenance`)**
  * *Links:* Manage Membership (Add/Update), Manage Books/Movies (Add/Update), User Management (Add/Update).
* **Add Membership Screen**
  * *Fields (All Required):* First Name (`Text Box`), Last Name (`Text Box`), Contact Name (`Text Box`), Contact Address (`Text Box`), Aadhaar Card No (`Text Box`), Start Date (`Calendar`), End Date (`Calendar`), Membership Term (`Radio Buttons` - *6 months, 1 year, 2 years*).
  * *Behavior:* Automatically restricts radio toggle selection to one term option. Generates a new unique `Membership ID` on backend save.
* **Update Membership Screen**
  * *Fields (All Required):* Membership Number (`Text Box`/Search), Start Date (`Calendar`), End Date (`Calendar`), Membership Extension (`Radio Buttons` - *6 months, 1 year, 2 years*), Membership Remove (`Radio Button`).
  * *Behavior:* If "Remove" is checked, sets Membership Status to `Inactive`.
* **Add Book/Movie Screen**
  * *Fields (All Required):* Item Type (`Radio Buttons` - *Book* or *Movie*), Title/Name (`Text Box`), Date of Procurement (`Calendar`), Quantity/Copies (`Text Box` - default initialized to `1`).
  * *Behavior:* Formats system catalog records, generating sequential serial codes based on the chosen category and type.
* **Update Book/Movie Screen**
  * *Fields (All Required):* Title/Name (`Text Box` or lookup `Drop Down`), Serial No (`Text Box`/lookup), Status (`Drop Down` - *Available, Issued*), Date of procurement/status change (`Calendar`).
* **User Management Screen**
  * *Fields (All Required):* User Type (`Radio Buttons` - *New User* or *Existing User*), Name (`Text Box`), Status (`Checkbox` - *Active*), Role (`Checkbox` - *Admin*).
  * *Behavior:* Unchecking `Active` disables login capabilities. Checking `Admin` grants Maintenance access.

### D. Transactions Module (Dual Access)
* **Transactions Hub (`Transactions`)**
  * *Links:* Is book available?, Issue book?, Return book?, Pay Fine?
* **Book Availability Checker (`Book Available`)**
  * *Inputs:* Enter Book Name (`Drop Down`), Enter Author (`Drop Down`).
  * *Validations:* **At least one field must be filled.** If both are empty, prevent submission and output an on-screen validation alert: *"Please enter a Book Name or Author to search."*
* **Search Results Grid**
  * *Fields:* Book Name, Author Name, Serial Number, Available Status (`Y`/`N`), Selection Toggle (`Radio Button` in the final column).
  * *Behavior:* Selecting an available item and clicking Submit redirects to the **Book Issue** page pre-filled with the selected book data.
* **Book Issue Workspace**
  * *Fields:* Book Name (`Drop Down`), Author (`Text Box`), Issue Date (`Calendar`), Return Date (`Calendar`), Remarks (`Text Area` - optional).
* **Return Book Workspace**
  * *Fields:* Book Name (`Drop Down`), Author (`Text Area`), Serial No (`Drop Down` - mandatory), Issue Date (`Text Box` - disabled/prepopulated), Return Date (`Calendar`), Remarks (`Text Area` - optional).
* **Pay Fine Terminal**
  * *Fields:* Book Name (`Text Box`), Author (`Text Box`), Serial No (`Text Box`), Issue Date (`Calendar`), Return Date (`Calendar`), Actual Return Date (`Calendar`), Fine Calculated (`Text Box` - default `0`), Fine Paid (`Checkbox` - default unchecked), Remarks (`Text Area` - optional).
  * *Behavior:* Live computation of fees: `(Actual Return Date - Expected Return Date) * Daily Overdue Rate`. Submitting with `Fine Paid = True` clears outstanding balances in backend.

### E. Reports Dashboards
* **Reports List (`Reports`)**
  * *Links:* Master List of Books, Master List of Movies, Master List of Memberships, Active Issues, Overdue Returns, Issue Requests.
* **Master List of Books Grid**: Mapped columns: `Serial No`, `Title`, `Author`, `Category`, `Status`, `Cost`, `Procurement Date`.
* **Master List of Movies Grid**: Mapped columns: `Serial No`, `Title`, `Director/Creator`, `Category`, `Status`, `Cost`, `Procurement Date`.
* **Master List of Memberships Grid**: Mapped columns: `Membership ID`, `Name`, `Phone`, `Address`, `Aadhaar`, `Start Date`, `End Date`, `Status`, `Fine Balance`.
* **Active Issues Grid**: Mapped columns: `Serial No`, `Title`, `Borrower ID`, `Issue Date`, `Expected Return Date`.
* **Overdue Returns Grid**: Mapped columns: `Serial No`, `Title`, `Borrower ID`, `Issue Date`, `Expected Return Date`, `Running Fine`.
* **Issue Requests Grid**: Mapped columns: `Membership ID`, `Requested Book/Movie`, `Request Date`, `Fulfillment Date`.

---

## 🗂️ 2. The 6-Phase Granular Implementation Roadmap

To avoid any state drift or memory decay, each phase maps exact files and endpoints that will be implemented sequentially. Progress will be tracked inside a dynamic `task.md` checkpoint sheet.

```mermaid
gantt
    title LMS Full-Stack Development Phases
    dateFormat  YYYY-MM-DD
    section Phase 1
    Backend Environment & Data Models  :active, p1, 2026-05-21, 2d
    section Phase 2
    REST Serializers & Core API Views   : p2, after p1, 2d
    section Phase 3
    Frontend Scaffolding & Design System : p3, after p2, 2d
    section Phase 4
    Auth Shell & Dynamic Portals        : p4, after p3, 2d
    section Phase 5
    Maintenance & Transaction Forms      : p5, after p4, 3d
    section Phase 6
    Reports Dashboard & Visual Polish    : p5_2, after p5, 2d
```

---

### Phase 1: Python/Django Environment & Database Models
* **Objectives:** Build the isolated database server engine, setup configuration files, and establish primary database relations.
* **Backend Sub-Tasks:**
  1. Scaffold Python Virtual Environment (`venv`) inside `/backend`.
  2. Setup Django project (`lms_project`) and application (`lms_app`).
  3. Register API dependencies: `django-cors-headers` and `djangorestframework`.
  4. Write backend models inside `backend/lms_app/models.py`:
     * `Member` (fields: `first_name`, `last_name`, `contact_name`, `contact_address`, `contact_phone`, `aadhar_card_no`, `term`, `start_date`, `end_date`, `status`).
     * `Item` (fields: `serial_no`, `title`, `creator`, `category`, `type` [Book/Movie], `status` [Available/Issued], `cost`, `procurement_date`).
     * `Transaction` (fields: `item`, `member`, `issue_date`, `return_date`, `actual_return_date`, `fine_calculated`, `fine_paid`, `remarks`, `status`).
  5. Generate initial SQL migration files and apply migrations (`python manage.py migrate`).

---

### Phase 2: REST Serializers & Transaction API Views
* **Objectives:** Establish validation serializers and compile core operational controllers to route request calls.
* **Backend Sub-Tasks:**
  1. Create `backend/lms_app/serializers.py` to parse models to/from JSON payloads.
  2. Write API views inside `backend/lms_app/views.py`:
     * `MemberViewSet` (Endpoints: CRUD for members registry).
     * `ItemViewSet` (Endpoints: CRUD with search overrides enabling key lookups by title or author).
     * `TransactionViewSet` (Endpoints: Checkout action to issue item; Check-in action computing overdue days).
  3. Configure endpoint path routes inside `backend/lms_app/urls.py` and register base URLs inside the global project router.
  4. Setup cross-origin header rules inside settings files allowing `http://localhost:5173` client requests.
  5. **Core Database Seeder Script:** Write a python seeder file to inject initial classification catalogs (Science, Economics, Fiction ranges) and starting data blocks into the SQLite database.

---

### Phase 3: Frontend Scaffolding & CSS Variable Design System
* **Objectives:** Launch the client UI workspace and configure a responsive, glassmorphic layout framework.
* **Frontend Sub-Tasks:**
  1. Initialize React project inside `/frontend` utilizing TypeScript and Vite.
  2. Configure dev-server proxy targets pointing local requests directly to Django's API on `http://127.0.0.1:8000`.
  3. Write a modular global variables style guide: `frontend/src/styles/variables.css` utilizing cohesive HSL coordinates:
     * *Dark Mode Accent:* Glowing emerald theme (`hsl(150, 80%, 40%)`) and deep slate backdrops (`hsl(220, 20%, 10%)`).
     * *Light Mode Accent:* Modern navy (`hsl(220, 90%, 30%)`) and sleek gray panels (`hsl(220, 15%, 95%)`).
     * Setup custom shadow weights, border radiuses, and dynamic micro-animations transitions.
  4. Build the core layout skeleton (`src/components/AppLayout.tsx`) featuring navigation panels, session alerts, status toasts, and dynamic tabs routing.

---

### Phase 4: Session Security & Portal Views Setup
* **Objectives:** Lock down routes and build role-restricted homepages mapping user status rules.
* **Frontend Sub-Tasks:**
  1. Code custom `Login` component supporting toggling between `Admin Login` and `User Login` states with password field masking.
  2. Create the central state manager context (`src/context/LmsContext.tsx`) managing `currentUser` authorization status.
  3. Formulate structural home screen dashboard panels:
     * `AdminDashboard`: Displays quick metrics (Total members, books checkouts count, active overdues) and enables full navigation panels.
     * `UserDashboard`: Limits access, rendering only search workspace and active logs (Maintenance sidebar is completely disabled).
  4. Implement dynamic category cards showing stock metrics (Science, Economics, Fiction counters).

---

### Phase 5: Interactive Operations & Forms
* **Objectives:** Formulate frontend validation forms and connect transaction endpoints (Issue, Return, Fine payments).
* **Frontend Sub-Tasks:**
  1. Code dynamic forms inside `/frontend/src/components/forms/`:
     * `MemberForm`: Inputs for Name, Aadhaar, Dates, with automatic date validation checks.
     * `ItemForm`: Title, Category selection, and Procurement Date. Supports toggling between Book/Movie fields.
     * `UserManagement`: Dynamic active toggle status checkbox controls.
  2. Create the **Search Workspace**:
     * Dropdowns mapping backend inventories.
     * If search inputs are submitted blank, trigger a beautiful on-page error warning.
  3. Create **Search Results Workspace**:
     * Matrix grid mapping results with real-time status badges (Available/Issued).
     * Provide operational radio inputs allowing users to select an available book to check out.
  4. Create **Book Issue & Return Interfaces**:
     * Prepopulated checkout calendar dates.
     * Return interface mapping serial numbers and linking return date logs.
  5. Create **Fine Calculator Desk**:
     * Dynamic text field reading expected vs actual return dates, tracking a running fee calculations in real time before checkout.

---

### Phase 6: Reports Center & Visual Polish
* **Objectives:** Setup searchable analytical reports tables and optimize application transitions.
* **Frontend Sub-Tasks:**
  1. Build a unified Reports Panel rendering tabular listings:
     * Master registry for Books, Movies, and Members.
     * Live registers showing Overdue Returns (red highlight indicators for high overdue times) and pending Reservation Requests.
  2. Integrate filtering/search modules across all report tables.
  3. UX Refresh: Glassmorphism enhancements, hovering glow-cards, floating confirmation alerts ("Transaction completed successfully!").
  4. Perform production bundle validation (`npm run build`) and clean type-safety checks.

---

## 💾 Context Retention Protocol: The State Sync Engine

To ensure I never "forget" what was built, we will utilize two special files in the workspace:

1. **`task.md`**: Created immediately upon milestone approval. Acts as the sequential roadmap checklist:
   ```markdown
   # LMS Execution Checklist
   - [ ] Phase 1: Backend Setup
     - [ ] 1.1 Virtual Environment Init
     - [ ] 1.2 Database Models Coding
     ...
   ```
2. **`walkthrough.md`**: Written at the end of each task execution turn. It details exactly what functions, views, and database migrations were implemented, ensuring complete sync across turns.
