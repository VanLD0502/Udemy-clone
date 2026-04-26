# 🚀 LearnSphere — Lộ Trình Phát Triển & Kiến Thức Thu Được

> Tài liệu này phân tích toàn bộ trạng thái hiện tại của project LearnSphere, đề xuất hướng phát triển theo từng giai đoạn, và liệt kê các kiến thức kỹ thuật mà bác sẽ thu được qua từng milestone.

---

## 📊 Đánh Giá Hiện Trạng (Tháng 4/2026)

### Đã Hoàn Thành ✅
| Tầng | Tính năng | Trạng thái |
|---|---|---|
| **Backend** | Clean Architecture + CQRS (MediatR) | ✅ Hoàn chỉnh |
| **Backend** | JWT Auth + Role-based (Admin/User) | ✅ |
| **Backend** | Course CRUD + Review/Approval Workflow | ✅ |
| **Backend** | Cart + Checkout (Stripe, PayPal, VNPay) | ✅ |
| **Backend** | Enrollment qua Webhook (Single Source of Truth) | ✅ |
| **Backend** | Coupon System | ✅ |
| **Backend** | Price Matrix đa tiền tệ (VND, USD, EUR, JPY) | ✅ |
| **Backend** | HLS Video Transcoding (FFmpeg Worker) | ✅ |
| **Backend** | SignalR Real-time Notifications | ✅ |
| **Backend** | AI Topic Tagging (Gemini) | ✅ |
| **Backend** | Hangfire Background Jobs | ✅ |
| **Frontend** | Landing Page + Carousel | ✅ |
| **Frontend** | Explore/Search Page + Filters | ✅ |
| **Frontend** | Course Detail Page | ✅ |
| **Frontend** | Course Player (HLS streaming) | ✅ |
| **Frontend** | Cart + Checkout Flow | ✅ |
| **Frontend** | Instructor Dashboard + Course Editor | ✅ |
| **Frontend** | Admin Panel (Category, Course Review) | ✅ |
| **Frontend** | Zustand State + SignalR Integration | ✅ |

### Chưa Có / Cần Phát Triển ❌
- ❌ Hệ thống Quiz/Exam hoàn chỉnh (có file nhưng chưa tích hợp BE)
- ❌ Certificate of Completion
- ❌ Instructor Analytics (Revenue, Student stats)
- ❌ Student Progress Tracking
- ❌ Discussion Forum / Q&A per Lecture
- ❌ Wishlist
- ❌ Course Recommendation Engine
- ❌ Mobile Responsive (đang Desktop-first)
- ❌ Email Templates (Welcome, Enrollment, Receipt)
- ❌ Unit Tests & Integration Tests
- ❌ CI/CD Pipeline
- ❌ Docker Deployment

---

## 🗺️ Lộ Trình Phát Triển (4 Giai Đoạn)

### 🟢 Giai Đoạn 1: Hoàn Thiện Core Experience (2-3 tuần)
> **Mục tiêu:** Biến sản phẩm từ "prototype" thành "usable product"

#### 1.1 Quiz & Exam System
Hoàn thiện luồng Quiz inline (trong bài giảng) và Exam cuối khóa.

**Backend:**
- `Features/Quiz/` — CQRS cho Quiz CRUD, Submit Answer, Calculate Score
- Entity: `Quiz`, `QuizQuestion`, `QuizOption`, `QuizAttempt`, `QuizAnswer`
- Business rules: Số lần làm bài, thời gian giới hạn, điểm đạt

**Frontend:**
- `QuizPlayer.tsx` — Giao diện làm bài (countdown timer, progress bar)
- `QuizResult.tsx` — Hiển thị kết quả, đáp án đúng/sai
- Tích hợp vào `CourseViewPage.tsx` (lecture → quiz → next lecture)

| Kiến thức thu được |
|---|
| ⭐ **State Machine Pattern** — Quản lý trạng thái phức tạp (Not Started → In Progress → Submitted → Graded) |
| ⭐ **Timed Operations** — Background job kiểm tra timeout |
| ⭐ **Complex Form State** — Multi-step quiz với validation |

---

#### 1.2 Student Progress Tracking
Theo dõi tiến độ học của sinh viên (% hoàn thành, lecture nào đã xem).

**Backend:**
- Entity: `LectureProgress` (UserId, LectureId, IsCompleted, WatchedDuration)
- API: `POST /api/courses/{id}/lectures/{id}/progress` (gọi mỗi 30s)
- Query: `GET /api/courses/{id}/progress` → % hoàn thành tổng

