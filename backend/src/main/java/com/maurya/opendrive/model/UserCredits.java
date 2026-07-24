package com.maurya.opendrive.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "user_credits")
public class UserCredits {
    @Id
    private String id;
    private String userId;
    private Integer credits;
    private String plan;  //BASIC, PREMIUM , ULTIMATE
}
