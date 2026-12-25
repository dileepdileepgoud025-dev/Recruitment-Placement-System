package com.placement.management.repository;
import com.placement.management.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface JobApplicationRepository extends JpaRepository<JobApplication,Long> {
    boolean existsByJob_IdAndStudent_Email(Long jobId, String email);
    List<JobApplication> findByStudent_EmailOrderByAppliedAtDesc(String email);
    List<JobApplication> findByJob_IdOrderByAppliedAtDesc(Long jobId);
    long count();
}
