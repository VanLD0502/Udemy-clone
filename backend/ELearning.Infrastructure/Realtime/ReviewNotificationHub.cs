using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ELearning.Infrastructure.Realtime;

[Authorize(Roles = "Admin")]
public class ReviewNotificationHub : Hub
{
}

