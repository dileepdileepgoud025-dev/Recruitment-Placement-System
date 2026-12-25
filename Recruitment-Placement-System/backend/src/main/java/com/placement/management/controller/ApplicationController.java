package com.placement.management.controller;

import com.placement.management.entity.*;
import com.placement.management.repository.JobApplicationRepository;
import com.placement.management.service.ApplicationService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins="http://localhost:5173")
public class ApplicationController {
    private final ApplicationService service;
    private final JobApplicationRepository applications;
    public ApplicationController(ApplicationService service,JobApplicationRepository applications){this.service=service;this.applications=applications;}

    public record StatusRequest(String status){}
    public record InterviewRequest(LocalDateTime scheduledAt,String meetingLink,String notes){}

    @GetMapping("/student/applications") public List<JobApplication> mine(Authentication a){return service.mine(a.getName());}
    @GetMapping("/applications/my") public List<JobApplication> my(Authentication a){return service.mine(a.getName());}
    @GetMapping("/recruiter/jobs/{jobId}/applications") public List<JobApplication> forJob(@PathVariable Long jobId,Authentication a){return service.forJob(jobId,a.getName());}
    @PatchMapping("/recruiter/applications/{id}/status") public JobApplication status(@PathVariable Long id,@RequestBody StatusRequest r,Authentication a){return service.status(id,r.status(),a.getName());}
    @PostMapping("/recruiter/applications/{id}/interviews") public Interview interview(@PathVariable Long id,@RequestBody InterviewRequest r,Authentication a){return service.schedule(id,r.scheduledAt(),r.meetingLink(),r.notes(),a.getName());}
    @GetMapping("/student/interviews") public List<Interview> studentInterviews(Authentication a){return service.studentInterviews(a.getName());}
    @GetMapping("/recruiter/interviews") public List<Interview> recruiterInterviews(Authentication a){return service.recruiterInterviews(a.getName());}
}