**Frontend:**
- Progress bar trên Course Card (ở MyCourses)
- Checkmark trên sidebar lecture list
- "Continue Learning" button trên Landing Page

| Kiến thức thu được |
|---|
| ⭐ **Debounced API Calls** — Gọi API progress mỗi 30s thay vì mỗi giây |
| ⭐ **Optimistic UI Updates** — Cập nhật UI trước khi API trả về |
| ⭐ **Aggregation Queries** — Tính % hoàn thành từ nhiều bảng |

---

#### 1.3 Certificate of Completion
Tự động cấp chứng chỉ khi hoàn thành khóa học + đạt điểm Exam.

**Backend:**
- Entity: `Certificate` (UserId, CourseId, IssuedAt, CertificateNumber, PdfUrl)
- Service: `ICertificateGenerator` — Dùng thư viện QuestPDF/iTextSharp tạo PDF
- Trigger: Background Job sau khi progress = 100% + exam passed

**Frontend:**
- `CertificatePage.tsx` — Hiển thị chứng chỉ đẹp, nút Download PDF
- Share lên LinkedIn/Facebook

| Kiến thức thu được |
|---|
| ⭐ **PDF Generation** — Tạo tài liệu PDF động từ template |
| ⭐ **Event-Driven Architecture** — Certificate trigger bởi progress event |
| ⭐ **Social Sharing API** — Tích hợp share lên mạng xã hội |

---

### 🔵 Giai Đoạn 2: Engagement & Growth (3-4 tuần)
> **Mục tiêu:** Tăng tương tác người dùng và giá trị nền tảng

#### 2.1 Q&A Discussion per Lecture
Hệ thống hỏi đáp gắn liền với từng bài giảng (giống Udemy).

**Backend:**
- Entity: `Question`, `Answer`, `QuestionVote`
- Features: CRUD, Vote (upvote/downvote), Mark as Answered
- Notification: Instructor nhận thông báo khi có câu hỏi mới

**Frontend:**
- Tab Q&A trong CoursePlayer (đã có mock trong Stitch)
- Rich text editor cho câu hỏi (code blocks, images)
- Filter: Most Voted, Unanswered, My Questions

| Kiến thức thu được |
|---|
| ⭐ **Nested Comments Pattern** — Reply tree (recursive rendering) |
| ⭐ **Voting System** — Optimistic updates + anti-spam |
| ⭐ **Rich Text Editor Integration** — TipTap/Lexical |

---

#### 2.2 Ratings & Reviews (Hoàn thiện)
Cải thiện hệ thống đánh giá khóa học.

**Backend:**
- Entity: `CourseReview` (rating 1-5, comment, helpful_count)
- Aggregation: Cập nhật `Course.Rating` và `Course.NumReviews` real-time
- Moderation: Admin approve/reject reviews

**Frontend:**
- Review form với star rating interactive
- Review list với filter (Most Recent, Highest Rated)
- "Was this helpful?" button

| Kiến thức thu được |
|---|
| ⭐ **Materialized Aggregates** — Tính toán trước rating trung bình |
| ⭐ **Pagination Patterns** — Cursor-based vs Offset-based |

---

#### 2.3 Course Recommendation Engine
Gợi ý khóa học dựa trên hành vi người dùng.

**Backend:**
- **Phase 1:** Content-based filtering (cùng Category/Topic)
- **Phase 2:** Collaborative filtering (người học A cũng học B)
- **Phase 3:** AI-powered (Gemini phân tích learning path)
- Cache recommendations trong Redis (TTL 24h)

**Frontend:**
- "Because you enrolled in X" carousel trên Landing
- "Students also bought" trên Course Detail
- Personalized homepage sections

| Kiến thức thu được |
|---|
| ⭐ **Recommendation Algorithms** — Content-based, Collaborative filtering |
| ⭐ **Redis Caching Strategies** — Cache invalidation, TTL management |
| ⭐ **AI/ML Integration** — Embedding vectors, similarity scoring |

---

#### 2.4 Instructor Analytics Dashboard
Dashboard cho giảng viên xem doanh thu, số lượng học viên, ratings.

**Backend:**
- Query: Revenue per course, per month
- Query: Enrollment trends (daily/weekly/monthly)
- Query: Top performing courses

**Frontend:**
- Charts: Line chart (revenue trend), Bar chart (enrollments), Pie chart (revenue by course)
- Thư viện: **Recharts** hoặc **Chart.js**
- Date range filter, Export CSV

| Kiến thức thu được |
|---|
| ⭐ **Data Visualization** — Chart libraries, data transformation |
| ⭐ **Complex SQL Queries** — GROUP BY, Window Functions, CTEs |
| ⭐ **Report Generation** — CSV/Excel export |

