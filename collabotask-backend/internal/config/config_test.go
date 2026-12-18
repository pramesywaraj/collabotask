package config

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// setRequiredEnvVars sets the minimum env vars needed to pass Validate().
func setRequiredEnvVars(t *testing.T) {
	t.Helper()
	t.Setenv("DB_NAME", "testdb")
	t.Setenv("DB_USER", "testuser")
	t.Setenv("AUTH_JWT_SECRET", "test-secret")
}

func TestConfigLoad(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("SERVER_PORT", "3000")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if config.Server.Port != "3000" {
		t.Errorf("Expected port 3000, got %s", config.Server.Port)
	}
	if config.Database.Name != "testdb" {
		t.Errorf("Expected db name testdb, got %s", config.Database.Name)
	}
	if config.Database.User != "testuser" {
		t.Errorf("Expected db user testuser, got %s", config.Database.User)
	}
}

func TestConfigDefaults(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("SERVER_PORT", "")
	t.Setenv("SERVER_HOST", "")
	t.Setenv("APP_ENV", "")
	t.Setenv("APP_NAME", "")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if config.Server.Port != "8080" {
		t.Errorf("Expected default port 8080, got %s", config.Server.Port)
	}
	if config.Server.Host != "localhost" {
		t.Errorf("Expected default host localhost, got %s", config.Server.Host)
	}
	if config.App.Environment != "development" {
		t.Errorf("Expected default environment development, got %s", config.App.Environment)
	}
	if config.App.AppName != "collabotask" {
		t.Errorf("Expected default app name collabotask, got %s", config.App.AppName)
	}
}

func TestConfigValidation(t *testing.T) {
	t.Setenv("AUTH_JWT_SECRET", "test-secret")

	// Missing DB_NAME
	t.Setenv("DB_NAME", "")
	t.Setenv("DB_USER", "testuser")
	_, err := Load()
	if err == nil {
		t.Error("Expected error when DB_NAME is missing, got nil")
	}
	if err != nil && err.Error() != "config validation failed: DB_NAME is required" {
		t.Errorf("Expected 'DB_NAME is required' error, got: %v", err)
	}

	// Missing DB_USER
	t.Setenv("DB_NAME", "testdb")
	t.Setenv("DB_USER", "")
	_, err = Load()
	if err == nil {
		t.Error("Expected error when DB_USER is missing, got nil")
	}
	if err != nil && err.Error() != "config validation failed: DB_USER is required" {
		t.Errorf("Expected 'DB_USER is required' error, got: %v", err)
	}

	// Invalid APP_ENV
	t.Setenv("DB_NAME", "testdb")
	t.Setenv("DB_USER", "testuser")
	t.Setenv("APP_ENV", "invalid")
	_, err = Load()
	if err == nil {
		t.Error("Expected error when APP_ENV is invalid, got nil")
	}
	if err != nil && err.Error() != "config validation failed: APP_ENV must be one of: development, staging, production" {
		t.Errorf("Expected 'APP_ENV must be one of...' error, got: %v", err)
	}
}

func TestValidate_WildcardWithCredentials(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("CORS_ALLOWED_ORIGINS", "*")
	t.Setenv("CORS_ALLOW_CREDENTIALS", "true")

	_, err := Load()
	if err == nil {
		t.Fatal("Expected error when CORS uses * with AllowCredentials=true, got nil")
	}
}

