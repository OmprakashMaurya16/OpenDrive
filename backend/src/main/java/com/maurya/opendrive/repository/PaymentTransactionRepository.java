package com.maurya.opendrive.repository;

import com.maurya.opendrive.model.PaymentTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentTransactionRepository extends MongoRepository<PaymentTransaction, String> {
    List<PaymentTransaction> findByUserId(String userid);
    List<PaymentTransaction> findByUserIdOrderByTransactionDateDesc(String userId);
    List<PaymentTransaction> findByUserIdAndStatusOrderByTransactionDateDesc(String userId, String status);
}
