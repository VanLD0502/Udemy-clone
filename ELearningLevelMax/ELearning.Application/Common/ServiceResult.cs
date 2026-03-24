namespace ELearning.Application.Common;

public enum StatusCode
{
    Ok = 200,
    NotFound = 404,
    BadRequest = 400,
    Unauthorized = 401,
    Forbidden = 403,
    ValidationError = 422,
    InternalServerError = 500
}

public class Result<T>
{
    public bool IsSuccess { get; set; }
    public string Message { get; set; } = string.Empty;
    public T? Data { get; set; }
    public int Status { get; set; } = (int)StatusCode.Ok;

    public static Result<T> Success(T data, string message = "")
    {
        return new Result<T> { IsSuccess = true, Data = data, Message = message, Status = (int)StatusCode.Ok };
    }

    public static Result<T> Failure(string message, StatusCode status = StatusCode.BadRequest)
    {
        return new Result<T> { IsSuccess = false, Message = message, Status = (int)status };
    }
}