package com.placement.management.service;

import com.placement.management.entity.*;
import com.placement.management.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApplicationService {
    private final JobApplicationRepository applications;
    private final JobService jobService;
    private final InterviewRepository interviews;
    public ApplicationService(JobApplicationRepository applications,JobService jobService,InterviewRepository interviews){
        this.applications=applications;this.jobService=jobService;this.interviews=interviews;
    }
    public List<JobApplication> mine(String email){return applications.findByStudent_EmailOrderByAppliedAtDesc(email);}
    public List<JobApplication> forJob(Long jobId,String email){
        jobService.owned(jobId,email);
        return applications.findByJob_IdOrderByAppliedAtDesc(jobId);
    }
    @Transactional
    public JobApplication status(Long id,String status,String email){
        JobApplication a=applications.findById(id).orElseThrow(()->new IllegalArgumentException("Application not found"));
        jobService.owned(a.getJob().getId(),email);
        String s=status.toUpperCase();
        if(!List.of("SHORTLISTED","REJECTED","SELECTED","APPLIED").contains(s))
            throw new IllegalArgumentException("Invalid application status");
        a.setStatus(s);return applications.save(a);
    }
    @Transactional
    public Interview schedule(Long id,LocalDateTime at,String link,String notes,String email){
        JobApplication a=applications.findById(id).orElseThrow(()->new IllegalArgumentException("Application not found"));
        jobService.owned(a.getJob().getId(),email);
        Interview i=new Interview();i.setApplication(a);i.setScheduledAt(at);i.setMeetingLink(link);i.setNotes(notes);
        return interviews.save(i);
    }
    public List<Interview> studentInterviews(String email){return interviews.findByApplication_Student_EmailOrderByScheduledAtAsc(email);}
    public List<Interview> recruiterInterviews(String email){return interviews.findByApplication_Job_Recruiter_EmailOrderByScheduledAtAsc(email);}
}
