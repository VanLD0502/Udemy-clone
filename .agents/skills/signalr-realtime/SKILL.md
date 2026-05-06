---
name: signalr-realtime
description: Implements real-time features using SignalR. Covers Hubs, INotificationService, frontend connections, and Zustand store integration.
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
