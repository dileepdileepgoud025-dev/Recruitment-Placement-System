
package com.placement.management.service;

import com.placement.management.dto.StudentProfileRequest;
import com.placement.management.dto.StudentProfileResponse;
import com.placement.management.entity.StudentProfile;
import com.placement.management.entity.User;
import com.placement.management.repository.StudentProfileRepository;
import com.placement.management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentProfileService {

    private final StudentProfileRepository profiles;
    private final UserRepository users;

    public StudentProfileService(
            StudentProfileRepository profiles,
            UserRepository users) {
        this.profiles = profiles;
        this.users = users;
    }

    private StudentProfile getOrCreate(String email) {

        return profiles.findByUser_Email(email)
                .orElseGet(() -> {
                    User user = users.findByEmail(email)
                            .orElseThrow(() ->
                                    new RuntimeException("User not found"));

                    StudentProfile profile = new StudentProfile();
                    profile.setUser(user);

                    return profiles.save(profile);
                });
    }

    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(String email) {

        User user = users.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        StudentProfile profile =
                profiles.findByUser_Email(email).orElse(null);

        return toResponse(user, profile);
    }

    @Transactional
    public StudentProfileResponse updateProfile(
            String email,
            StudentProfileRequest request) {

        User user = users.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        StudentProfile profile = getOrCreate(email);

        profile.setPhone(request.phone());
        profile.setSkills(request.skills());
        profile.setEducation(request.education());
        profile.setCollegeName(request.collegeName());
        profile.setGraduationYear(request.graduationYear());
        profile.setCgpa(request.cgpa());

        profiles.save(profile);

        return toResponse(user, profile);
    }

    private StudentProfileResponse toResponse(
            User user,
            StudentProfile profile) {

        return new StudentProfileResponse(
                user.getFullName(),
                user.getEmail(),
                profile == null ? null : profile.getPhone(),
                profile == null ? null : profile.getSkills(),
                profile == null ? null : profile.getEducation(),
                profile == null ? null : profile.getCollegeName(),
                profile == null ? null : profile.getGraduationYear(),
                profile == null ? null : profile.getCgpa(),
                profile == null ? null : profile.getResumeFileName(),
                profile != null &&
                        profile.getResumeStorageName() != null
        );
    }
}
