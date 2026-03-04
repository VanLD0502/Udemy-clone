using System;

namespace ELearning.Contracts;

public record TranscodeMessage(
    string Bucket,
    string Key,
    string OriginalFileName,
    string CallbackId // optional: client id or DB id
);