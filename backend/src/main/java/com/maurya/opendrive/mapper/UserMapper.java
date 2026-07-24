package com.maurya.opendrive.mapper;

import com.maurya.opendrive.dto.AuthResponseDto;
import com.maurya.opendrive.dto.RegisterRequestDto;
import com.maurya.opendrive.dto.UserDto;
import com.maurya.opendrive.model.User;
import com.maurya.opendrive.util.EmailNormalizer;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    private static final String REGISTER_SUCCESS_MESSAGE = "User registered successfully";
    private static final String LOGIN_SUCCESS_MESSAGE = "Login successful";
    private static final String UPDATE_SUCCESS_MESSAGE = "User updated successfully";

    public User mapToEntity(RegisterRequestDto registerRequestDto) {
        return User.builder()
                .email(EmailNormalizer.normalize(registerRequestDto.getEmail()))
                .password(registerRequestDto.getPassword())
                .name(registerRequestDto.getName().trim())
                .build();
    }

    public AuthResponseDto mapToRegisterDto(User user, String token) {
        return buildResponse(user, REGISTER_SUCCESS_MESSAGE, token);
    }

    public AuthResponseDto mapToLoginDto(User user, String token) {
        return buildResponse(user, LOGIN_SUCCESS_MESSAGE, token);
    }

    public AuthResponseDto mapToUpdateDto(User user) {
        return buildResponse(user, UPDATE_SUCCESS_MESSAGE, null);
    }

    private AuthResponseDto buildResponse(User user, String message, String token) {
        return AuthResponseDto.builder()
                .success(true)
                .message(message)
                .token(token != null ? token : "")
                .user(UserDto.builder()
                        .id(user.getId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .credits(user.getCredits())
                        .build())
                .build();
    }
}
