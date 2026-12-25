package com.placement.management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="interviews")
public class Interview {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="application_id", nullable=false)
    private JobApplication application;
    @Column(nullable=false) private LocalDateTime scheduledAt;
    @Column(length=500) private String meetingLink;
    @Column(length=1000) private String notes;

    public Interview() {}
    public Long getId(){return id;} public void setId(Long v){id=v;}
    public JobApplication getApplication(){return application;} public void setApplication(JobApplication v){application=v;}
    public LocalDateTime getScheduledAt(){return scheduledAt;} public void setScheduledAt(LocalDateTime v){scheduledAt=v;}
    public String getMeetingLink(){return meetingLink;} public void setMeetingLink(String v){meetingLink=v;}
    public String getNotes(){return notes;} public void setNotes(String v){notes=v;}
}
