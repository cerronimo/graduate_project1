# STAMS

## Local development

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local`. The file contains this project's public Supabase URL and publishable key.
3. Run `npm run dev` and open `http://localhost:3000/login`.

Sign in using an existing student or evaluator account. Students submit applications at `/student/application`; assigned evaluators see submitted applications at `/evaluator/assigned`.

After sign-in, student accounts open `/student/dashboard`, evaluator accounts open `/evaluator/assigned`, coordinator accounts open `/coordinator`, and admin accounts open `/admin`. The coordinator and admin routes show role-restricted application overviews.

Submitting an application saves its details in Supabase, changes its status to `pending`, and assigns the configured advisor, coordinator, and evaluator. The database changes are recorded in `supabase/migrations/20261212114038_connect_student_applications.sql` and have already been applied to the Emu STAM project. If staff accounts are missing, submission fails without confirming success.

The report, logbook, grading, feedback, and other student summary screens still contain sample data. The submission form and assigned evaluator list use Supabase.
