
package com.placement.management.dto;

public record StudentProfileRequest(
        String phone,
        String skills,
        String education,
        String collegeName,
        Integer graduationYear,
        Double cgpa
) {}
