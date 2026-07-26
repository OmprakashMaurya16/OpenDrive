package com.maurya.opendrive.mapper;

import com.maurya.opendrive.dto.PaymentTransactionRequestDto;
import com.maurya.opendrive.dto.PaymentTransactionResponseDto;
import com.maurya.opendrive.model.PaymentTransaction;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class PaymentMapper {

    public PaymentTransaction mapToEntity(String userId, String orderId, PaymentTransactionRequestDto paymentTransactionRequestDto) {
        return PaymentTransaction.builder()
                .userId(userId)
                .orderId(orderId)
                .planId(paymentTransactionRequestDto.getPlanId())
                .amount(paymentTransactionRequestDto.getAmount())
                .currency(paymentTransactionRequestDto.getCurrency())
                .status("PENDING")
                .transactionDate(LocalDateTime.now())
                .build();
    }

    public PaymentTransactionResponseDto mapToDto(String orderId, boolean success, String message) {
        return PaymentTransactionResponseDto.builder()
                .orderId(orderId)
                .success(success)
                .message(message)
                .build();
    }
}
