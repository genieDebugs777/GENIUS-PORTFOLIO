GENIUS.

More than a name. A purpose to fulfil.

A personal software engineering portfolio, content management platform, and professional workspace.

Explore the Live Portfolio · Connect on LinkedIn · View GitHub Profile

01. Overview

Project GENIUS. is a full-stack personal portfolio platform designed and developed by Genius Kekana, an aspiring software engineer.

The project began with a simple goal: create a professional digital space that goes beyond a traditional résumé.

Rather than presenting only a list of technologies and qualifications, GENIUS. brings together my technical projects, engineering experience, personal journey, and professional aspirations.

It serves two connected purposes:

The Public Portfolio — a carefully designed experience where visitors can explore my work, learn about my background, and get in touch.

The Private Studio — a protected content management workspace that allows me to maintain and evolve the portfolio without modifying application code for every content update.

Project GENIUS. is both a personal branding platform and a practical demonstration of full-stack software engineering.

02. The Vision

More than a name. A purpose to fulfil.

I believe that software engineering is more than writing code. It is about curiosity, understanding problems, designing solutions, learning from failure, and continuously improving.

This project reflects that philosophy.

GENIUS. is intended to grow alongside my professional journey, incorporating new projects, technical achievements, and future experiences as my career develops.

03. Core Features

Public Portfolio

Responsive, editorial-style interface.

Personal introduction and professional background.

Featured software engineering projects.

Dedicated project listings and detailed case studies.

Interactive learning and development journey.

Services and technical capabilities.

Downloadable curriculum vitae.

GitHub, LinkedIn, and email integration.

Secure contact and enquiry form.

Private Studio

A custom administration environment developed specifically for managing the portfolio.

The workspace includes:

Dashboard: Central overview of portfolio management.

Projects Manager: Create, edit, and manage project information.

Case Studies Manager: Maintain detailed technical project narratives.

Journey Manager: Update professional and academic milestones.

Site Content Manager: Edit published website content and contact information.

Enquiry Inbox: View and manage messages received through the public website.

Content changes are stored in the database and reflected on the public portfolio according to publication status.

Enquiry and Notification System

The contact workflow combines several services to provide a structured communication experience.

A visitor completes the enquiry form.

Cloudflare Turnstile verifies the submission.

A Supabase Edge Function performs server-side processing.

The enquiry is stored in PostgreSQL.

EmailJS sends a notification to the portfolio owner.

An automated acknowledgement is sent to the visitor.

The message becomes available in the Private Studio inbox.

The workflow includes origin restrictions, server-side validation, and rate-limiting mechanisms.

04. Technology Stack

Layer

Technologies

Frontend

React, TypeScript, Vite

Styling

CSS, responsive layouts

Backend services

Supabase Edge Functions, Deno

Database

PostgreSQL via Supabase

Authentication

Supabase Auth

Database authorization

PostgreSQL Row Level Security

Bot protection

Cloudflare Turnstile

Email notifications

EmailJS

Hosting

Netlify

Version control

Git, GitHub

05. Architecture

The application separates the public presentation layer, administrative workspace, and backend services.

                 PROJECT GENIUS.
                        |
            React + TypeScript + Vite
                        |
              +---------+---------+
              |                   |
       Public Portfolio     Private Studio
              |                   |
       Published Content     Authenticated Admin
              |                   |
              +---------+---------+
                        |
                  Supabase Cloud
                        |
              +---------+---------+
              |                   |
          PostgreSQL         Authentication
              |
        Projects / Case Studies
        Journey / Site Content
        Enquiries
              |
          Edge Function
              |
       Turnstile Verification
              |
       EmailJS Notifications

Administrative access is controlled through authentication and database-level authorization. Public content is served according to its publication status.

Sensitive backend credentials are kept separate from the public frontend environment.

06. Getting Started

The following instructions describe the local development setup.

Prerequisites

Node.js and npm

Git

Docker Desktop

Supabase CLI

Clone the repository

git clone https://github.com/genieDebugs777/GENIUS-PORTFOLIO.git
cd GENIUS-PORTFOLIO

Repository access is required if the source code remains private.

Install dependencies

npm install

Configure frontend environment variables

Create a local .env.local file in the project root:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_TURNSTILE_SITE_KEY=your_turnstile_site_key

Use local development credentials when running against the local Supabase stack.

Never place service-role keys, private API keys, or other server-side secrets in VITE_ environment variables.

Start local development

npx supabase start
npm run dev

The enquiry Edge Function requires additional server-side environment configuration, including Turnstile verification credentials and email provider settings.

Quality checks

npm run lint
npm run build

The Edge Function can be type-checked using:

deno check supabase/functions/submit-enquiry/index.ts

07. Project Structure

GENIUS-PORTFOLIO/
|
|-- public/                 Static files, images, CV
|-- src/
|   |-- components/         UI components
|   |-- data/               Supporting project data
|   |-- lib/                Supabase and content logic
|   |-- pages/              Public and admin pages
|   |-- styles/             Application styling
|   |-- App.tsx             Application routing
|
|-- supabase/
|   |-- functions/          Server-side enquiry processing
|   |-- migrations/         Database schema and changes
|
|-- netlify.toml            Hosting configuration
|-- package.json
|-- vite.config.ts
|-- README.md

08. Deployment

The production frontend is hosted on Netlify, connected to the project's GitHub repository.

The backend uses Supabase Cloud for database operations, authentication, and server-side functions.

Production configuration includes:

Git-based frontend deployment.

Hosted PostgreSQL database.

Database migrations.

Administrator access controls.

Secure enquiry processing.

Cloudflare Turnstile verification.

EmailJS notifications.

Production environment variables and service credentials are managed separately from source control.

Live website: https://genius-portfolio-pffi.netlify.app/

09. Development Milestones

November 2026 — Foundation

Project conception, portfolio requirements, information architecture, brand identity, and initial React development.

December 2026 — Platform Development

Development of the public portfolio, Private Studio CMS, Supabase integration, database-backed content, and enquiry infrastructure.

20 December 2026 — Production Launch

Public deployment of Project GENIUS. following production configuration, testing, and verification of core application workflows.

10. Future Development

Project GENIUS. is designed to evolve.

Potential future improvements include:

Performance optimization and route-based code splitting.

Additional personal and professional projects.

Professional certifications and verifiable credentials.

More detailed case studies and technical documentation.

Continued accessibility and user experience improvements.

Integration of future career achievements and learning milestones.

These are planned enhancements, not features represented as already implemented.

11. Author

Genius Kekana

Aspiring Software Engineer | Full-Stack Development | Cloud Computing | Cybersecurity

Portfolio: https://genius-portfolio-pffi.netlify.app/

LinkedIn: https://www.linkedin.com/in/genius-kekana-dev/

GitHub: https://github.com/genieDebugs777

GENIUS.

Built with intention. Refined with purpose.

More than a name. A purpose to fulfil.

© 2026 Genius Kekana.
