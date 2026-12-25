package com.placement.management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="job_applications", uniqueConstraints=@UniqueConstraint(columnNames={"job_id","student_id"}))
public class JobApplication {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="job_id", nullable=false)
    private Job job;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="student_id", nullable=false)
    private User student;
    @Column(nullable=false, length=30) private String status = "APPLIED";
    private LocalDateTime appliedAt = LocalDateTime.now();

    public JobApplication() {}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public Job getJob(){return job;} public void setJob(Job v){job=v;}
    public User getStudent(){return student;} public void setStudent(User v){student=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;}
    public LocalDateTime getAppliedAt(){return appliedAt;} public void setAppliedAt(LocalDateTime v){appliedAt=v;}
}
