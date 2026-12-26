STAMS — Summer Training Automated Management System
Project Overview
STAMS is a web-based graduation project developed for Eastern Mediterranean University (EMU). It aims to digitalize the summer internship management process, including student applications, document submission, advisor and coordinator review, evaluator assessment, and administrative monitoring.

The system provides role-based authentication and separate portals for students, evaluators, administrators, coordinators, and advisors. This submission represents the first-semester implementation; development and testing will continue in the next semester.
Technologies
- Next.js 16.4.5 and React 19.3.0
- TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, Authentication, and Storage)
Prerequisites
- Node.js 22 LTS or a compatible newer LTS version
- npm
- Internet access and an active Supabase project
- Git (if cloning the repository)
Installation and Setup
1. Clone the project and switch to the integration branch:
   git clone --branch deneme https://github.com/cerronimo/graduate_project1.git
   cd graduate_project1
   If you received the project as a ZIP archive, extract it and open a terminal in the folder containing package.json instead.
2. Install the required dependencies:
   npm ci
3. Create the local environment file from the provided example:
   cp .env.example .env.local
   The example contains the project's public Supabase URL and publishable key. The configured hosted Supabase project must be active. If using a separate Supabase project, replace these values with its URL and publishable key and configure its database, authentication users, roles, and storage.
4. Start the development server:
   npm run dev
5. Open http://localhost:3000/login in your web browser.
To build and run a production build:
npm run build
npm run start
Demo Accounts
Authorized evaluators can obtain the demo account credentials from the privately submitted project documentation. All roles use the same login page; the system redirects users automatically according to their assigned role.
Portal	Landing Page
Student	/student/dashboard
Evaluator	/evaluator/assigned
Administrator	/admin
Coordinator	/coordinator
Advisor	/advisor
Sign out before switching to another role.
Using the System
- Student: Open the student dashboard, complete the internship application and submit it.
- Evaluator: View assigned submissions and access the evaluation interface.
- Administrator: View administrative and application overviews.
- Coordinator: View applications and coordinate the internship process.
- Advisor: View assigned applications and access the advisor review interface.
Database and Current Implementation Status
The application connects to the hosted Supabase project. Internship applications are saved in Supabase with the status pending on submission. The submission workflow assigns the configured advisor, coordinator and evaluator; the required staff profiles must exist before submission.

Database migration files are located in the supabase/migrations/ directory. The existing application submission migration is 20261212114038_connect_student_applications.sql. A separate Supabase installation requires the appropriate database schema, security policies, authentication users and their role profiles, and storage configuration. A schema export alone does not recreate demo authentication accounts.

The student application form and assigned evaluator list are connected to Supabase. The dashboard and Application Status pages, reports, logbooks, grading, feedback and other summary screens may still display sample data. The Advisor Portal remains separate in the current build. Further portal integration, Super Coordinator privileges, evaluation workflow changes, Excel-based eligibility and student grouping, Microsoft Graph / SharePoint integration, and comprehensive testing are planned for the next semester.

Do not include private environment files, database passwords or privileged API keys in the source archive.
