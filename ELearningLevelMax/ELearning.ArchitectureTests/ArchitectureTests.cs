using ELearning.Domain.Common;
using ELearning.Application.IRepositories;
using ELearning.Infrastructure.Repositories;
using ELearning.Controllers;
using FluentAssertions;
using NetArchTest.Rules;
using Xunit;

namespace ELearning.ArchitectureTests
{
    public class ArchitectureTests
    {
        private const string DomainNamespace = "ELearning.Domain";
        private const string ApplicationNamespace = "ELearning.Application";
        private const string InfrastructureNamespace = "ELearning.Infrastructure";
        private const string ApiNamespace = "ELearning.Api";

        [Fact]
        public void Domain_Should_Not_HaveDependencyOnOtherProjects()
        {
            // Arrange
            var assembly = typeof(BaseEntity).Assembly;

            var otherProjects = new[]
            {
                ApplicationNamespace,
                InfrastructureNamespace,
                ApiNamespace
            };

            // Act
            var result = Types.InAssembly(assembly)
                .ShouldNot()
                .HaveDependencyOnAny(otherProjects)
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }

        [Fact]
        public void Application_Should_Not_HaveDependencyOnOtherProjects()
        {
            // Arrange
            var assembly = typeof(IUnitOfWork).Assembly;

            var otherProjects = new[]
            {
                InfrastructureNamespace,
                ApiNamespace
            };

            // Act
            var result = Types.InAssembly(assembly)
                .ShouldNot()
                .HaveDependencyOnAny(otherProjects)
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }

        [Fact]
        public void Application_Should_Not_HaveDependencyOnEntityFrameworkCore()
        {
            // Arrange
            var assembly = typeof(IUnitOfWork).Assembly;

            // Act
            var result = Types.InAssembly(assembly)
                .ShouldNot()
                .HaveDependencyOn("Microsoft.EntityFrameworkCore")
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }

        [Fact]
        public void Infrastructure_Should_HaveDependencyOnApplicationAndDomain()
        {
            // Arrange
            var assembly = typeof(UnitOfWork).Assembly;

            // Act
            var result = Types.InAssembly(assembly)
                .Should()
                .HaveDependencyOnAll(DomainNamespace, ApplicationNamespace)
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }

        [Fact]
        public void Api_Should_HaveDependencyOnApplication()
        {
            // Arrange
            var assembly = typeof(CourseController).Assembly;

            // Act
            var result = Types.InAssembly(assembly)
                .Should()
                .HaveDependencyOn(ApplicationNamespace)
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }

        [Fact]
        public void Handlers_Should_Have_HandlerSuffix()
        {
            // Arrange
            var assembly = typeof(IUnitOfWork).Assembly;

            // Act
            var result = Types.InAssembly(assembly)
                .That()
                .HaveNameEndingWith("Handler")
                .Should()
                .BePublic()
                .GetResult();

            // Assert
            result.IsSuccessful.Should().BeTrue();
        }
    }
}
