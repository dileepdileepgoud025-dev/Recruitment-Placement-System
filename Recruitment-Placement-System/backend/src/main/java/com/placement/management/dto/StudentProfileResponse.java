
package com.placement.management.dto;

public record StudentProfileResponse(
        String fullName,
        String email,
        String phone,
        String skills,
        String education,
        String collegeName,
        Integer graduationYear,
        Double cgpa,
        String resumeFileName,
        boolean resumeUploaded
) {}
