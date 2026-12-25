package com.placement.management.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "jobs")
public class Job {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false, length=150) private String title;
    @Column(nullable=false, length=100) private String company;
    @Column(nullable=false, length=80) private String location;
    @Column(nullable=false, length=40) private String jobType;
    @Column(nullable=false, length=4000) private String description;
    @Column(length=2000) private String skills;
    private Double salaryLpa;
    private LocalDate deadline;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="recruiter_id", nullable=false)
    private User recruiter;

    public Job() {}
    public Long getId(){return id;} public void setId(Long id){this.id=id;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;}
    public String getCompany(){return company;} public void setCompany(String v){company=v;}
    public String getLocation(){return location;} public void setLocation(String v){location=v;}
    public String getJobType(){return jobType;} public void setJobType(String v){jobType=v;}
    public String getDescription(){return description;} public void setDescription(String v){description=v;}
    public String getSkills(){return skills;} public void setSkills(String v){skills=v;}
    public Double getSalaryLpa(){return salaryLpa;} public void setSalaryLpa(Double v){salaryLpa=v;}
    public LocalDate getDeadline(){return deadline;} public void setDeadline(LocalDate v){deadline=v;}
    public User getRecruiter(){return recruiter;} public void setRecruiter(User v){recruiter=v;}
}