func TestAuthCookieConfig(t *testing.T) {
	setRequiredEnvVars(t)

	// Defaults
	t.Setenv("COOKIE_SECURE", "")
	t.Setenv("COOKIE_NAME", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if !cfg.Auth.CookieSecure {
		t.Error("Expected CookieSecure default true")
	}
	if cfg.Auth.CookieName != "__Host-token" {
		t.Errorf("Expected CookieName default __Host-token, got %s", cfg.Auth.CookieName)
	}

	// Custom values
	t.Setenv("COOKIE_SECURE", "false")
	t.Setenv("COOKIE_NAME", "token")

	cfg, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if cfg.Auth.CookieSecure {
		t.Error("Expected CookieSecure false")
	}
	if cfg.Auth.CookieName != "token" {
		t.Errorf("Expected CookieName token, got %s", cfg.Auth.CookieName)
	}
}

func TestConfigDurationParsing(t *testing.T) {
	setRequiredEnvVars(t)

	t.Setenv("SERVER_TIMEOUT", "60s")
	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if config.Server.Timeout != 60*time.Second {
		t.Errorf("Expected timeout 60s, got %v", config.Server.Timeout)
	}

	t.Setenv("SERVER_TIMEOUT", "")
	config, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if config.Server.Timeout != 30*time.Second {
		t.Errorf("Expected default timeout 30s, got %v", config.Server.Timeout)
	}

	t.Setenv("DB_MAX_CONN_LIFETIME", "1h")
	config, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if config.Database.MaxConnLifetime != time.Hour {
		t.Errorf("Expected max conn lifetime 1h, got %v", config.Database.MaxConnLifetime)
	}
}

func TestAppConfig(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("APP_ENV", "staging")
	t.Setenv("APP_NAME", "testapp")
	t.Setenv("APP_VERSION", "2.0.0")
	t.Setenv("APP_DEBUG", "true")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if config.App.Environment != "staging" {
		t.Errorf("Expected environment staging, got %s", config.App.Environment)
	}
	if config.App.AppName != "testapp" {
		t.Errorf("Expected app name testapp, got %s", config.App.AppName)
	}
	if config.App.Version != "2.0.0" {
		t.Errorf("Expected version 2.0.0, got %s", config.App.Version)
	}
	if !config.App.Debug {
		t.Errorf("Expected debug true, got %v", config.App.Debug)
	}
}

func TestDatabaseConfig(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("DB_HOST", "db.example.com")
	t.Setenv("DB_PORT", "5433")
	t.Setenv("DB_PASSWORD", "secret123")
	t.Setenv("DB_SSLMODE", "require")
	t.Setenv("DB_MAX_CONNS", "50")
	t.Setenv("DB_MIN_CONNS", "10")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if config.Database.Host != "db.example.com" {
		t.Errorf("Expected host db.example.com, got %s", config.Database.Host)
	}
	if config.Database.Port != "5433" {
		t.Errorf("Expected port 5433, got %s", config.Database.Port)
	}
	if config.Database.Password != "secret123" {
		t.Errorf("Expected password secret123, got %s", config.Database.Password)
	}
	if config.Database.SSLMode != "require" {
		t.Errorf("Expected SSL mode require, got %s", config.Database.SSLMode)
	}
	if config.Database.MaxConns != 50 {
		t.Errorf("Expected max conns 50, got %d", config.Database.MaxConns)
	}
	if config.Database.MinConns != 10 {
		t.Errorf("Expected min conns 10, got %d", config.Database.MinConns)
	}

	// Defaults
	t.Setenv("DB_HOST", "")
	t.Setenv("DB_PORT", "")
	t.Setenv("DB_SSLMODE", "")
	t.Setenv("DB_MAX_CONNS", "")
	t.Setenv("DB_MIN_CONNS", "")

	config, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if config.Database.Host != "localhost" {
		t.Errorf("Expected default host localhost, got %s", config.Database.Host)
	}
	if config.Database.Port != "5432" {
		t.Errorf("Expected default port 5432, got %s", config.Database.Port)
	}
	if config.Database.SSLMode != "disable" {
		t.Errorf("Expected default SSL mode disable, got %s", config.Database.SSLMode)
	}
	if config.Database.MaxConns != 25 {
		t.Errorf("Expected default max conns 25, got %d", config.Database.MaxConns)
	}
	if config.Database.MinConns != 5 {
		t.Errorf("Expected default min conns 5, got %d", config.Database.MinConns)
	}
}

func TestLogConfig(t *testing.T) {
	setRequiredEnvVars(t)
	t.Setenv("LOG_LEVEL", "debug")
	t.Setenv("LOG_FORMAT", "json")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if config.Log.Level != "debug" {
		t.Errorf("Expected log level debug, got %s", config.Log.Level)
	}
	if config.Log.Format != "json" {
		t.Errorf("Expected log format json, got %s", config.Log.Format)
	}

	t.Setenv("LOG_LEVEL", "")
	t.Setenv("LOG_FORMAT", "")

	config, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}
	if config.Log.Level != "info" {
		t.Errorf("Expected default log level info, got %s", config.Log.Level)
	}
	if config.Log.Format != "console" {
		t.Errorf("Expected default log format console, got %s", config.Log.Format)
	}
}