---

### 🟣 Giai Đoạn 3: Scale & Quality (4-6 tuần)
> **Mục tiêu:** Production-ready, DevOps, Testing

#### 3.1 Testing Infrastructure
Xây dựng bộ test tự động cho cả Backend và Frontend.

**Backend:**
- **Unit Tests:** xUnit + Moq cho Handlers (Application layer)
- **Integration Tests:** WebApplicationFactory + SQLite In-Memory
- **API Tests:** Postman/Newman collection cho CI

**Frontend:**
- **Unit Tests:** Vitest + React Testing Library
- **E2E Tests:** Playwright cho critical flows (Login → Browse → Checkout)
- Coverage target: ≥ 70%

| Kiến thức thu được |
|---|
| ⭐ **TDD/BDD** — Test-Driven Development mindset |
| ⭐ **Mocking & Stubbing** — Isolate dependencies |
| ⭐ **E2E Testing** — Playwright browser automation |
| ⭐ **Code Coverage** — Measuring test quality |

---

#### 3.2 Docker & CI/CD
Container hóa ứng dụng và thiết lập pipeline tự động.

**Docker:**
```yaml
# docker-compose.prod.yml
services:
  api:         # .NET 8 API
  frontend:    # Nginx + React build
  db:          # SQL Server / PostgreSQL
  redis:       # Cache
  rabbitmq:    # Message Queue (thay thế Hangfire)
  videoworker: # FFmpeg transcoder
```

**CI/CD (GitHub Actions):**
```
Push → Build → Test → Docker Build → Push to Registry → Deploy to VPS/Cloud
```

| Kiến thức thu được |
|---|
| ⭐ **Docker Multi-stage Builds** — Optimize image size |
| ⭐ **Docker Compose** — Orchestrate multi-service apps |
| ⭐ **GitHub Actions** — CI/CD pipeline automation |
| ⭐ **Linux Server Administration** — Nginx, SSL, deployment |

---

#### 3.3 Migrate to Message Queue (RabbitMQ / MassTransit)
Thay thế Hangfire bằng RabbitMQ cho các tác vụ nền.

> [!TIP]
> Bác đang có file `MasstransitRabbitMQ` đang mở — đây chính là kiến thức cần thiết cho bước này!

**Kiến trúc mới:**
```
API → Publish Event (MassTransit) → RabbitMQ → Consumer (Worker Service)
```

**Use cases:**
- Video transcoding events
- Email sending
- AI Topic Tagging
- Certificate generation

| Kiến thức thu được |
|---|
| ⭐ **Message Queue Patterns** — Pub/Sub, Request/Reply, Saga |
| ⭐ **MassTransit** — .NET abstraction cho RabbitMQ |
| ⭐ **Event-Driven Architecture** — Decoupled microservices |
| ⭐ **Retry & Dead Letter Queues** — Error handling |

---

#### 3.4 Caching Layer (Redis Advanced)
Nâng cấp từ dùng Redis cơ bản lên caching chiến lược.

**Patterns:**
- **Cache-Aside** cho Course listings (hot data)
- **Write-Through** cho Shopping Cart
- **Cache Invalidation** khi Course updated
- **Distributed Locking** cho concurrent operations

| Kiến thức thu được |
|---|
| ⭐ **Caching Strategies** — TTL, Eviction policies |
| ⭐ **Cache Stampede Prevention** — Distributed locking |
| ⭐ **Redis Data Structures** — Sets, Sorted Sets, Hashes |

---

### 🔴 Giai Đoạn 4: Advanced & Differentiator (6-8 tuần)
> **Mục tiêu:** Nâng tầm project thành portfolio-grade showcase

#### 4.1 Microservices Migration
Tách dần monolith thành các service độc lập.

```
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  API Gateway│   │ Course Svc  │   │ Payment Svc │
│  (Ocelot)   │──▶│ (.NET 8)    │   │ (.NET 8)    │
└─────────────┘   └─────────────┘   └─────────────┘
                  ┌─────────────┐   ┌─────────────┐
                  │ Enrollment  │   │ Notification│
                  │ Service     │   │ Service     │
                  └─────────────┘   └─────────────┘
```

| Kiến thức thu được |
|---|
| ⭐ **API Gateway** — Ocelot / YARP |
| ⭐ **Service Discovery** — Consul |
| ⭐ **Distributed Transactions** — Saga Pattern |
| ⭐ **gRPC** — Inter-service communication |

---

