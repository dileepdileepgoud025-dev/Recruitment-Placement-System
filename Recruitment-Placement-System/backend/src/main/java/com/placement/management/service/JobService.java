package com.placement.management.service;

import com.placement.management.entity.*;
import com.placement.management.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class JobService {
    private final JobRepository jobs;
    private final UserRepository users;
    private final JobApplicationRepository applications;

    public JobService(JobRepository jobs, UserRepository users, JobApplicationRepository applications) {
        this.jobs=jobs; this.users=users; this.applications=applications;
    }
    public List<Job> all(){return jobs.findAllByOrderByIdDesc();}
    public List<Job> mine(String email){return jobs.findByRecruiter_EmailOrderByIdDesc(email);}

    @Transactional
    public Job create(Job job,String email){
        User recruiter=users.findByEmail(email).orElseThrow();
        job.setId(null); job.setRecruiter(recruiter);
        return jobs.save(job);
    }
    @Transactional
    public Job update(Long id,Job data,String email){
        Job j=owned(id,email);
        j.setTitle(data.getTitle()); j.setCompany(data.getCompany());
        j.setLocation(data.getLocation()); j.setJobType(data.getJobType());
        j.setDescription(data.getDescription()); j.setSkills(data.getSkills());
        j.setSalaryLpa(data.getSalaryLpa()); j.setDeadline(data.getDeadline());
        return jobs.save(j);
    }
    @Transactional
    public void delete(Long id,String email){jobs.delete(owned(id,email));}
    public Job owned(Long id,String email){
        Job j=jobs.findById(id).orElseThrow(()->new IllegalArgumentException("Job not found"));
        if(!j.getRecruiter().getEmail().equals(email)) throw new SecurityException("You do not own this job");
        return j;
    }
    @Transactional
    public JobApplication apply(Long id,String email){
        Job job=jobs.findById(id).orElseThrow(()->new IllegalArgumentException("Job not found"));
        if(applications.existsByJob_IdAndStudent_Email(id,email))
            throw new IllegalArgumentException("You have already applied for this job");
        User student=users.findByEmail(email).orElseThrow();
        JobApplication a=new JobApplication(); a.setJob(job); a.setStudent(student);
        return applications.save(a);
    }
}
