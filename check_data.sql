CREATE TABLE [AspNetRoles] (
    [Id] bigint NOT NULL IDENTITY,
    [Name] nvarchar(256) NULL,
    [NormalizedName] nvarchar(256) NULL,
    [ConcurrencyStamp] nvarchar(max) NULL,
    CONSTRAINT [PK_AspNetRoles] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Carts] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Carts] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Categories] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [ParentCategoryId] int NULL,
    [Slug] nvarchar(150) NOT NULL,
    [CreatedBy] bigint NULL,
    [IsActive] bit NOT NULL,
    [IconUrl] nvarchar(500) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Categories] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Categories_Categories_ParentCategoryId] FOREIGN KEY ([ParentCategoryId]) REFERENCES [Categories] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [Currencies] (
    [Id] int NOT NULL IDENTITY,
    [Code] nvarchar(10) NOT NULL,
    [ExchangeRate] decimal(18,2) NOT NULL,
    [RoundingType] int NOT NULL,
    [Symbol] nvarchar(10) NOT NULL,
    [Price] decimal(18,2) NOT NULL,
    CONSTRAINT [PK_Currencies] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Medias] (
    [Id] bigint NOT NULL IDENTITY,
    [OwnerId] nvarchar(100) NOT NULL,
    [Url] nvarchar(1000) NOT NULL,
    [PublicId] nvarchar(255) NOT NULL,
    [ContentType] nvarchar(100) NOT NULL,
    [FileSize] bigint NOT NULL,
    [Duration] int NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Medias] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [PriceTiers] (
    [Id] int NOT NULL IDENTITY,
    [Price] decimal(18,2) NOT NULL,
    CONSTRAINT [PK_PriceTiers] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Topics] (
    [Id] bigint NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Slug] nvarchar(150) NOT NULL,
    [Description] nvarchar(max) NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Topics] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Users] (
    [Id] bigint NOT NULL IDENTITY,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    [AvatarUrl] nvarchar(500) NOT NULL,
    [CountryCode] nvarchar(10) NOT NULL,
    [CurrencyCode] nvarchar(10) NOT NULL,
    [HeadLine] nvarchar(255) NOT NULL,
    [Bio] nvarchar(max) NOT NULL,
    [FacebookUrl] nvarchar(255) NOT NULL,
    [LinkedinUrl] nvarchar(255) NOT NULL,
    [TikTokUrl] nvarchar(255) NOT NULL,
    [InstagramUrl] nvarchar(255) NOT NULL,
    [WebsiteUrl] nvarchar(255) NOT NULL,
    [FullName] nvarchar(100) NOT NULL,
    [UserName] nvarchar(256) NULL,
    [NormalizedUserName] nvarchar(256) NULL,
    [Email] nvarchar(256) NULL,
    [NormalizedEmail] nvarchar(256) NULL,
    [EmailConfirmed] bit NOT NULL,
    [PasswordHash] nvarchar(max) NULL,
    [SecurityStamp] nvarchar(max) NULL,
    [ConcurrencyStamp] nvarchar(max) NULL,
    [PhoneNumber] nvarchar(max) NULL,
    [PhoneNumberConfirmed] bit NOT NULL,
    [TwoFactorEnabled] bit NOT NULL,
    [LockoutEnd] datetimeoffset NULL,
    [LockoutEnabled] bit NOT NULL,
    [AccessFailedCount] int NOT NULL,
    CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [AspNetRoleClaims] (
    [Id] int NOT NULL IDENTITY,
    [RoleId] bigint NOT NULL,
    [ClaimType] nvarchar(max) NULL,
    [ClaimValue] nvarchar(max) NULL,
    CONSTRAINT [PK_AspNetRoleClaims] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AspNetRoleClaims_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [CategoryTopics] (
    [CategoryId] int NOT NULL,
    [TopicId] bigint NOT NULL,
    CONSTRAINT [PK_CategoryTopics] PRIMARY KEY ([CategoryId], [TopicId]),
    CONSTRAINT [FK_CategoryTopics_Categories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [Categories] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_CategoryTopics_Topics_TopicId] FOREIGN KEY ([TopicId]) REFERENCES [Topics] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [AspNetUserClaims] (
    [Id] int NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [ClaimType] nvarchar(max) NULL,
    [ClaimValue] nvarchar(max) NULL,
    CONSTRAINT [PK_AspNetUserClaims] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AspNetUserClaims_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [AspNetUserLogins] (
    [LoginProvider] nvarchar(450) NOT NULL,
    [ProviderKey] nvarchar(450) NOT NULL,
    [ProviderDisplayName] nvarchar(max) NULL,
    [UserId] bigint NOT NULL,
    CONSTRAINT [PK_AspNetUserLogins] PRIMARY KEY ([LoginProvider], [ProviderKey]),
    CONSTRAINT [FK_AspNetUserLogins_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [AspNetUserRoles] (
    [UserId] bigint NOT NULL,
    [RoleId] bigint NOT NULL,
    CONSTRAINT [PK_AspNetUserRoles] PRIMARY KEY ([UserId], [RoleId]),
    CONSTRAINT [FK_AspNetUserRoles_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [AspNetRoles] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_AspNetUserRoles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [AspNetUserTokens] (
    [UserId] bigint NOT NULL,
    [LoginProvider] nvarchar(450) NOT NULL,
    [Name] nvarchar(450) NOT NULL,
    [Value] nvarchar(max) NULL,
    CONSTRAINT [PK_AspNetUserTokens] PRIMARY KEY ([UserId], [LoginProvider], [Name]),
    CONSTRAINT [FK_AspNetUserTokens_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [AuthTokens] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [Token] nvarchar(2000) NOT NULL,
    [ExpiresAt] datetime2 NOT NULL,
    [CreatedByIp] nvarchar(max) NULL,
    [UserAgent] nvarchar(max) NULL,
    [IsRevoked] bit NOT NULL,
    [RevokedAt] datetime2 NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_AuthTokens] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AuthTokens_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [InstructorPaymentMethods] (
    [Id] bigint NOT NULL IDENTITY,
    [InstructorId] bigint NOT NULL,
    [Provider] int NOT NULL,
    [ProviderValue] nvarchar(255) NOT NULL,
    [ProviderDetail] nvarchar(max) NOT NULL,
    [AccountHolderName] nvarchar(255) NOT NULL,
    [IsDefault] bit NOT NULL,
    [IsVerified] bit NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_InstructorPaymentMethods] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_InstructorPaymentMethods_Users_InstructorId] FOREIGN KEY ([InstructorId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Notifications] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [Type] int NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Message] nvarchar(max) NOT NULL,
    [IsRead] bit NOT NULL,
    [RelatedUrl] nvarchar(max) NULL,
    [TargetId] bigint NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Notifications] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Notifications_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Orders] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [BasePrice] decimal(18,2) NOT NULL,
    [FinalPrice] decimal(18,2) NOT NULL,
    [Status] int NOT NULL,
    [Provider] nvarchar(50) NOT NULL,
    [TransactionId] nvarchar(255) NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Orders] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Orders_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [PayoutRequests] (
    [Id] bigint NOT NULL IDENTITY,
    [InstructorId] bigint NOT NULL,
    [InstructorPaymentMethodId] bigint NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [Status] int NOT NULL,
    [ProcessedAt] datetime2 NULL,
    [AdminNote] nvarchar(max) NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_PayoutRequests] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_PayoutRequests_InstructorPaymentMethods_InstructorPaymentMethodId] FOREIGN KEY ([InstructorPaymentMethodId]) REFERENCES [InstructorPaymentMethods] ([Id]),
    CONSTRAINT [FK_PayoutRequests_Users_InstructorId] FOREIGN KEY ([InstructorId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [Payments] (
    [Id] bigint NOT NULL IDENTITY,
    [OrderId] bigint NOT NULL,
    [Amount] bigint NOT NULL,
    [Provider] nvarchar(50) NOT NULL,
    [TransactionId] nvarchar(255) NOT NULL,
    [Status] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Payments_Orders_OrderId] FOREIGN KEY ([OrderId]) REFERENCES [Orders] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [Assets] (
    [Id] bigint NOT NULL IDENTITY,
    [LectureId] bigint NULL,
    [Class] nvarchar(max) NOT NULL,
    [UserId] bigint NOT NULL,
    [AssetType] int NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Status] int NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [ThumbnailUrl] nvarchar(max) NOT NULL,
    [SourceUrl] nvarchar(1000) NOT NULL,
    [ContentSummary] nvarchar(max) NOT NULL,
    [Key] nvarchar(500) NOT NULL,
    [ProcessingErrors] nvarchar(max) NOT NULL,
    [TimeEstimation] bigint NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Assets] PRIMARY KEY ([Id])
);
GO


CREATE TABLE [Courses] (
    [Id] bigint NOT NULL IDENTITY,
    [InstructorId] bigint NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Subtitle] nvarchar(500) NULL,
    [Slug] nvarchar(255) NOT NULL,
    [Description] nvarchar(max) NULL,
    [ThumbnailKey] nvarchar(500) NULL,
    [CategoryId] int NULL,
    [SubCategoryId] int NULL,
    [Level] int NOT NULL,
    [PriceTierId] int NULL,
    [Language] nvarchar(50) NULL,
    [Requirements] nvarchar(max) NULL,
    [WhatYouWillLearn] nvarchar(max) NULL,
    [WhoIsCourseFor] nvarchar(max) NULL,
    [ReviewFeedback] nvarchar(max) NOT NULL,
    [Rating] float NULL,
    [NumReviews] int NULL,
    [Status] int NULL,
    [IsPaid] bit NULL,
    [VideoLength] bigint NOT NULL,
    [PromoVideoAssetId] bigint NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Courses] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Courses_Assets_PromoVideoAssetId] FOREIGN KEY ([PromoVideoAssetId]) REFERENCES [Assets] ([Id]) ON DELETE SET NULL,
    CONSTRAINT [FK_Courses_Categories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [Categories] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Courses_Categories_SubCategoryId] FOREIGN KEY ([SubCategoryId]) REFERENCES [Categories] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Courses_PriceTiers_PriceTierId] FOREIGN KEY ([PriceTierId]) REFERENCES [PriceTiers] ([Id]) ON DELETE SET NULL,
    CONSTRAINT [FK_Courses_Users_InstructorId] FOREIGN KEY ([InstructorId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [Chapters] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Description] nvarchar(1000) NOT NULL,
    CONSTRAINT [PK_Chapters] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Chapters_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Coupons] (
    [Id] bigint NOT NULL IDENTITY,
    [Code] nvarchar(50) NOT NULL,
    [DiscountValue] decimal(18,2) NOT NULL,
    [Type] int NOT NULL,
    [CourseId] bigint NULL,
    [InstructorId] bigint NULL,
    [UsageLimit] int NOT NULL,
    [UsedCount] int NOT NULL,
    [StartDate] datetime2 NOT NULL,
    [ExpiryDate] datetime2 NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Coupons] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Coupons_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]),
    CONSTRAINT [FK_Coupons_Users_InstructorId] FOREIGN KEY ([InstructorId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [CourseReviews] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [ReviewerId] bigint NULL,
    [RequestMessage] nvarchar(max) NULL,
    [RequestedByReviewerId] bigint NULL,
    [Status] int NOT NULL,
    [RequestedAt] datetime2 NULL,
    [ReviewFeedback] nvarchar(max) NULL,
    [LockedAt] datetime2 NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_CourseReviews] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CourseReviews_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_CourseReviews_Users_ReviewerId] FOREIGN KEY ([ReviewerId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [CourseTopics] (
    [CourseId] bigint NOT NULL,
    [TopicId] bigint NOT NULL,
    [IsPrimary] bit NOT NULL,
    CONSTRAINT [PK_CourseTopics] PRIMARY KEY ([CourseId], [TopicId]),
    CONSTRAINT [FK_CourseTopics_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_CourseTopics_Topics_TopicId] FOREIGN KEY ([TopicId]) REFERENCES [Topics] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [CurriculumIndexes] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [TargetId] bigint NOT NULL,
    [Class] nvarchar(50) NOT NULL,
    [Order] int NOT NULL,
    CONSTRAINT [PK_CurriculumIndexes] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CurriculumIndexes_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Enrollments] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [CourseId] bigint NOT NULL,
    [OrderId] bigint NOT NULL,
    [CompletedAt] datetime2 NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Enrollments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Enrollments_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Enrollments_Orders_OrderId] FOREIGN KEY ([OrderId]) REFERENCES [Orders] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Enrollments_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE NO ACTION
);
GO


