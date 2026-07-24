package com.maurya.opendrive.controller;

import com.maurya.opendrive.dto.AuthResponseDto;
import com.maurya.opendrive.dto.LoginRequestDto;
import com.maurya.opendrive.dto.RegisterRequestDto;
import com.maurya.opendrive.dto.UpdateUserRequestDto;
import com.maurya.opendrive.model.UserPrincipal;
import com.maurya.opendrive.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
@CrossOrigin
public class UserController {

    private final UserService userService;

    @PostMapping("/auth/register")
    public ResponseEntity<AuthResponseDto> registerUser(@Valid @RequestBody RegisterRequestDto registerRequestDto) {
        AuthResponseDto responseDto = userService.createUser(registerRequestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(responseDto);
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponseDto> loginUser(@Valid @RequestBody LoginRequestDto loginRequestDto) {
        AuthResponseDto responseDto = userService.loginUser(loginRequestDto);
        return ResponseEntity.ok(responseDto);
    }

    @PutMapping("/users/me")
    public ResponseEntity<AuthResponseDto> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateUserRequestDto updateUserRequestDto) {
        AuthResponseDto responseDto = userService.updateUser(principal.getId(), updateUserRequestDto);
        return ResponseEntity.ok(responseDto);
    }
}
