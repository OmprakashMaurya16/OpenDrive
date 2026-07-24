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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserMapper userMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private UserCreditsService userCreditsService;

    @InjectMocks
    private UserService userService;

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = User.builder()
                .id("user-1")
                .email("user@example.com")
                .password("encoded-password")
                .name("Alice")
                .credits(10)
                .build();
    }

    @Test
    void createUser_normalizesEmail_encodesPassword_andDefaultsCredits() {
        RegisterRequestDto request = RegisterRequestDto.builder()
                .email("  User@Example.com ")
                .password("password123")
                .name(" Alice ")
                .build();

        User mapped = User.builder()
                .email("user@example.com")
                .password("password123")
                .name("Alice")
                .credits(0)
                .build();

        when(userMapper.mapToEntity(request)).thenReturn(mapped);
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId("user-1");
            return saved;
        });
        when(jwtService.generateToken("user@example.com", "user-1")).thenReturn("jwt-token");
        when(userMapper.mapToRegisterDto(any(User.class), org.mockito.ArgumentMatchers.eq("jwt-token"))).thenReturn(
                AuthResponseDto.builder().success(true).message("ok").build());

        userService.createUser(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertEquals("encoded", saved.getPassword());
        assertEquals(UserCreditsService.DEFAULT_CREDITS, saved.getCredits());
        verify(passwordEncoder).encode("password123");
        verify(userCreditsService).createDefaultCredits("user-1");
    }

    @Test
    void loginUser_withValidCredentials_returnsMappedResponse() {
        LoginRequestDto request = LoginRequestDto.builder()
                .email("  User@Example.com ")
                .password("password123")
                .build();

        AuthResponseDto expected = AuthResponseDto.builder()
                .success(true)
                .message("Login successful")
                .build();

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("password123", "encoded-password")).thenReturn(true);
        when(jwtService.generateToken("user@example.com", "user-1")).thenReturn("jwt-token");
        when(userMapper.mapToLoginDto(existingUser, "jwt-token")).thenReturn(expected);

        AuthResponseDto result = userService.loginUser(request);

        assertEquals(expected, result);
    }

    @Test
    void loginUser_withUnknownEmail_throwsInvalidCredentials() {
        LoginRequestDto request = LoginRequestDto.builder()
                .email("missing@example.com")
                .password("password123")
                .build();

        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class, () -> userService.loginUser(request));
    }

    @Test
    void loginUser_withWrongPassword_throwsInvalidCredentials() {
        LoginRequestDto request = LoginRequestDto.builder()
                .email("user@example.com")
                .password("wrong-password")
                .build();

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> userService.loginUser(request));
    }

    @Test
    void updateUser_appliesOnlyProvidedFields_andDoesNotForcePasswordChange() {
        UpdateUserRequestDto request = UpdateUserRequestDto.builder()
                .name("Bob")
                .build();

        when(userRepository.findById("user-1")).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userMapper.mapToUpdateDto(any(User.class))).thenReturn(
                AuthResponseDto.builder().success(true).message("updated").build());

        userService.updateUser("user-1", request);

        assertEquals("Bob", existingUser.getName());
        assertEquals("encoded-password", existingUser.getPassword());
        assertEquals(10, existingUser.getCredits());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void updateUser_whenUserMissing_throwsNotFound() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> userService.updateUser("missing", UpdateUserRequestDto.builder().name("X").build()));
    }

    @Test
    void updateUser_updatesPasswordOnlyWhenProvided() {
        UpdateUserRequestDto request = UpdateUserRequestDto.builder()
                .password("newpassword")
                .email("New@Example.com")
                .build();

        when(userRepository.findById("user-1")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.encode("newpassword")).thenReturn("new-encoded");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(userMapper.mapToUpdateDto(any(User.class))).thenReturn(
                AuthResponseDto.builder().success(true).build());

        userService.updateUser("user-1", request);

        assertEquals("new@example.com", existingUser.getEmail());
        assertEquals("new-encoded", existingUser.getPassword());
    }
}
