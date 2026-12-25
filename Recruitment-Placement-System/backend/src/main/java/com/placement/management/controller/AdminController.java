package com.placement.management.controller;

import com.placement.management.repository.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository users;
    private final JobRepository jobs;
    private final JobApplicationRepository applications;
    public AdminController(UserRepository users,JobRepository jobs,JobApplicationRepository applications){
        this.users=users;this.jobs=jobs;this.applications=applications;
    }
    @GetMapping("/stats")
    public Map<String,Long> stats(){
        return Map.of(
            "students",users.countByRole_RoleName("STUDENT"),
            "recruiters",users.countByRole_RoleName("RECRUITER"),
            "jobs",jobs.count(),
            "applications",applications.count()
        );
    }
}
