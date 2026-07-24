package com.maurya.opendrive.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileUploadResponseDto {
    private boolean success;
    private String message;
    private int uploadedCount;
    private int remainingCredits;
    private List<FileMetaDataResponseDto> files;
}
