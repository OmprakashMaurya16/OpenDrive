package com.maurya.opendrive.mapper;

import com.maurya.opendrive.dto.FileMetaDataResponseDto;
import com.maurya.opendrive.dto.FileUploadResponseDto;
import com.maurya.opendrive.model.FileMetaData;
import com.maurya.opendrive.model.User;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Component
public class FileMetaDataMapper {

    private static final String UPLOAD_SUCCESS_MESSAGE = "Files uploaded successfully";

    public FileMetaData mapToEntity(MultipartFile file, User user, Map<String, Object> uploadResult) {
        return FileMetaData.builder()
                .name(file.getOriginalFilename())
                .type(file.getContentType())
                .size(file.getSize())
                .userId(user.getId())
                .isPublic(false)
                .fileLocation((String) uploadResult.get("secure_url"))
                .publicId((String) uploadResult.get("public_id"))
                .uploadedAt(LocalDateTime.now())
                .build();
    }

    public FileMetaDataResponseDto mapToResponseDto(FileMetaData fileMetaData) {
        return FileMetaDataResponseDto.builder()
                .id(fileMetaData.getId())
                .name(fileMetaData.getName())
                .type(fileMetaData.getType())
                .size(fileMetaData.getSize())
                .isPublic(fileMetaData.getIsPublic())
                .fileLocation(fileMetaData.getFileLocation())
                .uploadedAt(fileMetaData.getUploadedAt())
                .build();
    }

    public List<FileMetaDataResponseDto> mapToResponseDtoList(List<FileMetaData> files) {
        return files.stream()
                .map(this::mapToResponseDto)
                .toList();
    }

    public FileUploadResponseDto mapToUploadResponse(List<FileMetaData> savedFiles, int remainingCredits) {
        List<FileMetaDataResponseDto> files = mapToResponseDtoList(savedFiles);
        return FileUploadResponseDto.builder()
                .success(true)
                .message(UPLOAD_SUCCESS_MESSAGE)
                .uploadedCount(files.size())
                .remainingCredits(remainingCredits)
                .files(files)
                .build();
    }
}
