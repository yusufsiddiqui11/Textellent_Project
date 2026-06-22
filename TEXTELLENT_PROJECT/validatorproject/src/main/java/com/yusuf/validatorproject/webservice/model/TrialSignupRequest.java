package com.yusuf.validatorproject.webservice.model;

import lombok.Data;

@Data
public class TrialSignupRequest {
    private String name;
    private String email;
    private String companyName;
    private String website;
}