CREATE TABLE [Lectures] (
    [Id] bigint NOT NULL IDENTITY,
    [IsPreview] bit NOT NULL,
    [IsDownloadable] bit NOT NULL,
    [Duration] bigint NOT NULL,
    [CourseId] bigint NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Description] nvarchar(2000) NOT NULL,
    CONSTRAINT [PK_Lectures] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Lectures_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [OrderItems] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [BasePrice] decimal(18,2) NOT NULL,
    [FinalPrice] decimal(18,2) NOT NULL,
    [CouponId] bigint NULL,
    [OrderId] bigint NOT NULL,
    CONSTRAINT [PK_OrderItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_OrderItems_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_OrderItems_Orders_OrderId] FOREIGN KEY ([OrderId]) REFERENCES [Orders] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Quizzes] (
    [Id] bigint NOT NULL IDENTITY,
    [IsActive] bit NOT NULL,
    [IsPreview] bit NOT NULL,
    [CourseId] bigint NOT NULL,
    [Title] nvarchar(255) NOT NULL,
    [Description] nvarchar(1000) NOT NULL,
    CONSTRAINT [PK_Quizzes] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Quizzes_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [StudentReviews] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [StudentId] bigint NOT NULL,
    [Rating] int NOT NULL,
    [Comment] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_StudentReviews] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_StudentReviews_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]),
    CONSTRAINT [FK_StudentReviews_Users_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [CartItems] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseId] bigint NOT NULL,
    [CouponId] bigint NULL,
    [IsSelected] bit NOT NULL,
    [CartId] bigint NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_CartItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CartItems_Carts_CartId] FOREIGN KEY ([CartId]) REFERENCES [Carts] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_CartItems_Coupons_CouponId] FOREIGN KEY ([CouponId]) REFERENCES [Coupons] ([Id]),
    CONSTRAINT [FK_CartItems_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [ReviewErrors] (
    [Id] bigint NOT NULL IDENTITY,
    [CourseReviewId] bigint NOT NULL,
    [Field] int NOT NULL,
    [Message] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ReviewErrors] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ReviewErrors_CourseReviews_CourseReviewId] FOREIGN KEY ([CourseReviewId]) REFERENCES [CourseReviews] ([Id]) ON DELETE CASCADE
);
GO


