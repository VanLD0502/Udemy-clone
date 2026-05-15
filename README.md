<p align="center">
  <img src="https://img.shields.io/badge/.NET-9.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-7.2-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
</p>

# 🎓 LearnSphere — Full-Stack E-Learning Platform

> A production-grade online learning platform inspired by Udemy, built with **Clean Architecture**, **CQRS**, and modern full-stack technologies. Features multi-gateway payment processing, HLS adaptive video streaming, real-time notifications, AI-powered content tagging, and a comprehensive multi-role admin system.

---

## 📑 Table of Contents

- [Architecture Overview](#-architecture-overview)
- [Tech Stack](#-tech-stack)
- [Key Features](#-key-features)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [API Endpoints](#-api-endpoints)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Screenshots](#-screenshots)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                             │
│          React 19 · TypeScript · Zustand · TanStack Query           │
└──────────────┬──────────────────────────────────┬───────────────────┘
               │ REST API (HTTPS)                 │ WebSocket (SignalR)
               ▼                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     API LAYER (ASP.NET Core)                        │
│         Controllers · Middleware · Filters · SignalR Hub            │
├─────────────────────────────────────────────────────────────────────┤
│                   APPLICATION LAYER (MediatR)                       │
│    Commands (Write) ──── CQRS ──── Queries (Read)                   │
│         │                                  │                        │
│    Validators            Result<T> Pattern (no exceptions)          │
├─────────────────────────────────────────────────────────────────────┤
│                      DOMAIN LAYER (Core)                            │
│           Entities · Enums · Interfaces · DTOs                      │
├─────────────────────────────────────────────────────────────────────┤
│                  INFRASTRUCTURE LAYER (I/O)                         │
│   EF Core · Redis · S3 (MinIO) · Stripe · PayPal · VNPay           │
│   Hangfire · SignalR · FFmpeg · Gemini AI · SMTP                    │
└─────────────────────────────────────────────────────────────────────┘
         │              │              │               │
    ┌────┴────┐   ┌────┴────┐   ┌────┴─────┐   ┌─────┴─────┐
    │SQL Server│   │  Redis  │   │S3 (MinIO)│   │ RabbitMQ  │
    └─────────┘   └─────────┘   └──────────┘   └───────────┘
```

The backend strictly follows **Clean Architecture** with one-way dependency flow:

```
Domain ← Application ← Infrastructure ← Api
```

- **Domain**: Pure business entities, enums, and interfaces — zero external dependencies
- **Application**: CQRS handlers via MediatR, always returns `Result<T>`, never throws HTTP exceptions
- **Infrastructure**: Database, external services, caching, file storage — all I/O lives here
- **Api**: Controllers, middleware, authentication filters — the entry point

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **.NET 9 / ASP.NET Core** | Web API framework |
| **Entity Framework Core 9** | ORM with Code-First migrations |
| **MediatR** | CQRS command/query dispatching |
| **SQL Server** | Primary relational database |
| **Redis 7.2** | Distributed caching (price matrix, sessions) |
| **SignalR** | Real-time WebSocket notifications |
| **Hangfire** | Background job processing (video transcoding, emails) |
| **RabbitMQ** | Message broker for async event processing |
| **MinIO (S3-Compatible)** | Object storage for videos, images, assets |
| **FFmpeg** | HLS video transcoding (adaptive bitrate) |
| **Stripe / PayPal / VNPay** | Multi-gateway payment processing |
| **Google Gemini API** | AI-powered course topic tagging |
| **QuestPDF** | Certificate PDF generation |
| **FluentEmail + MailKit** | Transactional email service |
| **Mapster** | Object mapping |
| **MaxMind GeoIP2** | Geolocation-based currency detection |
| **Dapper** | Micro-ORM for performance-critical read queries |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **TypeScript 5.9** | Type-safe JavaScript |
| **Vite 7** | Build tool & dev server |
| **Tailwind CSS v4** | Utility-first styling with oklch color system |
| **Zustand** | Lightweight client state management |
| **TanStack Query** | Server state, caching & synchronization |
| **React Router v6** | Client-side routing with nested layouts |
| **Framer Motion** | Animations & micro-interactions |
| **Sonner** | Toast notification system |
| **HLS.js** | Adaptive bitrate video player |
| **Recharts** | Data visualization (instructor analytics) |

### DevOps & Infrastructure
| Technology | Purpose |
|---|---|
| **Docker Compose** | Local multi-service orchestration |
| **Git / GitHub** | Version control |
| **Swagger / OpenAPI** | API documentation |

---

## ✨ Key Features

### 🎬 Course Management & Content Delivery
- Full CRUD for courses with **multi-step creation wizard** (intended learners → basic info → curriculum → pricing → promotions)
- **HLS adaptive bitrate streaming** — FFmpeg transcodes uploaded videos into multiple quality levels (360p, 480p, 720p, 1080p)
- Dedicated **Video Worker** service consuming RabbitMQ messages for async transcoding
- Curriculum builder with **drag-and-drop** section & lecture ordering
- S3-compatible storage (MinIO) for all media assets with presigned URLs

### 💳 Payment & Commerce
- **3 payment gateways**: Stripe, PayPal, VNPay — unified checkout abstraction
- **Webhook-driven enrollment** — courses are unlocked only after payment confirmation (single source of truth)
- **Multi-currency pricing engine** supporting USD, VND, EUR, JPY with real-time exchange rates
- **Price Matrix** with tiered pricing — cached in Redis for sub-millisecond lookups
- **Coupon system** with percentage/fixed discounts, expiry dates, and usage limits
- **Instructor wallet & payout system** — revenue tracking, wallet transactions, payout requests

### 🔐 Authentication & Authorization
- JWT-based authentication with **access + refresh token** rotation
- **Google OAuth** integration for social login
- **Role-based access control** (Student, Instructor, Admin) with granular permissions
- Protected routes on both frontend and backend

### 📊 Admin Panel
- **Course review & approval workflow** — Admins review submitted courses before publishing
- **Category management** — hierarchical categories with topics
- **Marketing hub** — campaign management for promotions
- **Financial dashboard** — platform-wide revenue analytics
- **Review history** with detailed audit trail

### 👨‍🏫 Instructor Dashboard
- **Course management** — create, edit, submit for review
- **Revenue analytics** — earnings breakdown with charts (Recharts)
- **Financial reports** — detailed transaction history with multi-currency display
- **Profile management** — public instructor profile with bio and social links
- **Payout management** — request payouts with configurable payment methods

### 🧠 AI & Smart Features
- **AI topic tagging** — Google Gemini automatically suggests relevant topics for courses
- **GeoIP-based currency detection** — auto-detects user's country to show local pricing
- **Smart search** with filters (category, price range, rating, level)

### 🔔 Real-Time Features
- **SignalR notifications** — instant updates for enrollment confirmations, review status changes, and system alerts
- **Live notification bell** with unread count badge
- **Zustand ↔ SignalR integration** — frontend state syncs with server events

### 🎓 Learning Experience
- **Course player** with HLS streaming and progress tracking
- **Quiz system** — create quizzes with multiple-choice questions, timed attempts, and auto-grading
- **Discussion forum** per lecture — threaded comments with upvoting
- **My Learning** dashboard — enrolled courses with progress indicators
- **Certificate of completion** — auto-generated PDF certificates (QuestPDF)

---

## 📁 Project Structure

```
LearnSphere/
├── backend/
│   ├── ELearning.Api/              # ASP.NET Core Web API
│   │   ├── Controllers/            # 21 API controllers
│   │   ├── Middleware/             # Error handling, auth middleware
│   │   └── Program.cs             # App configuration & DI
│   │
│   ├── ELearning.Application/     # Business logic (CQRS)
│   │   └── Features/              # 22 feature modules
│   │       ├── Auth/              #   Authentication commands & queries
│   │       ├── Courses/           #   Course CRUD operations
│   │       ├── Carts/             #   Shopping cart management
│   │       ├── Payments/          #   Payment processing & callbacks
│   │       ├── Enrollments/       #   Student enrollment logic
│   │       ├── Coupons/           #   Discount coupon management
│   │       ├── Currencies/        #   Multi-currency support
│   │       ├── Quiz/              #   Quiz & exam system
│   │       ├── Discussions/       #   Lecture Q&A forum
│   │       ├── Instructors/       #   Instructor operations
│   │       ├── Admin/             #   Admin-specific operations
│   │       ├── Webhooks/          #   Payment webhook handlers
│   │       └── ...                #   Categories, Chapters, Lectures, etc.
│   │
│   ├── ELearning.Domain/          # Core entities & interfaces
│   │   └── Entities/
│   │       ├── Course/            #   29 entity classes
│   │       ├── Order/             #   Order, OrderItem
│   │       ├── Payment/           #   Wallet, PayoutRequest, Transactions
│   │       ├── Cart/              #   Shopping cart entities
│   │       └── Authen/            #   User & role entities
│   │
│   ├── ELearning.Infrastructure/  # External services & data access
│   │   ├── Services/              #   19 service implementations
│   │   │   ├── PaymentProviders/  #     Stripe, PayPal, VNPay
│   │   │   ├── TranscodeService/  #     FFmpeg HLS transcoding
│   │   │   ├── GeminiAIService/   #     Google AI integration
│   │   │   ├── S3StorageService/  #     MinIO object storage
│   │   │   └── ...               #     Redis, Email, JWT, etc.
│   │   ├── Context/               #   EF Core DbContext
│   │   ├── Repositories/          #   Repository + UnitOfWork
│   │   ├── Configurations/        #   Fluent API entity configs
│   │   ├── Migrations/            #   Database migrations
│   │   └── Realtime/              #   SignalR hub implementations
│   │
│   ├── ELearning.VideoWorker/     # Standalone video transcoding worker
│   ├── ELearning.Contracts/       # Shared DTOs & contracts
│   ├── ELearning.ArchitectureTests/ # Architecture rule validation
│   └── docker-compose.yml         # Redis, RabbitMQ, MinIO
│
└── frontend/
    ├── src/
    │   ├── features/               # 14 feature modules
    │   │   ├── landing/            #   Landing page & public pages
    │   │   ├── auth/               #   Login, Register, OAuth
    │   │   ├── courses/            #   Course detail, explore, player
    │   │   ├── course-editor/      #   Instructor course management
    │   │   ├── cart/               #   Cart, checkout, payment result
    │   │   ├── instructor/         #   Instructor dashboard & analytics
    │   │   ├── admin/              #   Admin panel & review system
    │   │   ├── quiz/               #   Quiz editor & player
    │   │   ├── discussions/        #   Lecture Q&A system
    │   │   ├── my-learning/        #   Student enrolled courses
    │   │   ├── notifications/      #   Real-time notification system
    │   │   ├── search/             #   Search & filter interface
    │   │   └── user/               #   User profile management
    │   │
    │   ├── shared/                 # Shared components & utilities
    │   │   ├── components/         #   Reusable UI components
    │   │   ├── hooks/              #   Custom React hooks
    │   │   ├── stores/             #   Zustand global stores
    │   │   ├── lib/                #   Utility functions
    │   │   └── types/              #   TypeScript type definitions
    │   │
    │   ├── index.css               # Design system (oklch tokens, dark mode)
    │   ├── App.tsx                 # Root component & routing (40+ routes)
    │   └── main.tsx                # Entry point
    │
    ├── package.json
    └── vite.config.ts
```

---

## 🗄 Database Schema

The application manages **35+ entities** organized into 4 aggregate boundaries:

```mermaid
erDiagram
    User ||--o{ Enrollment : enrolls
    User ||--o{ Order : places
    User ||--o{ Cart : has
    User ||--o{ StudentReview : writes
    User ||--|| InstructorWallet : owns

    Course ||--o{ Chapter : contains
    Course ||--o{ Enrollment : "enrolled in"
    Course ||--o{ CourseTopic : tagged
    Course ||--o{ CurriculumItem : has
    Course }|--|| Category : "belongs to"
    Course ||--o| CourseRatingSummary : has
    Course ||--o{ StudentReview : receives

    Chapter ||--o{ CurriculumItem : contains
    CurriculumItem ||--o| Lecture : "is a"
    CurriculumItem ||--o| Quiz : "is a"
    Lecture ||--o{ LectureDiscussion : has
    Lecture ||--o{ LessonProgress : tracks

    Quiz ||--o{ QuizQuestion : contains
    Quiz ||--o{ QuizAttempt : "attempted by"

    Order ||--o{ OrderItem : contains
    Order ||--|| PaymentRecord : "paid via"

    InstructorWallet ||--o{ WalletTransaction : records
    InstructorWallet ||--o{ PayoutRequest : requests

    Category ||--o{ CategoryTopic : has
    Topic ||--o{ CategoryTopic : "linked to"
    Topic ||--o{ CourseTopic : tags

    Coupon ||--o{ Order : "applied to"
    PriceTiers ||--o{ Course : prices
    Currency ||--o{ PriceTiers : "denominated in"
```

---

## 🔌 API Endpoints

The API exposes **21 controllers** with **60+ endpoints**:

| Controller | Endpoints | Description |
|---|---|---|
| `AuthController` | 6 | Login, Register, OAuth, Refresh, Logout, Verify |
| `CourseController` | 8+ | CRUD, Search, Filter, Submit for Review |
| `CheckoutController` | 5 | Cart checkout, payment initiation, callbacks |
| `CartController` | 4 | Add, Remove, Get, Clear |
| `WebhookController` | 3 | Stripe, PayPal, VNPay webhooks |
| `AdminController` | 6 | Course review, approve, reject, dashboard |
| `AdminRevenueController` | 3 | Platform-wide financial analytics |
| `AdminCampaignController` | 4 | Marketing campaign management |
| `UserController` | 5 | Profile, avatar, preferences |
| `CategoryController` | 4 | Category CRUD with hierarchy |
| `CouponController` | 4 | Create, validate, apply, list |
| `LectureController` | 3 | Lecture content & progress |
| `QuizController` | 4 | Quiz CRUD, submit, results |
| `PerformanceController` | 4 | Instructor analytics & stats |
| `NotificationController` | 3 | List, mark read, real-time |
| `PriceTierController` | 3 | Multi-currency pricing management |
| `ExchangeRateController` | 2 | Real-time exchange rates |
| `AssetsController` | 4 | File upload (images, videos) to S3 |
| `TopicController` | 2 | AI-suggested topics |
| `EnrollmentsController` | 2 | Enrollment verification |
| `SystemController` | 3 | Health check, seed data |

---
## 🗺 Roadmap

### ✅ Completed
- [x] Clean Architecture + CQRS backend
- [x] JWT + Google OAuth authentication
- [x] Course CRUD with review/approval workflow
- [x] Multi-gateway payments (Stripe, PayPal, VNPay)
- [x] Webhook-driven enrollment
- [x] Multi-currency pricing engine
- [x] HLS video transcoding (FFmpeg)
- [x] Real-time SignalR notifications
- [x] AI topic tagging (Gemini)
- [x] Coupon system
- [x] Quiz system
- [x] Discussion forum per lecture
- [x] Instructor revenue dashboard
- [x] Admin panel with course review
- [x] Certificate generation (QuestPDF)

### 🔲 Planned (Not Implemented)
- [ ] Student progress tracking with completion percentage
- [ ] Course recommendation engine
- [ ] Mobile responsive design
- [ ] Email templates (welcome, receipt, enrollment)
- [ ] Unit & integration tests (xUnit, Vitest)
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Full Docker deployment
- [ ] Wishlist feature

---

## 🧪 Architecture Principles

| Principle | Implementation |
|---|---|
| **Clean Architecture** | 4-layer separation with strict dependency inversion |
| **CQRS** | Commands (write + transaction) separated from Queries (read-only) via MediatR |
| **Repository + Unit of Work** | `BeginTransaction → SaveChanges → Commit` pattern, never inject DbContext directly |
| **Result Pattern** | All handlers return `Result<T>` — business errors as values, not exceptions |
| **Event-Driven** | RabbitMQ for async processing (video transcoding, email, AI tagging) |
| **Cache-Aside** | Redis caching for price matrix, coupons, and frequently accessed data |

---

## 👤 Author

**Van Le Dinh**

- GitHub: [@VanLD0502](https://github.com/VanLD0502)

---

<p align="center">
  <sub>Built with ❤️ as an independent full-stack project to demonstrate enterprise-grade application architecture.</sub>
</p>