func TestCORSConfig(t *testing.T) {
	setRequiredEnvVars(t)

	// Custom values
	t.Setenv("CORS_ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173")
	t.Setenv("CORS_ALLOWED_METHODS", "GET,POST")
	t.Setenv("CORS_ALLOWED_HEADERS", "Content-Type,Authorization")
	t.Setenv("CORS_ALLOW_CREDENTIALS", "false")
	t.Setenv("CORS_MAX_AGE", "7200")

	config, err := Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	expectedOrigins := []string{"http://localhost:3000", "http://localhost:5173"}
	if len(config.CORS.AllowedOrigins) != len(expectedOrigins) {
		t.Errorf("Expected %d origins, got %d", len(expectedOrigins), len(config.CORS.AllowedOrigins))
	}
	for i, origin := range expectedOrigins {
		if config.CORS.AllowedOrigins[i] != origin {
			t.Errorf("Expected origin %s, got %s", origin, config.CORS.AllowedOrigins[i])
		}
	}
	if len(config.CORS.AllowedMethods) != 2 {
		t.Errorf("Expected 2 methods, got %d", len(config.CORS.AllowedMethods))
	}
	if config.CORS.AllowCredentials != false {
		t.Errorf("Expected allow credentials false, got %v", config.CORS.AllowCredentials)
	}
	if config.CORS.MaxAge != 7200 {
		t.Errorf("Expected max age 7200, got %d", config.CORS.MaxAge)
	}

	// Defaults (no * → safe with credentials)
	t.Setenv("CORS_ALLOWED_ORIGINS", "")
	t.Setenv("CORS_ALLOWED_METHODS", "")
	t.Setenv("CORS_ALLOWED_HEADERS", "")
	t.Setenv("CORS_ALLOW_CREDENTIALS", "")
	t.Setenv("CORS_MAX_AGE", "")

	config, err = Load()
	if err != nil {
		t.Fatalf("Failed to load config: %v", err)
	}

	if len(config.CORS.AllowedOrigins) == 0 {
		t.Error("Expected at least one default CORS origin")
	}
	for _, o := range config.CORS.AllowedOrigins {
		if o == "*" {
			t.Error("Default CORS origins must not contain * (invalid with AllowCredentials=true)")
		}
	}
	if config.CORS.AllowCredentials != true {
		t.Errorf("Expected default allow credentials true, got %v", config.CORS.AllowCredentials)
	}
	if config.CORS.MaxAge != 3600 {
		t.Errorf("Expected default max age 3600, got %d", config.CORS.MaxAge)
	}
}

// ---------------------------------------------------------------------------
// WSOriginPatterns
// ---------------------------------------------------------------------------

func TestWSOriginPatterns_ExtractsHosts(t *testing.T) {
	cfg := &Config{
		CORS: CORSConfig{
			AllowedOrigins: []string{
				"https://app.example.com",
				"https://app.example.com:3000",
				"http://localhost:5173",
			},
		},
	}
	got := cfg.WSOriginPatterns()
	assert.Equal(t, []string{"app.example.com", "app.example.com:3000", "localhost:5173"}, got)
}

func TestWSOriginPatterns_SkipsWildcard(t *testing.T) {
	cfg := &Config{
		CORS: CORSConfig{
			AllowedOrigins:   []string{"*", "https://app.example.com"},
			AllowCredentials: false,
		},
	}
	got := cfg.WSOriginPatterns()
	assert.Equal(t, []string{"app.example.com"}, got)
}

func TestWSOriginPatterns_EmptyOrigins(t *testing.T) {
	cfg := &Config{CORS: CORSConfig{AllowedOrigins: nil}}
	assert.Empty(t, cfg.WSOriginPatterns())
}

// ---------------------------------------------------------------------------
// Validate — CORS origin URL checks
// ---------------------------------------------------------------------------

func TestValidate_InvalidOrigin_Fails(t *testing.T) {
	tests := []struct {
		name   string
		origin string // the single CORS origin that must be rejected (and echoed in the error)
	}{
		{"missing scheme", "notaurl"}, // no scheme → host is empty
		{"scheme only", "https://"},   // scheme without host
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			setRequiredEnvVars(t)
			t.Setenv("CORS_ALLOW_CREDENTIALS", "false")
			t.Setenv("CORS_ALLOWED_ORIGINS", tt.origin)

			_, err := Load()
			require.Error(t, err)
			assert.Contains(t, err.Error(), tt.origin)
		})
	}
}
