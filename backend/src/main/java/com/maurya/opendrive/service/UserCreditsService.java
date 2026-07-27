package com.maurya.opendrive.service;

import com.maurya.opendrive.model.User;
import com.maurya.opendrive.model.UserCredits;
import com.maurya.opendrive.repository.UserCreditsRepository;
import com.maurya.opendrive.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserCreditsService {

    public static final int DEFAULT_CREDITS = 10;

    private final UserCreditsRepository userCreditsRepository;
    private final UserRepository user;

    public UserCredits createDefaultCredits(String userId) {
        UserCredits userCredits = UserCredits.builder()
                .userId(userId)
                .credits(DEFAULT_CREDITS)
                .plan("BASIC")
                .build();
        return userCreditsRepository.save(userCredits);
    }

    public UserCredits getUserCredits(String userId) {
        return userCreditsRepository.findByUserId(userId)
                .orElseGet(() -> createDefaultCredits(userId));
    }

    public boolean hasEnoughCredit(String userId, int reqCredits) {
        UserCredits credits = getUserCredits(userId);
        return credits.getCredits() >= reqCredits;
    }

    public int consumeCredits(String userId, int amount) {
        UserCredits credits = getUserCredits(userId);
        credits.setCredits(credits.getCredits() - amount);
        userCreditsRepository.save(credits);
        return credits.getCredits();
    }

    public UserCredits addCredits(String userId, Integer creditsToAdd,String plan ){
        UserCredits userCredits = userCreditsRepository.findByUserId(userId).orElseGet(() -> createDefaultCredits(userId));
        userCredits.setCredits(userCredits.getCredits() + creditsToAdd);
        userCredits.setPlan(plan);
        User currUser = user.findById(userId).orElseThrow(() -> new UsernameNotFoundException("User not found: " + userId));
        currUser.setCredits(userCredits.getCredits());
        user.save(currUser);

        return userCreditsRepository.save(userCredits);
    }
}
