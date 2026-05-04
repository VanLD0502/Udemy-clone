---
name: database-migration
description: >
  Creates or modifies EF Core 8 database migrations for the LearnSphere
  PostgreSQL database. Covers migration commands, naming conventions,
  Fluent API configuration, seed data, rollback safety, and schema
  review process. Use when adding entities, modifying schema, or
  managing database changes.
---

# Database Migration Skill

## When to Use
- Adding new domain entities or properties
- Modifying database schema
- Creating or updating seed data
- Running or rolling back migrations
- Configuring entity relationships

## Migration Commands
```powershell
# Add migration (run from solution root: ELearningLevelMax/)
dotnet ef migrations add <MigrationName> -p ELearning.Infrastructure -s ELearning.Api

# Apply migration
dotnet ef database update -p ELearning.Infrastructure -s ELearning.Api

# Rollback to previous
dotnet ef database update <PreviousMigrationName> -p ELearning.Infrastructure -s ELearning.Api

# Remove last migration (if not applied)
dotnet ef migrations remove -p ELearning.Infrastructure -s ELearning.Api
```

## Naming Convention
- Format: `DescriptiveAction` (EF auto-adds timestamp)
- Examples: `AddWishlistTable`, `AddDiscussionVotingColumn`, `RemoveObsoleteField`

## Entity Configuration
- Use **Fluent API** in `Infrastructure/Persistence/Configurations/`, NOT data annotations
- Example: `CourseConfiguration : IEntityTypeConfiguration<Course>`

## Rules
- **NEVER** modify existing migrations that have been pushed to Git
- Always test rollback before pushing
- Seed data goes in `Infrastructure/Persistence/Configurations/` or dedicated seeders
- Domain entities live in `ELearning.Domain/Entities/`
- Use `clean-all.ps1` if encountering cache-related build errors after migration changes

## Reference
- Seeder example: `ELearning.Infrastructure/SeedData/UdemySeeder.cs`
- Entity example: `ELearning.Domain/Entities/Course/`
