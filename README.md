# Zenviora

Zenviora Solutions is a .NET 10 ASP.NET Core Razor Pages portfolio and inquiry site. The solution is `ZenvioraSolutions.sln`, and the web project is `Agency/Agency.csproj`.

## Run locally

Install the .NET 10 SDK, then run:

```sh
dotnet restore ZenvioraSolutions.sln
dotnet run --project Agency/Agency.csproj
```

## Publish

```sh
dotnet publish Agency/Agency.csproj -c Release -p:UseAppHost=false -o ./publish
```

The publish output contains the framework-dependent application and IIS `web.config`. The existing host must provide the ASP.NET Core .NET 10 hosting runtime. Preserve its private SQLite data and production settings when updating the site. See [READ-ME-FIRST.txt](READ-ME-FIRST.txt) for local and production configuration.
