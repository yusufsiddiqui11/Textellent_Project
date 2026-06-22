package com.yusuf.validatorproject.webservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.yusuf.validatorproject.webservice.model.TrialSignupRequest;
import com.yusuf.validatorproject.webservice.model.VerificationResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
public class VerificationService {

    @Value("${openai.api.key:#{null}}")
    private String apiKey;

    private final WebClient webClient = WebClient.builder().baseUrl("https://api.openai.com/v1").build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public VerificationResponse verifySignup(TrialSignupRequest request) {
        String company = Optional.ofNullable(request.getCompanyName()).orElse("");
        String email = Optional.ofNullable(request.getEmail()).orElse("");
        log.info("Starting signup verification processing for email: {} and company: {}", email, company);
        VerificationResponse response = new VerificationResponse();

        // Rule: Default bypass for textellent
        if (company.equalsIgnoreCase("textellent") || email.toLowerCase().endsWith("@textellent.com")) {
            log.info("Bypass rule triggered: 'textellent' detected. Skipping external AI verification.");
            response.setSpam("no");
            response.setConfidence("high");
            response.setReason("Internal company default bypass rule applied.");
            response.setResult("passed");
            return response;
        }

        try {
            log.debug("Building OpenAI request payload...");
            Map<String, Object> body = new HashMap<>();
            body.put("model", "gpt-4o");

            Map<String, String> responseFormat = new HashMap<>();
            responseFormat.put("type", "json_object");
            body.put("response_format", responseFormat);

            String systemPrompt = "You are a security AI. Verify if a trial signup is a spammer based on internet knowledge. " +
                    "Analyze: 1) Is the company legitimate? 2) Is the email from the company domain? " +
                    "3) Is the website tied to the company? 4) Do they have a valid social media presence? " +
                    "Respond ONLY with a JSON object containing exactly these fields: " +
                    "\"spam\": \"yes\" or \"no\", \"confidence\": \"high\" or \"medium\" or \"low\", " +
                    "\"reason\": \"string explanation\".";

            String userPrompt = String.format("Verify this user: Company: %s, Website: %s, Email: %s, Name: %s",
                    request.getCompanyName(), request.getWebsite(), request.getEmail(), request.getName());

            body.put("messages", List.of(
                    Map.of("role", "system", "content", systemPrompt),
                    Map.of("role", "user", "content", userPrompt)
            ));

            log.info("Dispatching POST request to OpenAI Chat Completion API...");

            String apiResponse = webClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.debug("Received raw response from OpenAI successfully.");

            // Parse response content
            var jsonNode = objectMapper.readTree(apiResponse);
            String contentString = jsonNode.path("choices").get(0).path("message").path("content").asText();
            log.debug("Extracted message content from OpenAI payload: {}", contentString);

            VerificationResponse aiResult = objectMapper.readValue(contentString, VerificationResponse.class);
            log.info("Successfully parsed OpenAI response into VerificationResponse object.");

            return computeFinalResult(aiResult);

        } catch (WebClientResponseException e) {
            log.error("HTTP Error during OpenAI API communication. Status Code: {}, Response Body: {}",
                    e.getStatusCode(), e.getResponseBodyAsString(), e);

            response.setSpam("no");
            response.setConfidence("low");
            response.setReason("Network error calling AI verification system (" + e.getStatusCode() + "). Handed over to vetting.");
            response.setResult("vetting");
            return response;

        } catch (Exception e) {
            log.error("Unexpected error occurred while verifying signup details", e);

            response.setSpam("no");
            response.setConfidence("low");
            response.setReason("Error calling AI verification system: " + e.getMessage());
            response.setResult("vetting");
            return response;
        }
    }

    private VerificationResponse computeFinalResult(VerificationResponse aiResult) {
        String spam = aiResult.getSpam().toLowerCase();
        String confidence = aiResult.getConfidence().toLowerCase();

        if (spam.equals("no") && confidence.equals("high")) {
            aiResult.setResult("passed");
        } else if (spam.equals("yes") && confidence.equals("high")) {
            aiResult.setResult("failed");
        } else {
            aiResult.setResult("vetting");
        }

        log.info("Final verification state computed: [Result: {}, Spam: {}, Confidence: {}]",
                aiResult.getResult(), aiResult.getSpam(), aiResult.getConfidence());
        return aiResult;
    }
}