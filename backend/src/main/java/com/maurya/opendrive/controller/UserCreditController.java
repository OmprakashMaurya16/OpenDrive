package com.maurya.opendrive.controller;

import com.maurya.opendrive.dto.UserCreditResponseDto;
import com.maurya.opendrive.mapper.UserCreditMapper;
import com.maurya.opendrive.model.User;
import com.maurya.opendrive.model.UserCredits;
import com.maurya.opendrive.service.UserCreditsService;
import com.maurya.opendrive.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
@CrossOrigin
public class UserCreditController {

    private final UserCreditsService creditsService;
    private final UserService userService;
    private final UserCreditMapper userCreditMapper;

    @GetMapping("/credits")
    public ResponseEntity<UserCreditResponseDto> getUserCredit(){
        String userId = userService.getCurrentUser().getId();
        UserCredits credits = creditsService.getUserCredits(userId);
        return ResponseEntity.status(HttpStatus.OK).body(userCreditMapper.mapToCreditDto(credits));
    }
}