CREATE TABLE [Certificates] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [CourseId] bigint NOT NULL,
    [EnrollmentId] bigint NOT NULL,
    [CertificateNumber] nvarchar(100) NOT NULL,
    [PdfStorageKey] nvarchar(max) NOT NULL,
    [IssuedAt] datetime2 NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Certificates] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Certificates_Courses_CourseId] FOREIGN KEY ([CourseId]) REFERENCES [Courses] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Certificates_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([Id]),
    CONSTRAINT [FK_Certificates_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [LectureComments] (
    [Id] bigint NOT NULL IDENTITY,
    [LectureId] bigint NOT NULL,
    [UserId] bigint NOT NULL,
    [ParentCommentId] bigint NULL,
    [Title] nvarchar(max) NULL,
    [Content] nvarchar(2000) NOT NULL,
    [IsInstructorReply] bit NOT NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_LectureComments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_LectureComments_LectureComments_ParentCommentId] FOREIGN KEY ([ParentCommentId]) REFERENCES [LectureComments] ([Id]),
    CONSTRAINT [FK_LectureComments_Lectures_LectureId] FOREIGN KEY ([LectureId]) REFERENCES [Lectures] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_LectureComments_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [LessonProgresses] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [LectureId] bigint NOT NULL,
    [EnrollmentId] bigint NOT NULL,
    [IsCompleted] bit NOT NULL,
    [WatchedDuration] bigint NOT NULL,
    [LastPosition] bigint NOT NULL,
    [CompletedAt] datetime2 NULL,
    [CreatedAt] datetime2 NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_LessonProgresses] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_LessonProgresses_Enrollments_EnrollmentId] FOREIGN KEY ([EnrollmentId]) REFERENCES [Enrollments] ([Id]),
    CONSTRAINT [FK_LessonProgresses_Lectures_LectureId] FOREIGN KEY ([LectureId]) REFERENCES [Lectures] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_LessonProgresses_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [QuizAttempts] (
    [Id] bigint NOT NULL IDENTITY,
    [UserId] bigint NOT NULL,
    [QuizId] bigint NOT NULL,
    [Score] float NOT NULL,
    [Passed] bit NOT NULL,
    [StartedAt] datetime2 NOT NULL,
    [CompletedAt] datetime2 NULL,
    [AnswersJson] nvarchar(max) NOT NULL,
    [Status] int NOT NULL,
    CONSTRAINT [PK_QuizAttempts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_QuizAttempts_Quizzes_QuizId] FOREIGN KEY ([QuizId]) REFERENCES [Quizzes] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_QuizAttempts_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
);
GO


