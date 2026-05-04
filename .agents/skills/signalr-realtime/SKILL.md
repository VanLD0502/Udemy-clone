---
name: signalr-realtime
description: >
  Implements real-time features using SignalR for the LearnSphere platform.
  Covers Hub creation on .NET backend, INotificationService pattern,
  frontend SignalR connection as singleton service, and Zustand store
  integration. Use when adding real-time notifications, live updates,
  or any WebSocket-based communication feature.
---

# SignalR Real-time Skill

## When to Use
- Adding real-time notifications
- Implementing live updates (e.g., cart sync, course status)
- Creating new SignalR Hubs
- Connecting frontend to WebSocket events

## Backend Pattern

### Hub (Infrastructure layer)
```csharp
// ELearning.Infrastructure/Hubs/NotificationHub.cs
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        await Groups.AddToGroupAsync(Context.ConnectionId, userId!);
        await base.OnConnectedAsync();
    }
}
```

### Service Interface (Application layer)
```csharp
// Always define interface in Application, implement in Infrastructure
public interface INotificationService
{
    Task NotifyCartUpdatedAsync(string userId);
    Task NotifyEnrollmentAsync(string userId, string courseName);
    Task SendNotificationAsync(string userId, AppNotification notification);
}
```

### Trigger from Handlers
```csharp
// Inside a Command handler — after successful transaction
await _notificationService.NotifyEnrollmentAsync(userId, course.Title);
```

## Frontend Pattern

### Connection Service (Singleton)
```typescript
// src/services/notificationService.ts
import * as signalR from '@microsoft/signalr';

class NotificationService {
  private connection: signalR.HubConnection;
  
  constructor() {
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('/hubs/notification', { withCredentials: true })
      .withAutomaticReconnect()
      .build();
  }
  
  async start() { await this.connection.start(); }
  
  onNotification(callback: (notification: AppNotification) => void) {
    this.connection.on('ReceiveNotification', callback);
  }
}

export const notificationService = new NotificationService();
```

### Zustand Store Integration
```typescript
// src/stores/useNotificationStore.ts — connect in useEffect
notificationService.onNotification((notification) => {
  useNotificationStore.getState().addNotification(notification);
});
```

## Reference Files
- Store: `src/stores/useNotificationStore.ts`
- Service: `src/services/`
