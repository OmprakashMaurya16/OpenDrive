package com.maurya.opendrive.controller;

import com.maurya.opendrive.dto.PaymentTransactionRequestDto;
import com.maurya.opendrive.dto.PaymentTransactionResponseDto;
import com.maurya.opendrive.dto.PaymentVerificationDto;
import com.maurya.opendrive.service.PaymentService;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.parameters.P;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@CrossOrigin
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<PaymentTransactionResponseDto> createOrder(@RequestBody PaymentTransactionRequestDto paymentRequestDto) throws RazorpayException {
        PaymentTransactionResponseDto responseDto = paymentService.createOrder(paymentRequestDto);

        if(responseDto.getSuccess()){
            return ResponseEntity.status(HttpStatus.OK).body(responseDto);
        }else{
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(responseDto);
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerificationDto request){
        PaymentTransactionResponseDto responseDto = paymentService.verifyPayment(request);
        if(responseDto.getSuccess()){
            return ResponseEntity.status(HttpStatus.OK).body(responseDto);
        }else{
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(responseDto);
        }
    }

}
