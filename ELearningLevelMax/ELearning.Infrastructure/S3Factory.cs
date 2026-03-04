using Amazon;
using Amazon.S3;
using Amazon.S3.Model;

public static class S3Factory
{
    public static IAmazonS3 Create(string serviceUrl, string accessKey, string secretKey, bool usePathStyle)
    {
        var config = new AmazonS3Config
        {
            ServiceURL = serviceUrl,
            ForcePathStyle = usePathStyle,
            UseHttp = true
        };
        return new AmazonS3Client(accessKey, secretKey, config);
    }

}