CREATE TABLE [QuizQuestions] (
    [Id] bigint NOT NULL IDENTITY,
    [QuizId] bigint NOT NULL,
    [Content] nvarchar(max) NOT NULL,
    [Type] int NOT NULL,
    [OptionsJson] nvarchar(max) NOT NULL,
    [CorrectIndicesJson] nvarchar(max) NOT NULL,
    [Explanation] nvarchar(2000) NOT NULL,
    CONSTRAINT [PK_QuizQuestions] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_QuizQuestions_Quizzes_QuizId] FOREIGN KEY ([QuizId]) REFERENCES [Quizzes] ([Id]) ON DELETE CASCADE
);
GO


CREATE INDEX [IX_AspNetRoleClaims_RoleId] ON [AspNetRoleClaims] ([RoleId]);
GO


CREATE UNIQUE INDEX [RoleNameIndex] ON [AspNetRoles] ([NormalizedName]) WHERE [NormalizedName] IS NOT NULL;
GO


CREATE INDEX [IX_AspNetUserClaims_UserId] ON [AspNetUserClaims] ([UserId]);
GO


CREATE INDEX [IX_AspNetUserLogins_UserId] ON [AspNetUserLogins] ([UserId]);
GO


CREATE INDEX [IX_AspNetUserRoles_RoleId] ON [AspNetUserRoles] ([RoleId]);
GO


