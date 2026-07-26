package com.maurya.opendrive.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PaymentTransactionResponseDto {
    private String orderId;
    private Boolean success;
    private String message;
}
