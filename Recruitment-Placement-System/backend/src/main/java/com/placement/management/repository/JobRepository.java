package com.placement.management.repository;
import com.placement.management.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface JobRepository extends JpaRepository<Job,Long> {
    List<Job> findAllByOrderByIdDesc();
    List<Job> findByRecruiter_EmailOrderByIdDesc(String email);
}