#### 4.2 AI-Powered Learning Assistant
Chatbot AI hỗ trợ học viên trong quá trình học.

**Features:**
- Hỏi đáp về nội dung bài giảng (RAG - Retrieval Augmented Generation)
- Tóm tắt nội dung bài giảng
- Gợi ý bài tập dựa trên điểm yếu
- Code review tự động cho bài tập lập trình

| Kiến thức thu được |
|---|
| ⭐ **RAG Architecture** — Vector DB (Pinecone/Qdrant) + LLM |
| ⭐ **Prompt Engineering** — System prompts, few-shot learning |
| ⭐ **Streaming Responses** — Server-Sent Events for AI chat |

---

#### 4.3 Mobile App (React Native / Flutter)
Mở rộng ra nền tảng di động.

| Kiến thức thu được |
|---|
| ⭐ **Cross-Platform Development** |
| ⭐ **Offline-first Architecture** |
| ⭐ **Push Notifications** — Firebase Cloud Messaging |

---

## 📈 Tổng Kết Kiến Thức Theo Lĩnh Vực

### 🏗️ Architecture & Design Patterns
| Pattern | Giai đoạn |
|---|---|
| Clean Architecture | ✅ Đã có |
| CQRS + MediatR | ✅ Đã có |
| Repository + UnitOfWork | ✅ Đã có |
| Event-Driven (Pub/Sub) | GĐ 3 |
| Saga Pattern | GĐ 4 |
| Microservices | GĐ 4 |
| API Gateway | GĐ 4 |

### 🛠️ Backend Technologies
| Công nghệ | Giai đoạn |
|---|---|
| .NET 8 / ASP.NET Core | ✅ Đã có |
| Entity Framework Core | ✅ Đã có |
| Redis (basic) | ✅ Đã có |
| SignalR | ✅ Đã có |
| Hangfire | ✅ Đã có |
| RabbitMQ / MassTransit | GĐ 3 |
| Redis (advanced caching) | GĐ 3 |
| gRPC | GĐ 4 |
| Elasticsearch (full-text search) | GĐ 4 |

### 🎨 Frontend Technologies
| Công nghệ | Giai đoạn |
|---|---|
| React 19 + TypeScript | ✅ Đã có |
| Zustand + TanStack Query | ✅ Đã có |
| Framer Motion | ✅ Đã có |
| Recharts (data viz) | GĐ 2 |
| Playwright (E2E) | GĐ 3 |
| React Native / Flutter | GĐ 4 |

### ☁️ DevOps & Cloud
| Công nghệ | Giai đoạn |
|---|---|
| Docker | GĐ 3 |
| Docker Compose | GĐ 3 |
| GitHub Actions CI/CD | GĐ 3 |
| Nginx Reverse Proxy | GĐ 3 |
| Kubernetes (optional) | GĐ 4 |
| Cloud Deploy (AWS/Azure) | GĐ 4 |

### 🤖 AI / Machine Learning
| Công nghệ | Giai đoạn |
|---|---|
| Gemini API (Topic Tagging) | ✅ Đã có |
| Content-based Recommendation | GĐ 2 |
| RAG (Retrieval Augmented Gen) | GĐ 4 |
| Vector Database | GĐ 4 |

---

## 💡 Khuyến Nghị Ưu Tiên

> [!IMPORTANT]
> **Nếu bác chỉ có 2 tuần**, hãy tập trung vào:
> 1. **Quiz System** — Đây là tính năng "thiếu nhất" cho một E-Learning platform hoàn chỉnh
> 2. **Progress Tracking** — Cực kỳ quan trọng cho UX, cho thấy bác hiểu user journey
> 3. **Docker Compose** — Một `docker-compose up` chạy toàn bộ hệ thống = ấn tượng cực mạnh trong phỏng vấn

> [!TIP]
> **Nếu mục tiêu là phỏng vấn**, hãy ưu tiên:
> 1. **Testing (xUnit + Playwright)** — Nhiều công ty đánh giá rất cao
> 2. **RabbitMQ/MassTransit** — Bác đang học nó rồi (file đang mở!), hãy tích hợp ngay vào project
> 3. **CI/CD Pipeline** — Cho thấy bác hiểu full SDLC

> [!NOTE]
> **Giá trị portfolio cao nhất** khi project có đủ 3 yếu tố:
> 1. ✅ **Kiến trúc sạch** (Clean Architecture + CQRS) — Đã có
> 2. 🔲 **Test coverage** ≥ 70% — Chưa có
> 3. 🔲 **Deployable** (Docker + CI/CD) — Chưa có
