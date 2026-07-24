package com.maurya.opendrive.repository;

import com.maurya.opendrive.model.UserCredits;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserCreditsRepository extends MongoRepository<UserCredits, String> {

    Optional<UserCredits> findByUserId(String userId);
}
