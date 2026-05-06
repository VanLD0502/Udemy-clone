using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ELearning.Infrastructure.Realtime;

[Authorize]
public class NotificationHub : Hub
{
    // Hub này dùng để phục vụ đẩy thông báo (CartUpdated, NewNotification, v.v.)
}

