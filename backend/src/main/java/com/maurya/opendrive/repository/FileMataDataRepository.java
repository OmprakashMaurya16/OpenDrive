package com.maurya.opendrive.repository;

import com.maurya.opendrive.model.FileMetaData;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FileMataDataRepository extends MongoRepository<FileMetaData, String> {
    Long countById(String id);

    List<FileMetaData> findByUserId(String userId);
}
