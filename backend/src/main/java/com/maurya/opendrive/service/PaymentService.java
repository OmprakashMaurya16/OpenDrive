package com.maurya.opendrive.service;

import com.maurya.opendrive.dto.PaymentTransactionRequestDto;
import com.maurya.opendrive.dto.PaymentTransactionResponseDto;
import com.maurya.opendrive.dto.PaymentVerificationDto;
import com.maurya.opendrive.mapper.PaymentMapper;
import com.maurya.opendrive.model.PaymentTransaction;
import com.maurya.opendrive.model.User;
import com.maurya.opendrive.repository.PaymentTransactionRepository;
import com.maurya.opendrive.util.SignatureUtil;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    @Value("${razorpay-key-id}")
    private String razorpayKeyId;
    @Value("${razorpay-key-secret}")
    private String razorpayKeySecret;

    private final UserService userService;
    private final UserCreditsService userCreditsService;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentMapper paymentMapper;
    private final SignatureUtil signatureUtil;

    public PaymentTransactionResponseDto createOrder(PaymentTransactionRequestDto paymentTransactionRequestDto) throws RazorpayException {
        User user = userService.getCurrentUser();
        String userId = user.getId();
        RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", paymentTransactionRequestDto.getAmount());
        orderRequest.put("currency",paymentTransactionRequestDto.getCurrency());
        orderRequest.put("receipt", "ORDER_"+ UUID.randomUUID().toString().substring(0,8).toUpperCase());

        Order order = razorpayClient.orders.create(orderRequest);
        String orderId = order.get("id");

        PaymentTransaction paymentTransaction = paymentMapper.mapToEntity(userId, orderId, paymentTransactionRequestDto);
        paymentTransactionRepository.save(paymentTransaction);
        return paymentMapper.mapToDto(orderId, true, "Order created successfully");

    }

    public PaymentTransactionResponseDto verifyPayment(PaymentVerificationDto request) {

        User user = userService.getCurrentUser();
        String userId = user.getId();

        String data = request.getRazorpay_order_id() + "|" + request.getRazorpay_payment_id();

        String generatedSignature = signatureUtil.generateHmacSha256Signature(data, razorpayKeySecret);

        if (!generatedSignature.equals(request.getRazorpay_signature())) {
            updateTransactionStatus(
                    request.getRazorpay_order_id(),
                    "FAILED",
                    request.getRazorpay_payment_id(),
                    null
            );

            return paymentMapper.mapToDto(
                    request.getRazorpay_order_id(),
                    false,
                    "Payment signature verification failed"
            );
        }

        int creditsToAdd = 0;
        String plan = "BASIC";

        switch (request.getPlanId()) {
            case "premium":
                creditsToAdd = 500;
                plan = "PREMIUM";
                break;

            case "ultimate":
                creditsToAdd = 1500;
                plan = "ULTIMATE";
                break;

            default:
                updateTransactionStatus(
                        request.getRazorpay_order_id(),
                        "FAILED",
                        request.getRazorpay_payment_id(),
                        null
                );

                return paymentMapper.mapToDto(
                        request.getRazorpay_order_id(),
                        false,
                        "Invalid plan selected"
                );
        }

        userCreditsService.addCredits(userId, creditsToAdd, plan);

        updateTransactionStatus(
                request.getRazorpay_order_id(),
                "SUCCESS",
                request.getRazorpay_payment_id(),
                creditsToAdd
        );

        return paymentMapper.mapToDto(
                request.getRazorpay_order_id(),
                true,
                "Payment verified and credits added successfully"
        );
    }

    private void updateTransactionStatus(String razorpayOrderId, String status, String razorpayPaymentId, Integer creditsToAdd) {
        paymentTransactionRepository.findAll().stream()
                .filter(t -> t.getOrderId() != null && t.getOrderId().equals(razorpayOrderId))
                .findFirst()
                .map(transaction -> {
                    transaction.setStatus(status);
                    transaction.setPaymentId(razorpayPaymentId);
                    if(creditsToAdd != null){
                        transaction.setCreditsAdded(creditsToAdd);
                    }
                    return paymentTransactionRepository.save(transaction);
                })
                .orElse(null);
    }

    public List<PaymentTransaction> getAllTransaction() {
        User currUser = userService.getCurrentUser();
        String userId = currUser.getId();
        return paymentTransactionRepository.findByUserIdAndStatusOrderByTransactionDateDesc(userId, "SUCCESS");
    }
}
