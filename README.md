# Issue Tracking System (React)

Frontend application for a role-based Issue Tracking System.
It supports two roles:
- **Project Owner**: creates projects/issues and manages issue lifecycle.
- **Assignee**: views and updates assigned issues.

Built with React, React Router, Axios, Bootstrap, and React Toastify.

## Features

### Authentication
- Login with role verification (`PROJECT_OWNER` or `ASSIGNEE`).
- Signup with profile image upload or generated avatar URL.
- Client-side validation for email/password and form fields.

### Project Owner
- View owner dashboard with project-based Kanban columns:
	- `TO_DO`
	- `DEVELOPMENT`
	- `TESTING`
	- `COMPLETED`
- Create projects with unique project-name validation and date checks.
- Create issues with validations (including duplicate summary checks by project).
- Edit issues (with project date window constraints).
- View issue details and project/owner context.
- Filter/search issues by text, assignee, and priority.
- Delete project (with confirmation modal).

### Assignee
- View assigned issues in Kanban format.
- Search issues by summary/description.
- Open assignee issue details and update issue progress.

## Tech Stack
- React 19
- React Router DOM 7
- Axios
- Bootstrap 5
- React Toastify
- Create React App (`react-scripts`)

## Prerequisites
- Node.js 18+
- npm 9+
- Backend API running locally (expected at `http://localhost:9090/api`)

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

3. Open the app:

`http://localhost:3000`

## Scripts
- `npm start` - run app in development mode
- `npm test` - run test watcher
- `npm run build` - create production build in `build/`
- `npm run eject` - eject CRA config (irreversible)

## Application Routes

### Public
- `/` → Login
- `/signup` → Signup

### Project Owner (protected)
- `/owner-dashboard`
- `/create-project`
- `/create-issue`
- `/issue-details/:issueId`
- `/edit-issue/:issueId`

### Assignee (protected)
- `/assignee-dashboard`
- `/assignee-issue-details/:issueId`

Role-based protection and redirect logic is implemented in `src/App.js`.

## Backend/API Configuration

Axios instance and endpoint mapping are defined in:
- `src/utils/apiInstance.js`

Current base URL:

```js
const API_BASE_URL = "http://localhost:9090/api";
```

If your backend runs elsewhere, update this value in `src/utils/apiInstance.js`.

## Project Structure

```text
src/
	pages/
		auth/
			Login.js
			Signup.js
		owner/
			OwnerDashboard.js
			CreateProject.js
			CreateIssue.js
			EditIssue.js
			IssueDetails.js
		assignee/
			AssigneeDashboard.js
			AssigneeIssueDetails.js
		components/
			Sidebar.js
			TopNav.js
			FilterSection.js
			IssueColumn.js
			IssueCard.js
			AlertModal.js
	services/
		authService.js
		userService.js
		projectService.js
		issueService.js
	utils/
		apiInstance.js
		profileImage.js
```

## Notes
- User session is stored in `localStorage` under key `user`.
- UI notifications use toast messages via React Toastify.
- Assumes backend enforces final authorization and data integrity.
