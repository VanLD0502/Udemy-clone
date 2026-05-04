---
name: testing-quality
description: >
  Testing and quality assurance workflow for LearnSphere. Covers
  identifying testable units, writing backend tests (xUnit + Moq),
  frontend tests (Vitest + RTL), running test suites, analyzing
  coverage, and fixing failures. Use when writing tests or doing
  quality audits.
---

# Workflow: Testing & Quality

## Mục Đích
Quy trình viết test và kiểm tra chất lượng code cho LearnSphere.

## Tech Stack Testing
| Layer | Framework | Runner |
|:------|:----------|:-------|
| Backend Unit | xUnit + Moq | `dotnet test` |
| Backend Integration | xUnit + WebApplicationFactory | `dotnet test` |
| Frontend Unit | Vitest + React Testing Library | `npm run test` |
| E2E (Phase 3) | Playwright | `npx playwright test` |

## Các Bước

### Bước 1: Xác Định Testable Units
- **Backend Handlers:** Mỗi Command/Query handler = 1 test class
- **Backend Services:** Mỗi service method = multiple test cases
- **Frontend Components:** Components có logic = test rendering + interaction
- **Frontend Hooks/Stores:** Custom hooks, Zustand stores = test state changes

### Bước 2: Viết Tests

#### Backend Test Template (xUnit + Moq)
```csharp
public class CreateCourseHandlerTests
{
    private readonly Mock<IUnitOfWork> _unitOfWorkMock;
    private readonly CreateCourseHandler _handler;

    public CreateCourseHandlerTests()
    {
        _unitOfWorkMock = new Mock<IUnitOfWork>();
        _handler = new CreateCourseHandler(_unitOfWorkMock.Object);
    }

    [Fact]
    public async Task Handle_ValidCommand_ReturnsSuccessResult()
    {
        // Arrange
        var command = new CreateCourseCommand { Title = "Test Course" };
        // Setup mocks...

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.True(result.IsSuccess);
    }

    [Fact]
    public async Task Handle_InvalidData_ReturnsFailure()
    {
        // Test failure paths too
    }
}
```

#### Frontend Test Template (Vitest + RTL)
```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CourseCard } from './CourseCard';

describe('CourseCard', () => {
  it('renders course title', () => {
    render(<CourseCard course={mockCourse} />);
    expect(screen.getByText('Test Course')).toBeInTheDocument();
  });

  it('calls onEnroll when button clicked', () => {
    const onEnroll = vi.fn();
    render(<CourseCard course={mockCourse} onEnroll={onEnroll} />);
    fireEvent.click(screen.getByRole('button', { name: /enroll/i }));
    expect(onEnroll).toHaveBeenCalledWith(mockCourse.id);
  });
});
```

### Bước 3: Chạy Tests
```powershell
# Backend
dotnet test ELearningLevelMax/ELearning.sln --verbosity normal

# Frontend (cần setup Vitest trước)
cd frontend && npm run test
```

### Bước 4: Phân Tích Coverage
- Target: ≥70% coverage cho production code
- Focus on: Handlers, Services, Complex components
- Skip: DTOs, Entities (pure data), Config files

### Bước 5: Fix Failures
- Nếu test fail → dùng workflow `bug-triage` để debug
- Nếu test flaky → check async timing, mock setup
- Update tests khi code changes

### Bước 6: Báo Cáo
```
## Test Report
- ✅ Backend: X/Y tests passed
- ✅ Frontend: X/Y tests passed
- 📊 Coverage: XX%
- 🔴 Failures: [list if any]
```
