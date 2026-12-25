package com.placement.management.controller;

import com.placement.management.entity.Job;
import com.placement.management.service.JobService;
import com.placement.management.service.ApplicationService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins="http://localhost:5173")
public class JobController {
    private final JobService jobs; private final ApplicationService apps;
    public JobController(JobService jobs,ApplicationService apps){this.jobs=jobs;this.apps=apps;}

    @GetMapping("/jobs") public List<Job> all(){return jobs.all();}
    @GetMapping("/recruiter/jobs") public List<Job> mine(Authentication a){return jobs.mine(a.getName());}
    @PostMapping("/recruiter/jobs") public Job create(@RequestBody Job j,Authentication a){return jobs.create(j,a.getName());}
    @PutMapping("/recruiter/jobs/{id}") public Job update(@PathVariable Long id,@RequestBody Job j,Authentication a){return jobs.update(id,j,a.getName());}
    @DeleteMapping("/recruiter/jobs/{id}") public void delete(@PathVariable Long id,Authentication a){jobs.delete(id,a.getName());}
    @PostMapping("/student/jobs/{id}/apply") public Object apply(@PathVariable Long id,Authentication a){return jobs.apply(id,a.getName());}
}
