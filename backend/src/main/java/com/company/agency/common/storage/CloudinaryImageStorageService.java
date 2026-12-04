package com.company.agency.common.storage;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.company.agency.common.exception.BadRequestException;
import com.company.agency.config.AppProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@ConditionalOnProperty(name = "app.cloudinary.enabled", havingValue = "true")
public class CloudinaryImageStorageService implements ImageStorageService {

    private final Cloudinary cloudinary;
    private final String folder;

    public CloudinaryImageStorageService(AppProperties appProperties) {
        AppProperties.Cloudinary config = appProperties.getCloudinary();
        if (config.getCloudName() == null || config.getCloudName().isBlank()
                || config.getApiKey() == null || config.getApiKey().isBlank()
                || config.getApiSecret() == null || config.getApiSecret().isBlank()) {
            throw new IllegalStateException("Cloudinary is enabled but its credentials are incomplete");
        }
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", config.getCloudName(),
                "api_key", config.getApiKey(),
                "api_secret", config.getApiSecret(),
                "secure", true
        ));
        this.folder = config.getFolder();
    }

    @Override
    public StoredImage store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Choose an image to upload.");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("The image must be 5 MB or smaller.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")
                || contentType.equalsIgnoreCase("image/svg+xml")) {
            throw new BadRequestException("Only raster image files are allowed.");
        }
        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "folder", folder,
                    "resource_type", "image"
            ));
            String url = String.valueOf(result.get("secure_url"));
            String publicId = String.valueOf(result.get("public_id"));
            return new StoredImage(url, publicId);
        } catch (IOException ex) {
            throw new BadRequestException("The image could not be uploaded to Cloudinary.");
        }
    }
}
