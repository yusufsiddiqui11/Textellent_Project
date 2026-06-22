# Textellent_Project

This repository contains a simple trial signup verification demo built with:

- Backend: Spring Boot (Java / Maven) located in `Yusuf Project/validatorproject`
- Frontend: React + Vite located in `Yusuf Project/webapplication`

This README documents how the system works, how to run it locally, the API contract (input/output JSON), expected decision rules, common scenarios, security recommendations, and suggested code fixes.

**Overview**

The project verifies trial signup submissions to detect spammers using an AI verification step (OpenAI). The verification checks:

1. Whether the company is legitimate
2. Whether the email uses the company domain
3. Whether the website belongs to the company and contains the email
4. Presence of valid social media accounts for the company or user

If the company is `textellent` (or email domain is `@textellent.com`) the signup is auto-bypassed per product rule.

Architecture
- Frontend posts JSON to backend endpoint: `POST /api/v1/signup/verify`.
- Backend `VerificationService` calls OpenAI to assess the input and returns a structured JSON response.

Environment & Secrets
- Do NOT commit API keys to the repository. The repository currently contains an exposed OpenAI key — rotate it immediately.
- Recommended environment variable: `OPENAI_API_KEY`
- In Spring Boot, prefer loading via environment variables or a secrets manager. Example: export OPENAI_API_KEY="sk-..."

How to run (local)

1) Backend (Spring Boot / Maven)

Install Java 17+ and Maven.

From `Yusuf Project/validatorproject`:

```bash
# set your key in the shell (example)
export OPENAI_API_KEY="sk-REPLACE_ME"

# run
./mvnw clean package
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Dopenai.api.key=$OPENAI_API_KEY"
```

By default the backend listens on port `8080`.

2) Frontend (React + Vite)

From `Yusuf Project/webapplication`:

```bash
npm install
npm run dev
```

The frontend (Vite) runs on port 5173 by default and posts to `http://localhost:8080/api/v1/signup/verify`.

API Contract

Endpoint: `POST /api/v1/signup/verify`

Request JSON (exact fields from the trial form):

```json
{
	"name": "Full Name",
	"email": "user@company.com",
	"companyName": "Company Name",
	"website": "https://company.com"
}
```

Response JSON (service MUST return exact fields):

```json
{
	"spam": "yes|no",
	"confidence": "high|medium|low",
	"reason": "string explanation",
	"result": "passed|failed|vetting"
}
```

Decision mapping (service logic)
- If `spam` == `no` and `confidence` == `high` → `result` = `passed`
- If `spam` == `yes` and `confidence` == `high` → `result` = `failed`
- Otherwise → `result` = `vetting`

Important implementation notes & recommended code fixes

- Fix invalid import in `Yusuf Project/validatorproject/src/main/java/com/yusuf/validatorproject/webservice/service/VerificationService.java`:
	- Replace `tools.jackson.databind.ObjectMapper` with `com.fasterxml.jackson.databind.ObjectMapper`.
- Remove the hard-coded OpenAI key from `Yusuf Project/validatorproject/src/main/resources/application.properties`. Use environment variables instead.
- Make the `textellent` bypass null-safe and case-insensitive. Example defensive check:

```java
String company = Optional.ofNullable(request.getCompanyName()).orElse("");
String email = Optional.ofNullable(request.getEmail()).orElse("");
if (company.equalsIgnoreCase("textellent") || email.toLowerCase().endsWith("@textellent.com")) {
		// bypass
}
```

- Standardize response casing to lowercase for `spam`, `confidence`, and `result` (use `passed`/`failed`/`vetting`).
- Harden OpenAI parsing: check for null/missing `choices`, and prefer OpenAI function-calling or model responses constrained to strict JSON to avoid parsing errors.

Sample curl requests (test scenarios)

1) Good company, high confidence → Passed

```bash
curl -s -X POST http://localhost:8080/api/v1/signup/verify \
	-H 'Content-Type: application/json' \
	-d '{"name":"Alice","email":"alice@textellent.com","companyName":"Textellent","website":"https://textellent.com"}'
```

Expected JSON:

```json
{
	"spam": "no",
	"confidence": "high",
	"reason": "Internal bypass for textellent",
	"result": "passed"
}
```

2) Likely spammer, high confidence → Failed

Provide an example request with mismatched details and expect `spam: yes`, `confidence: high`, `result: failed`.

3) Uncertain / network error → Vetting

If AI call fails or confidence is not high, the service should return `confidence: low` and `result: vetting`.

UI behavior

- The frontend at `Yusuf Project/webapplication/src/App.jsx` already posts form data JSON and renders a modal. Ensure it:
	- Handles non-200 responses (show an error message).
	- Maps `result` values to user-friendly labels (`Passed`, `Failed`, `Under review`).

Security & operational checklist

- Rotate the exposed OpenAI key immediately.
- Add `src/main/resources/application.properties` to `.gitignore` and keep an example file like `application.properties.example` with no secrets.
- Limit request rates and implement retries/backoff when contacting OpenAI.
- Log minimal user PII and avoid storing sensitive fields in logs.

Testing & validation

- Add unit tests for `VerificationService.computeFinalResult(...)` to cover all combinations of `spam` and `confidence`.
- Add integration tests that mock the OpenAI response to test parsing and fallbacks.

Next steps I can take for you

- Apply the imports and null-safety fixes to `VerificationService.java` (I can patch that file now).
- Remove the committed API key and update configuration to use `OPENAI_API_KEY` from the environment.
- Add example `.env` instructions and a sample `application.properties.example`.

If you want me to apply these code changes now, tell me which fixes to prioritize (import fix, secret removal, response-casing normalization), and I'll implement them and run quick checks.
