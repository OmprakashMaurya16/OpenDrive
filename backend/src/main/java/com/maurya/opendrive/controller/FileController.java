package com.maurya.opendrive.controller;

import com.maurya.opendrive.dto.FileMetaDataResponseDto;
import com.maurya.opendrive.dto.FileUploadResponseDto;
import com.maurya.opendrive.service.FileMetaDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.*;
import org.springframework.security.core.parameters.P;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequiredArgsConstructor
@CrossOrigin
@RequestMapping("api/files")
public class FileController {

    private final FileMetaDataService fileService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponseDto> uploadFiles(
            @RequestParam("files") MultipartFile[] files) {
        FileUploadResponseDto response = fileService.uploadFiles(files);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/my")
    public ResponseEntity<List<FileMetaDataResponseDto>> getFiles(){
        List<FileMetaDataResponseDto> files = fileService.getFiles();
        return ResponseEntity.status(HttpStatus.OK).body(files);
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<FileMetaDataResponseDto> getPublicFile(@PathVariable String id) {
        return ResponseEntity.ok(fileService.getPublicFile(id));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String id) throws MalformedURLException {
        FileMetaDataResponseDto file = fileService.getDownloadableFile(id);
        Resource resource = new UrlResource(file.getFileLocation());
        
        return ResponseEntity.status(HttpStatus.OK).contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + file.getName() + "\""
                )
                .body(resource);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFile(@PathVariable String id) throws IOException {
        fileService.deleteFile(id);
        return ResponseEntity.status(HttpStatus.OK).body("File deleted successfully");
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> togglePublic(@PathVariable String id){
        FileMetaDataResponseDto file = fileService.togglePublic(id);
        return ResponseEntity.status(HttpStatus.OK).body(file);
    }
}