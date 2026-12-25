
package com.placement.management.controller;

import com.placement.management.dto.StudentProfileRequest;
import com.placement.management.dto.StudentProfileResponse;
import com.placement.management.entity.StudentProfile;
import com.placement.management.repository.StudentProfileRepository;
import com.placement.management.service.StudentProfileService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/student/profile")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentProfileController {

    private final StudentProfileService service;
    private final StudentProfileRepository profiles;
    private final Path uploadDirectory;

    public StudentProfileController(
            StudentProfileService service,
            StudentProfileRepository profiles,
            @Value("${app.upload.dir:uploads/resumes}") String uploadDir) {

        this.service = service;
        this.profiles = profiles;
        this.uploadDirectory =
                Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @GetMapping
    public StudentProfileResponse getProfile(Authentication auth) {
        return service.getProfile(auth.getName());
    }

    @PutMapping
    public StudentProfileResponse updateProfile(
            @RequestBody StudentProfileRequest request,
            Authentication auth) {

        if (request.cgpa() != null &&
                (request.cgpa() < 0 || request.cgpa() > 10)) {
            throw new IllegalArgumentException(
                    "CGPA must be between 0 and 10");
        }

        if (request.graduationYear() != null &&
                (request.graduationYear() < 2000 ||
                        request.graduationYear() > 2100)) {
            throw new IllegalArgumentException(
                    "Invalid graduation year");
        }

        return service.updateProfile(auth.getName(), request);
    }

    @PostMapping(
            value = "/resume",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public StudentProfileResponse uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please select a PDF");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Maximum resume size is 5 MB");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null ||
                !originalName.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException(
                    "Only PDF files are allowed");
        }

        String contentType = file.getContentType();

        if (contentType != null &&
                !contentType.equalsIgnoreCase("application/pdf") &&
                !contentType.equalsIgnoreCase("application/octet-stream")) {
            throw new IllegalArgumentException(
                    "Invalid PDF content type");
        }

        byte[] bytes = file.getBytes();

        if (bytes.length < 5 ||
                bytes[0] != '%' ||
                bytes[1] != 'P' ||
                bytes[2] != 'D' ||
                bytes[3] != 'F' ||
                bytes[4] != '-') {
            throw new IllegalArgumentException(
                    "Uploaded file is not a valid PDF");
        }

        Files.createDirectories(uploadDirectory);

        StudentProfile profile =
                profiles.findByUser_Email(auth.getName())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Please save your profile first"));

        String storageName = UUID.randomUUID() + ".pdf";

        Path destination =
                uploadDirectory.resolve(storageName).normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        Files.write(destination, bytes);

        String oldFile = profile.getResumeStorageName();

        profile.setResumeFileName(
                Paths.get(originalName).getFileName().toString()
        );
        profile.setResumeStorageName(storageName);

        profiles.save(profile);

        if (oldFile != null) {
            Files.deleteIfExists(
                    uploadDirectory.resolve(oldFile).normalize()
            );
        }

        return service.getProfile(auth.getName());
    }

    @GetMapping("/resume")
    public ResponseEntity<Resource> downloadResume(
            Authentication auth) throws IOException {

        StudentProfile profile =
                profiles.findByUser_Email(auth.getName())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Profile not found"));

        String storageName = profile.getResumeStorageName();

        if (storageName == null) {
            throw new RuntimeException("No resume uploaded");
        }

        Path file = uploadDirectory.resolve(storageName).normalize();

        if (!file.startsWith(uploadDirectory) ||
                !Files.exists(file)) {
            throw new RuntimeException("Resume file not found");
        }

        Resource resource = new UrlResource(file.toUri());

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(profile.getResumeFileName())
                                .build()
                                .toString()
                )
                .body(resource);
    }
}
