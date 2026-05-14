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

public class Result
{
    public bool IsSuccess { get; set; }
    public object Message { get; set; } = string.Empty;
    public int Status { get; set; } = (int)StatusCode.Ok;

    public static Result Success(string message = "")
    {
        return new Result { IsSuccess = true, Message = message, Status = (int)StatusCode.Ok };
    }

    public static Result Failure(object message, StatusCode status = StatusCode.BadRequest)
    {
        return new Result { IsSuccess = false, Message = message, Status = (int)status };
    }
}

public class Result<T> : Result
{
    public T? Data { get; set; }

    public static Result<T> Success(T data, string message = "")
    {
        return new Result<T> { IsSuccess = true, Data = data, Message = message, Status = (int)StatusCode.Ok };
    }

    public new static Result<T> Failure(object message, StatusCode status = StatusCode.BadRequest)
    {
        return new Result<T> { IsSuccess = false, Message = message, Status = (int)status };
    }
}
