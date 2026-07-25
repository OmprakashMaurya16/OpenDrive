package com.maurya.opendrive.mapper;

import com.maurya.opendrive.dto.UserCreditResponseDto;
import com.maurya.opendrive.model.UserCredits;
import org.springframework.stereotype.Component;

@Component
public class UserCreditMapper {

    public UserCreditResponseDto mapToCreditDto(UserCredits credits){
        return UserCreditResponseDto.builder()
                .credits(credits.getCredits())
                .plan(credits.getPlan())
                .build();
    }
}
