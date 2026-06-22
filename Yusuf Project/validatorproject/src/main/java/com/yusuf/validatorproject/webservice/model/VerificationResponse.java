package com.yusuf.validatorproject.webservice.model;

import lombok.Data;

@Data
public class VerificationResponse {
    private String spam;       // "yes" or "no"
    private String confidence; // "high", "medium", "low"
    private String reason;
    private String result;     // "passed", "failed", "vetting"
}
