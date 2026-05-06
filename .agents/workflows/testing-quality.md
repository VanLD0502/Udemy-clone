---
name: testing-quality
description: Testing and quality assurance workflow for LearnSphere. Covers identifying testable units, writing backend tests (xUnit + Moq), frontend tests (Vitest + RTL), and analyzing coverage.
---

# Workflow: Testing & Quality

## Purpose
Standard testing and quality assurance process for the LearnSphere platform.

## Tech Stack Testing
| Layer | Framework | Runner |
|:------|:----------|:-------|
| Backend Unit | xUnit + Moq | `dotnet test` |
| Backend Integration | xUnit + WebApplicationFactory | `dotnet test` |
| Frontend Unit | Vitest + React Testing Library | `npm run test` |
| E2E (Phase 3) | Playwright | `npx playwright test` |

## Steps

### Step 1: Identify Testable Units
- **Backend Handlers:** Each Command/Query handler = one test class.
- **Backend Services:** Each service method = multiple test cases.
- **Frontend Components:** Logic-heavy components = test rendering and interaction.
- **Frontend Hooks/Stores:** Custom hooks and Zustand stores = test state transitions.

### Step 2: Implement Test Cases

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
        // Test failure paths as well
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

### Step 3: Execute Test Suites
```powershell
# Backend
dotnet test ELearningLevelMax/ELearning.sln --verbosity normal

# Frontend (Ensure Vitest is configured)
cd frontend && npm run test
```

### Step 4: Analyze Test Coverage
- Target: ≥70% coverage for production code.
- Focus: Handlers, Services, and Complex components.
- Exclude: DTOs, Entities (pure data), and Configuration files.

### Step 5: Resolve Test Failures
- If tests fail: use the `bug-triage` workflow to debug.
- If tests are flaky: check asynchronous timing and mock setups.
- Update tests whenever code changes.

### Step 6: Quality Assurance Report
```
## Test Report
- ✅ Backend: X/Y tests passed
- ✅ Frontend: X/Y tests passed
- 📊 Coverage: XX%
- 🔴 Failures: [list if any]
```
