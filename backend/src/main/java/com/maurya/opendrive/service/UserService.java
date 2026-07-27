package com.maurya.opendrive.service;

import com.maurya.opendrive.dto.AuthResponseDto;
import com.maurya.opendrive.dto.LoginRequestDto;
import com.maurya.opendrive.dto.RegisterRequestDto;
import com.maurya.opendrive.dto.UpdateUserRequestDto;
import com.maurya.opendrive.exception.InvalidCredentialsException;
import com.maurya.opendrive.exception.ResourceNotFoundException;
import com.maurya.opendrive.mapper.UserMapper;
import com.maurya.opendrive.model.User;
import com.maurya.opendrive.repository.UserRepository;
import com.maurya.opendrive.util.EmailNormalizer;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserCreditsService userCreditsService;

    public AuthResponseDto createUser(RegisterRequestDto registerRequestDto) {
        User user = userMapper.mapToEntity(registerRequestDto);
        user.setPassword(passwordEncoder.encode(registerRequestDto.getPassword()));
        user.setCredits(UserCreditsService.DEFAULT_CREDITS);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        User savedUser = userRepository.save(user);
        userCreditsService.createDefaultCredits(savedUser.getId());
        String token = jwtService.generateToken(savedUser.getEmail(), savedUser.getId());
        return userMapper.mapToRegisterDto(savedUser, token);
    }

    public AuthResponseDto loginUser(LoginRequestDto loginRequestDto) {
        String email = EmailNormalizer.normalize(loginRequestDto.getEmail());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(loginRequestDto.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getId());
        return userMapper.mapToLoginDto(user, token);
    }

    public AuthResponseDto updateUser(String authenticatedUserId, UpdateUserRequestDto request) {
        User user = userRepository.findById(authenticatedUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (StringUtils.hasText(request.getEmail())) {
            user.setEmail(EmailNormalizer.normalize(request.getEmail()));
        }
        if (StringUtils.hasText(request.getPassword())) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        if (StringUtils.hasText(request.getName())) {
            user.setName(request.getName().trim());
        }
        user.setUpdatedAt(LocalDateTime.now());

        User updatedUser = userRepository.save(user);
        return userMapper.mapToUpdateDto(updatedUser);
    }

    public User getCurrentUser() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UsernameNotFoundException("User not authenticated");
        }

        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
