package com.maurya.opendrive.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Document(collection = "files")
public class FileMetaData {
    @Id
    private String id;
    private String name;
    private String type;
    private Long size;
    private String userId;
    private Boolean isPublic;
    private String fileLocation;
    private String publicId;
    private LocalDateTime uploadedAt;
}
