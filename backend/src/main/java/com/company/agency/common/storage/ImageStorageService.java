package com.company.agency.common.storage;

import org.springframework.web.multipart.MultipartFile;

public interface ImageStorageService {

    StoredImage store(MultipartFile file);
}
