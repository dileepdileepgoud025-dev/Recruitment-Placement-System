package com.placement.management.repository;
import com.placement.management.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface InterviewRepository extends JpaRepository<Interview,Long> {
    List<Interview> findByApplication_Student_EmailOrderByScheduledAtAsc(String email);
    List<Interview> findByApplication_Job_Recruiter_EmailOrderByScheduledAtAsc(String email);
}
