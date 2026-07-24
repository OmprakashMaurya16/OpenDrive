package com.maurya.opendrive.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.maurya.opendrive.dto.FileMetaDataResponseDto;
import com.maurya.opendrive.dto.FileUploadResponseDto;
import com.maurya.opendrive.exception.InsufficientCreditsException;
import com.maurya.opendrive.exception.ResourceNotFoundException;
import com.maurya.opendrive.mapper.FileMetaDataMapper;
import com.maurya.opendrive.model.FileMetaData;
import com.maurya.opendrive.model.User;
import com.maurya.opendrive.repository.FileMataDataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FileMetaDataService {

    private final UserService userService;
    private final UserCreditsService creditsService;
    private final FileMataDataRepository fileMetaDataRepository;
    private final Cloudinary cloudinary;
    private final FileMetaDataMapper fileMetaDataMapper;

    public FileUploadResponseDto uploadFiles(MultipartFile[] files) {
        if (files == null || files.length == 0) {
            throw new IllegalArgumentException("No files provided for upload");
        }

        User user = userService.getCurrentUser();

        if (!creditsService.hasEnoughCredit(user.getId(), files.length)) {
            throw new InsufficientCreditsException("Not Enough Credits to upload files please buy more credits");
        }

        List<FileMetaData> savedFiles = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) {
                throw new IllegalArgumentException("Cannot upload empty file");
            }

            try {
                @SuppressWarnings("unchecked")
                Map<String, Object> uploadResult = cloudinary.uploader().upload(
                        file.getBytes(),
                        ObjectUtils.asMap(
                                "resource_type", "auto",
                                "folder", "opendrive/" + user.getId()
                        )
                );

                FileMetaData fileMetaData = fileMetaDataMapper.mapToEntity(file, user, uploadResult);
                savedFiles.add(fileMetaDataRepository.save(fileMetaData));
            } catch (Exception e) {
                throw new RuntimeException("Failed to upload file: " + file.getOriginalFilename(), e);
            }
        }

        int remainingCredits = creditsService.consumeCredits(user.getId(), savedFiles.size());

        return fileMetaDataMapper.mapToUploadResponse(savedFiles, remainingCredits);
    }

    public List<FileMetaDataResponseDto> getFiles(){
        User currUser = userService.getCurrentUser();
        List<FileMetaData> files = fileMetaDataRepository.findByUserId(currUser.getId());

        return fileMetaDataMapper.mapToResponseDtoList(files);
    }

    public FileMetaDataResponseDto getPublicFile(String id){
        FileMetaData file = fileMetaDataRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Unable to get file"));

        if(!Boolean.TRUE.equals(file.getIsPublic())){
            throw new ResourceNotFoundException("Unable to get file");
        }

        return fileMetaDataMapper.mapToResponseDto(file);
    }

    public FileMetaDataResponseDto getDownloadableFile(String id){
        FileMetaData file = fileMetaDataRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Unable to get file"));
        return fileMetaDataMapper.mapToResponseDto(file);
    }

    public void deleteFile(String id) throws IOException {
        FileMetaData file = fileMetaDataRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("File not found"));
        cloudinary.uploader().destroy(file.getPublicId(), ObjectUtils.emptyMap());
        fileMetaDataRepository.delete(file);
    }

    public FileMetaDataResponseDto togglePublic(String id){
        FileMetaData file = fileMetaDataRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("File not found"));
        file.setIsPublic(!file.getIsPublic());
        fileMetaDataRepository.save(file);
        return fileMetaDataMapper.mapToResponseDto(file);
    }
}
