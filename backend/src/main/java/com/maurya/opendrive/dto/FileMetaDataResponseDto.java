package com.maurya.opendrive.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileMetaDataResponseDto {
        private String id;
        private String name;
        private String type;
        private Long size;
        private Boolean isPublic;
        private String fileLocation;
        private LocalDateTime uploadedAt;
}
