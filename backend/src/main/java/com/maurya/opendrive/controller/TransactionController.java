package com.maurya.opendrive.controller;

import com.maurya.opendrive.model.PaymentTransaction;
import com.maurya.opendrive.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
@CrossOrigin
public class TransactionController {

    private  final PaymentService paymentService;

    @GetMapping("/transactions")
    public ResponseEntity<?> getUserTransaction(){
        List<PaymentTransaction> transactions = paymentService.getAllTransaction();
        return ResponseEntity.status(HttpStatus.OK).body(transactions);
    }
}