CREATE INDEX [IX_Assets_LectureId] ON [Assets] ([LectureId]);
GO


CREATE INDEX [IX_AuthTokens_Token] ON [AuthTokens] ([Token]);
GO


CREATE INDEX [IX_AuthTokens_UserId] ON [AuthTokens] ([UserId]);
GO


CREATE INDEX [IX_CartItems_CartId] ON [CartItems] ([CartId]);
GO


CREATE INDEX [IX_CartItems_CouponId] ON [CartItems] ([CouponId]);
GO


CREATE INDEX [IX_CartItems_CourseId] ON [CartItems] ([CourseId]);
GO


CREATE INDEX [IX_Carts_UserId] ON [Carts] ([UserId]);
GO


CREATE INDEX [IX_Categories_ParentCategoryId] ON [Categories] ([ParentCategoryId]);
GO


CREATE UNIQUE INDEX [IX_Categories_Slug] ON [Categories] ([Slug]);
GO


CREATE INDEX [IX_CategoryTopics_TopicId] ON [CategoryTopics] ([TopicId]);
GO


CREATE UNIQUE INDEX [IX_Certificates_CertificateNumber] ON [Certificates] ([CertificateNumber]);
GO


CREATE INDEX [IX_Certificates_CourseId] ON [Certificates] ([CourseId]);
GO


CREATE INDEX [IX_Certificates_EnrollmentId] ON [Certificates] ([EnrollmentId]);
GO


CREATE UNIQUE INDEX [IX_Certificates_UserId_CourseId] ON [Certificates] ([UserId], [CourseId]);
GO


CREATE INDEX [IX_Chapters_CourseId] ON [Chapters] ([CourseId]);
GO


CREATE UNIQUE INDEX [IX_Coupons_Code] ON [Coupons] ([Code]);
GO


CREATE INDEX [IX_Coupons_CourseId] ON [Coupons] ([CourseId]);
GO


CREATE INDEX [IX_Coupons_InstructorId] ON [Coupons] ([InstructorId]);
GO


CREATE INDEX [IX_CourseReviews_CourseId] ON [CourseReviews] ([CourseId]);
GO


CREATE INDEX [IX_CourseReviews_ReviewerId] ON [CourseReviews] ([ReviewerId]);
GO


CREATE INDEX [IX_Courses_CategoryId] ON [Courses] ([CategoryId]);
GO


CREATE INDEX [IX_Courses_InstructorId] ON [Courses] ([InstructorId]);
GO


CREATE INDEX [IX_Courses_PriceTierId] ON [Courses] ([PriceTierId]);
GO


CREATE INDEX [IX_Courses_PromoVideoAssetId] ON [Courses] ([PromoVideoAssetId]);
GO


CREATE UNIQUE INDEX [IX_Courses_Slug] ON [Courses] ([Slug]);
GO


CREATE INDEX [IX_Courses_SubCategoryId] ON [Courses] ([SubCategoryId]);
GO


CREATE INDEX [IX_CourseTopics_TopicId] ON [CourseTopics] ([TopicId]);
GO


CREATE UNIQUE INDEX [IX_Currencies_Code] ON [Currencies] ([Code]);
GO


