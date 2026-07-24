package com.maurya.opendrive.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ValidationExceptionResponseDto {
    private Instant timestamp;
    private int status;
    private String error;
    private  String message;
    private String path;
    private Map<String, String> fieldError;
}
