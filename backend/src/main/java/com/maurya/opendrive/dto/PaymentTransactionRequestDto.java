package com.maurya.opendrive.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PaymentTransactionRequestDto {
    private String planId;
    private Integer amount;
    private String currency;
}