CREATE INDEX [IX_CurriculumIndexes_CourseId] ON [CurriculumIndexes] ([CourseId]);
GO


CREATE INDEX [IX_Enrollments_CourseId] ON [Enrollments] ([CourseId]);
GO


CREATE INDEX [IX_Enrollments_OrderId] ON [Enrollments] ([OrderId]);
GO


CREATE UNIQUE INDEX [IX_Enrollments_UserId_CourseId] ON [Enrollments] ([UserId], [CourseId]);
GO


CREATE INDEX [IX_InstructorPaymentMethods_InstructorId] ON [InstructorPaymentMethods] ([InstructorId]);
GO


CREATE INDEX [IX_LectureComments_LectureId] ON [LectureComments] ([LectureId]);
GO


CREATE INDEX [IX_LectureComments_ParentCommentId] ON [LectureComments] ([ParentCommentId]);
GO


CREATE INDEX [IX_LectureComments_UserId] ON [LectureComments] ([UserId]);
GO


CREATE INDEX [IX_Lectures_CourseId] ON [Lectures] ([CourseId]);
GO


CREATE INDEX [IX_LessonProgresses_EnrollmentId] ON [LessonProgresses] ([EnrollmentId]);
GO


CREATE INDEX [IX_LessonProgresses_LectureId] ON [LessonProgresses] ([LectureId]);
GO


CREATE UNIQUE INDEX [IX_LessonProgresses_UserId_LectureId] ON [LessonProgresses] ([UserId], [LectureId]);
GO


CREATE INDEX [IX_Medias_OwnerId] ON [Medias] ([OwnerId]);
GO


CREATE INDEX [IX_Medias_PublicId] ON [Medias] ([PublicId]);
GO


CREATE INDEX [IX_Notifications_CreatedAt] ON [Notifications] ([CreatedAt]);
GO


CREATE INDEX [IX_Notifications_UserId] ON [Notifications] ([UserId]);
GO


CREATE INDEX [IX_OrderItems_CourseId] ON [OrderItems] ([CourseId]);
GO


CREATE INDEX [IX_OrderItems_OrderId] ON [OrderItems] ([OrderId]);
GO


CREATE INDEX [IX_Orders_TransactionId] ON [Orders] ([TransactionId]);
GO


CREATE INDEX [IX_Orders_UserId] ON [Orders] ([UserId]);
GO


CREATE INDEX [IX_Payments_OrderId] ON [Payments] ([OrderId]);
GO


CREATE UNIQUE INDEX [IX_Payments_TransactionId] ON [Payments] ([TransactionId]);
GO


CREATE INDEX [IX_PayoutRequests_InstructorId] ON [PayoutRequests] ([InstructorId]);
GO


CREATE INDEX [IX_PayoutRequests_InstructorPaymentMethodId] ON [PayoutRequests] ([InstructorPaymentMethodId]);
GO


CREATE INDEX [IX_QuizAttempts_QuizId] ON [QuizAttempts] ([QuizId]);
GO


CREATE INDEX [IX_QuizAttempts_UserId_QuizId] ON [QuizAttempts] ([UserId], [QuizId]);
GO


CREATE INDEX [IX_QuizQuestions_QuizId] ON [QuizQuestions] ([QuizId]);
GO


CREATE INDEX [IX_Quizzes_CourseId] ON [Quizzes] ([CourseId]);
GO


CREATE INDEX [IX_ReviewErrors_CourseReviewId] ON [ReviewErrors] ([CourseReviewId]);
GO


CREATE INDEX [IX_StudentReviews_CourseId] ON [StudentReviews] ([CourseId]);
GO


CREATE UNIQUE INDEX [IX_StudentReviews_StudentId_CourseId] ON [StudentReviews] ([StudentId], [CourseId]);
GO


CREATE UNIQUE INDEX [IX_Topics_Slug] ON [Topics] ([Slug]);
GO


CREATE INDEX [EmailIndex] ON [Users] ([NormalizedEmail]);
GO


CREATE UNIQUE INDEX [UserNameIndex] ON [Users] ([NormalizedUserName]) WHERE [NormalizedUserName] IS NOT NULL;
GO


ALTER TABLE [Assets] ADD CONSTRAINT [FK_Assets_Lectures_LectureId] FOREIGN KEY ([LectureId]) REFERENCES [Lectures] ([Id]) ON DELETE CASCADE;
GO


