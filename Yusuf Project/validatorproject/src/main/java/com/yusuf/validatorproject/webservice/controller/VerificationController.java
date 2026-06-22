package com.yusuf.validatorproject.webservice.controller;


import com.yusuf.validatorproject.webservice.model.TrialSignupRequest;
import com.yusuf.validatorproject.webservice.model.VerificationResponse;
import com.yusuf.validatorproject.webservice.service.VerificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/signup")
@CrossOrigin(origins = "*") // Allows React frontend to connect easily during local dev
@Slf4j
public class VerificationController {

    private final VerificationService verificationService;

    public VerificationController(VerificationService verificationService) {
        this.verificationService = verificationService;
    }

    @PostMapping("/verify")
    public ResponseEntity<VerificationResponse> verify(@RequestBody TrialSignupRequest request) {
        log.info("Receive request to validate : {}", request);
        return ResponseEntity.ok(verificationService.verifySignup(request));
    }
}