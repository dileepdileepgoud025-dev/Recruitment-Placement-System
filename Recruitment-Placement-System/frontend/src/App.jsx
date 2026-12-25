
import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:8080";

const emptyProfile = {
  phone: "",
  skills: "",
  education: "",
  collegeName: "",
  graduationYear: "",
  cgpa: "",
};

const emptyJob = {
  title: "",
  company: "",
  location: "",
  description: "",
  skills: "",
  salary: "",
};

function App() {
  const [mode, setMode] = useState("LOGIN");
  const [role, setRole] = useState(localStorage.getItem("role") || "STUDENT");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState(localStorage.getItem("email") || "");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "STUDENT",
  });

  const [activeTab, setActiveTab] = useState("JOBS");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [recruiterApplications, setRecruiterApplications] = useState([]);
  const [stats, setStats] = useState({});

  const [jobForm, setJobForm] = useState(emptyJob);
  const [profile, setProfile] = useState(emptyProfile);
  const [profileDetails, setProfileDetails] = useState({});
  const [resumeFile, setResumeFile] = useState(null);

  const [selectedJob, setSelectedJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [salarySort, setSalarySort] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Common API function
  async function request(path, options = {}) {
    const currentToken = localStorage.getItem("token");

    const headers = {
      ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
      ...(currentToken
          ? { Authorization: `Bearer ${currentToken}` }
          : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `Request failed: ${response.status}`;

      try {
        const errorData = await response.json();
        errorMessage =
            errorData.message || errorData.error || errorMessage;
      } catch {
        // Keep the default error message.
      }

      throw new Error(errorMessage);
    }

    if (response.status === 204) return null;

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return response.json();
    }

    return response.text();
  }

  // Login and registration
  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
          mode === "LOGIN" ? "/api/auth/login" : "/api/auth/register";

      const payload =
          mode === "LOGIN"
              ? {
                email: form.email,
                password: form.password,
              }
              : {
                fullName: form.fullName,
                email: form.email,
                password: form.password,
                role: form.role,
              };

      const data = await request(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (mode === "REGISTER") {
        setMessage("Registration successful. Please log in.");
        setMode("LOGIN");
        setForm({
          fullName: "",
          email: form.email,
          password: "",
          role: "STUDENT",
        });
        return;
      }

      const receivedToken = data.token || data.jwt || data.accessToken;
      const receivedRole = String(
          data.role || data.roleName || form.role
      ).replace("ROLE_", "");

      const receivedEmail =
          data.email ||
          data.user?.email ||
          data.username ||
          form.email;

      if (!receivedToken) {
        throw new Error("Login response does not contain a JWT token.");
      }

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("role", receivedRole);
      localStorage.setItem("email", receivedEmail);

      setToken(receivedToken);
      setRole(receivedRole);
      setEmail(receivedEmail);
      setActiveTab("JOBS");
      setMessage(`Login successful as ${receivedRole}`);

      await loadDashboard(receivedRole);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Load data according to logged-in role
  async function loadDashboard(currentRole = role) {
    setMessage("");

    try {
      if (currentRole === "ADMIN") {
        const result = await request("/api/admin/stats");
        setStats(result || {});
      }

      if (currentRole === "RECRUITER") {
        const result = await request("/api/recruiter/jobs");
        setJobs(Array.isArray(result) ? result : []);
      }

      if (currentRole === "STUDENT") {
        const [jobResult, applicationResult] = await Promise.all([
          request("/api/jobs"),
          request("/api/applications/my"),
        ]);

        setJobs(Array.isArray(jobResult) ? jobResult : []);
        setApplications(
            Array.isArray(applicationResult) ? applicationResult : []
        );

        await loadProfile();
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Load student profile
  async function loadProfile() {
    try {
      const data = await request("/api/student/profile");

      if (data) {
        setProfile({
          phone: data.phone || "",
          skills: data.skills || "",
          education: data.education || "",
          collegeName: data.collegeName || "",
          graduationYear: data.graduationYear ?? "",
          cgpa: data.cgpa ?? "",
        });

        setProfileDetails(data);
      }
    } catch (error) {
      setMessage(`Profile: ${error.message}`);
    }
  }

  // Save student profile
  async function saveProfile(e) {
    e.preventDefault();
    setMessage("");

    try {
      const payload = {
        phone: profile.phone,
        skills: profile.skills,
        education: profile.education,
        collegeName: profile.collegeName,
        graduationYear: profile.graduationYear
            ? Number(profile.graduationYear)
            : null,
        cgpa: profile.cgpa !== "" ? Number(profile.cgpa) : null,
      };

      const result = await request("/api/student/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      setProfileDetails(result || {});
      setMessage("Profile saved successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Upload resume
  async function uploadResume(e) {
    e.preventDefault();

    if (!resumeFile) {
      setMessage("Please select a PDF resume.");
      return;
    }

    if (!resumeFile.name.toLowerCase().endsWith(".pdf")) {
      setMessage("Only PDF files are allowed.");
      return;
    }

    if (resumeFile.size > 5 * 1024 * 1024) {
      setMessage("Resume size must be 5 MB or less.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", resumeFile);

      await request("/api/student/profile/resume", {
        method: "POST",
        body: formData,
      });

      setMessage("Resume uploaded successfully.");
      setResumeFile(null);
      await loadProfile();
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Download resume
  async function downloadResume() {
    try {
      const response = await fetch(
          `${API_BASE}/api/student/profile/resume`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
      );

      if (!response.ok) {
        throw new Error("Unable to download resume. Upload one first.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = profileDetails.resumeFileName || "resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
      setMessage("Resume downloaded.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Apply for a job
  async function applyJob(jobId) {
    try {
      await request(`/api/student/jobs/${jobId}/apply`, {
        method: "POST",
      });

      setMessage("Application submitted successfully.");

      const result = await request("/api/applications/my");
      setApplications(Array.isArray(result) ? result : []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Recruiter creates a job
  async function createJob(e) {
    e.preventDefault();

    try {
      await request("/api/recruiter/jobs", {
        method: "POST",
        body: JSON.stringify({
          ...jobForm,
          salary:
              jobForm.salary === "" ? null : Number(jobForm.salary),
        }),
      });

      setJobForm(emptyJob);
      setMessage("Job posted successfully.");

      const result = await request("/api/recruiter/jobs");
      setJobs(Array.isArray(result) ? result : []);
      setActiveTab("JOBS");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Recruiter views applications for a job
  async function viewApplications(job) {
    try {
      const jobId = job.jobId ?? job.id;

      const result = await request(
          `/api/recruiter/jobs/${jobId}/applications`
      );

      setSelectedJob(job);
      setRecruiterApplications(Array.isArray(result) ? result : []);
      setActiveTab("APPLICATIONS");
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Recruiter updates application status
  async function updateApplicationStatus(applicationId, status) {
    try {
      await request(
          `/api/recruiter/applications/${applicationId}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({ status }),
          }
      );

      setMessage(`Application ${status.toLowerCase()} successfully.`);

      if (selectedJob) {
        await viewApplications(selectedJob);
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");

    setToken("");
    setEmail("");
    setRole("STUDENT");
    setJobs([]);
    setApplications([]);
    setRecruiterApplications([]);
    setStats({});
    setProfile(emptyProfile);
    setProfileDetails({});
    setMessage("");
    setActiveTab("JOBS");
    setMode("LOGIN");
  }

  // Restore existing login after page refresh
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");

    if (savedToken && savedRole) {
      setToken(savedToken);
      setRole(savedRole);
      setEmail(localStorage.getItem("email") || "");
      loadDashboard(savedRole);
    }
    // Run only once when the application starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Search and filter jobs
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter((job) =>
          `${job.title || ""} ${job.company || ""}`
              .toLowerCase()
              .includes(search)
      );
    }

    if (locationFilter.trim()) {
      result = result.filter((job) =>
          (job.location || "")
              .toLowerCase()
              .includes(locationFilter.toLowerCase())
      );
    }

    if (skillFilter.trim()) {
      result = result.filter((job) => {
        const skills = Array.isArray(job.skills)
            ? job.skills.join(" ")
            : job.skills || "";

        return skills.toLowerCase().includes(skillFilter.toLowerCase());
      });
    }

    if (salarySort === "LOW_TO_HIGH") {
      result.sort(
          (a, b) => Number(a.salary || 0) - Number(b.salary || 0)
      );
    }

    if (salarySort === "HIGH_TO_LOW") {
      result.sort(
          (a, b) => Number(b.salary || 0) - Number(a.salary || 0)
      );
    }

    return result;
  }, [jobs, searchTerm, locationFilter, skillFilter, salarySort]);

  // Login / Register page
  if (!token) {
    return (
        <div className="auth">
          <div className="panel">
            <h1>Placement Portal</h1>
            <p>Recruitment & Placement Management System</p>

            <div className="tabs">
              <button
                  className={mode === "LOGIN" ? "active" : ""}
                  onClick={() => {
                    setMode("LOGIN");
                    setMessage("");
                  }}
              >
                Login
              </button>

              <button
                  className={mode === "REGISTER" ? "active" : ""}
                  onClick={() => {
                    setMode("REGISTER");
                    setMessage("");
                  }}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuth}>
              {mode === "REGISTER" && (
                  <input
                      placeholder="Full Name"
                      value={form.fullName}
                      onChange={(e) =>
                          setForm({ ...form, fullName: e.target.value })
                      }
                      required
                  />
              )}

              <input
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                  }
                  required
              />

              <input
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                  }
                  required
              />

              {mode === "REGISTER" && (
                  <select
                      value={form.role}
                      onChange={(e) =>
                          setForm({ ...form, role: e.target.value })
                      }
                  >
                    <option value="STUDENT">Student</option>
                    <option value="RECRUITER">Recruiter</option>
                  </select>
              )}

              <button className="primary" type="submit" disabled={loading}>
                {loading
                    ? "Please wait..."
                    : mode === "LOGIN"
                        ? "Login"
                        : "Create Account"}
              </button>
            </form>

            {message && <p className="message">{message}</p>}

            {mode === "REGISTER" && (
                <p>
                  Admin accounts should be created securely by an administrator.
                </p>
            )}
          </div>
        </div>
    );
  }

  // Main dashboard
  return (
      <div className="layout">
        <header>
          <div>
            <h1>Placement Portal</h1>
            <small>
              {email} · {role}
            </small>
          </div>

          <button onClick={logout}>Logout</button>
        </header>

        <div className="tabs">
          {role !== "ADMIN" && (
              <button
                  className={activeTab === "JOBS" ? "active" : ""}
                  onClick={() => {
                    setActiveTab("JOBS");
                    setSelectedJob(null);
                  }}
              >
                Jobs
              </button>
          )}

          {role === "STUDENT" && (
              <>
                <button
                    className={activeTab === "APPLICATIONS" ? "active" : ""}
                    onClick={() => setActiveTab("APPLICATIONS")}
                >
                  My Applications
                </button>

                <button
                    className={activeTab === "PROFILE" ? "active" : ""}
                    onClick={() => {
                      setActiveTab("PROFILE");
                      loadProfile();
                    }}
                >
                  My Profile
                </button>
              </>
          )}

          {role === "RECRUITER" && (
              <>
                <button
                    className={activeTab === "POST_JOB" ? "active" : ""}
                    onClick={() => setActiveTab("POST_JOB")}
                >
                  Post Job
                </button>

                {selectedJob && (
                    <button
                        className={activeTab === "APPLICATIONS" ? "active" : ""}
                        onClick={() => setActiveTab("APPLICATIONS")}
                    >
                      Applications
                    </button>
                )}
              </>
          )}

          {role === "ADMIN" && (
              <button
                  className={activeTab === "DASHBOARD" ? "active" : ""}
                  onClick={() => setActiveTab("DASHBOARD")}
              >
                Dashboard
              </button>
          )}
        </div>

        {message && <p className="message">{message}</p>}

        {/* Student and recruiter jobs page */}
        {activeTab === "JOBS" && role !== "ADMIN" && (
            <>
              <h2>{role === "STUDENT" ? "Available Jobs" : "Your Posted Jobs"}</h2>

              <div className="panel filter-panel">
                <h3>Search and Filter Jobs</h3>

                <div className="job-filters">
                  <input
                      placeholder="Search job title or company"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <input
                      placeholder="Filter by location"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                  />

                  <input
                      placeholder="Filter by skill"
                      value={skillFilter}
                      onChange={(e) => setSkillFilter(e.target.value)}
                  />

                  <select
                      value={salarySort}
                      onChange={(e) => setSalarySort(e.target.value)}
                  >
                    <option value="">Sort by salary</option>
                    <option value="LOW_TO_HIGH">Low to High</option>
                    <option value="HIGH_TO_LOW">High to Low</option>
                  </select>

                  <button
                      onClick={() => {
                        setSearchTerm("");
                        setLocationFilter("");
                        setSkillFilter("");
                        setSalarySort("");
                      }}
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              <div className="cards">
                {filteredJobs.length === 0 && (
                    <div className="panel">
                      <p>No jobs found.</p>
                    </div>
                )}

                {filteredJobs.map((job) => {
                  const jobId = job.jobId ?? job.id;

                  return (
                      <div className="panel" key={jobId}>
                        <h3>{job.title || "Job Opportunity"}</h3>

                        <p>
                          <strong>Company:</strong> {job.company || "Not specified"}
                        </p>

                        <p>
                          <strong>Location:</strong>{" "}
                          {job.location || "Not specified"}
                        </p>

                        <p>{job.description || ""}</p>

                        <p>
                          <strong>Skills:</strong>{" "}
                          {Array.isArray(job.skills)
                              ? job.skills.join(", ")
                              : job.skills || "Not specified"}
                        </p>

                        <p>
                          <strong>Salary:</strong>{" "}
                          {job.salary != null && job.salary !== ""
                              ? `${job.salary} LPA`
                              : "Not specified"}
                        </p>

                        {role === "STUDENT" && (
                            <button
                                className="primary"
                                onClick={() => applyJob(jobId)}
                            >
                              Apply
                            </button>
                        )}

                        {role === "RECRUITER" && (
                            <button
                                className="primary"
                                onClick={() => viewApplications(job)}
                            >
                              View Applications
                            </button>
                        )}
                      </div>
                  );
                })}
              </div>
            </>
        )}

        {/* Student profile page */}
        {activeTab === "PROFILE" && role === "STUDENT" && (
            <>
              <h2>My Student Profile</h2>

              <div className="panel">
                <h3>Personal and Academic Details</h3>

                <form className="jobform" onSubmit={saveProfile}>
                  <label>
                    Phone Number
                    <input
                        value={profile.phone}
                        onChange={(e) =>
                            setProfile({ ...profile, phone: e.target.value })
                        }
                        placeholder="Enter phone number"
                    />
                  </label>

                  <label>
                    Skills
                    <input
                        value={profile.skills}
                        onChange={(e) =>
                            setProfile({ ...profile, skills: e.target.value })
                        }
                        placeholder="Java, SQL, Spring Boot, React"
                    />
                  </label>

                  <label>
                    Education
                    <input
                        value={profile.education}
                        onChange={(e) =>
                            setProfile({ ...profile, education: e.target.value })
                        }
                        placeholder="B.Tech AIML"
                    />
                  </label>

                  <label>
                    College Name
                    <input
                        value={profile.collegeName}
                        onChange={(e) =>
                            setProfile({ ...profile, collegeName: e.target.value })
                        }
                        placeholder="Enter college name"
                    />
                  </label>

                  <label>
                    Graduation Year
                    <input
                        type="number"
                        value={profile.graduationYear}
                        onChange={(e) =>
                            setProfile({
                              ...profile,
                              graduationYear: e.target.value,
                            })
                        }
                        placeholder="2027"
                    />
                  </label>

                  <label>
                    CGPA
                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={profile.cgpa}
                        onChange={(e) =>
                            setProfile({ ...profile, cgpa: e.target.value })
                        }
                        placeholder="Enter CGPA"
                    />
                  </label>

                  <button className="primary" type="submit">
                    Save Profile
                  </button>
                </form>
              </div>

              <div className="panel" style={{ marginTop: "20px" }}>
                <h3>Resume</h3>

                <p>
                  Current resume:{" "}
                  {profileDetails.resumeUploaded
                      ? profileDetails.resumeFileName || "Uploaded"
                      : "Not uploaded"}
                </p>

                <form onSubmit={uploadResume}>
                  <label>
                    Select Resume (PDF, maximum 5 MB)
                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) =>
                            setResumeFile(e.target.files?.[0] || null)
                        }
                    />
                  </label>

                  <button className="primary" type="submit">
                    Upload Resume
                  </button>
                </form>

                {profileDetails.resumeUploaded && (
                    <button
                        style={{ marginTop: "12px" }}
                        onClick={downloadResume}
                    >
                      Download Resume
                    </button>
                )}
              </div>
            </>
        )}

        {/* Student applications */}
        {activeTab === "APPLICATIONS" && role === "STUDENT" && (
            <>
              <h2>My Applications</h2>

              <div className="cards">
                {applications.length === 0 && (
                    <div className="panel">
                      <p>You have not applied for any jobs yet.</p>
                    </div>
                )}

                {applications.map((application) => (
                    <div
                        className="panel"
                        key={application.applicationId ?? application.id}
                    >
                      <h3>
                        {application.job?.title ||
                            application.jobTitle ||
                            "Job Application"}
                      </h3>

                      <p>
                        <strong>Company:</strong>{" "}
                        {application.job?.company ||
                            application.company ||
                            "Not specified"}
                      </p>

                      <p>
                        <strong>Applied At:</strong>{" "}
                        {application.appliedAt
                            ? new Date(application.appliedAt).toLocaleString()
                            : "Not specified"}
                      </p>

                      <p>
                        <strong>Status:</strong>{" "}
                        {application.status || "PENDING"}
                      </p>
                    </div>
                ))}
              </div>
            </>
        )}

        {/* Recruiter post job page */}
        {activeTab === "POST_JOB" && role === "RECRUITER" && (
            <>
              <h2>Post a New Job</h2>

              <div className="panel">
                <form className="jobform" onSubmit={createJob}>
                  <label>
                    Job Title
                    <input
                        placeholder="Java Backend Developer"
                        value={jobForm.title}
                        onChange={(e) =>
                            setJobForm({ ...jobForm, title: e.target.value })
                        }
                        required
                    />
                  </label>

                  <label>
                    Company
                    <input
                        placeholder="Company name"
                        value={jobForm.company}
                        onChange={(e) =>
                            setJobForm({ ...jobForm, company: e.target.value })
                        }
                        required
                    />
                  </label>

                  <label>
                    Location
                    <input
                        placeholder="Hyderabad"
                        value={jobForm.location}
                        onChange={(e) =>
                            setJobForm({ ...jobForm, location: e.target.value })
                        }
                        required
                    />
                  </label>

                  <label>
                    Skills
                    <input
                        placeholder="Java, SQL, Spring Boot"
                        value={jobForm.skills}
                        onChange={(e) =>
                            setJobForm({ ...jobForm, skills: e.target.value })
                        }
                    />
                  </label>

                  <label>
                    Salary (LPA)
                    <input
                        type="number"
                        min="0"
                        step="0.1"
                        placeholder="5"
                        value={jobForm.salary}
                        onChange={(e) =>
                            setJobForm({ ...jobForm, salary: e.target.value })
                        }
                    />
                  </label>

                  <label>
                    Job Description
                    <textarea
                        placeholder="Enter job description"
                        value={jobForm.description}
                        onChange={(e) =>
                            setJobForm({
                              ...jobForm,
                              description: e.target.value,
                            })
                        }
                        rows="4"
                    />
                  </label>

                  <button className="primary" type="submit">
                    Post Job
                  </button>
                </form>
              </div>
            </>
        )}

        {/* Recruiter applications */}
        {activeTab === "APPLICATIONS" && role === "RECRUITER" && (
            <>
              <h2>
                Applications{" "}
                {selectedJob ? `- ${selectedJob.title || "Selected Job"}` : ""}
              </h2>

              <div className="cards">
                {recruiterApplications.length === 0 && (
                    <div className="panel">
                      <p>No applications found for this job.</p>
                    </div>
                )}

                {recruiterApplications.map((application) => {
                  const applicationId =
                      application.applicationId ?? application.id;

                  const student =
                      application.student || application.user || {};

                  return (
                      <div className="panel" key={applicationId}>
                        <h3>{student.fullName || application.studentName || "Student"}</h3>

                        <p>
                          <strong>Email:</strong>{" "}
                          {student.email || application.studentEmail || "Not available"}
                        </p>

                        <p>
                          <strong>Job:</strong>{" "}
                          {application.job?.title ||
                              application.jobTitle ||
                              selectedJob?.title ||
                              "Not specified"}
                        </p>

                        <p>
                          <strong>Applied At:</strong>{" "}
                          {application.appliedAt
                              ? new Date(application.appliedAt).toLocaleString()
                              : "Not specified"}
                        </p>

                        <p>
                          <strong>Status:</strong>{" "}
                          {application.status || "PENDING"}
                        </p>

                        <button
                            className="primary"
                            onClick={() =>
                                updateApplicationStatus(
                                    applicationId,
                                    "SHORTLISTED"
                                )
                            }
                        >
                          Shortlist
                        </button>

                        <button
                            style={{ marginLeft: "8px" }}
                            onClick={() =>
                                updateApplicationStatus(applicationId, "REJECTED")
                            }
                        >
                          Reject
                        </button>
                      </div>
                  );
                })}
              </div>
            </>
        )}

        {/* Admin dashboard */}
        {(activeTab === "DASHBOARD" || role === "ADMIN") &&
            role === "ADMIN" && (
                <>
                  <h2>Admin Dashboard</h2>

                  <div className="stats">
                    {Object.entries(stats).map(([key, value]) => (
                        <article key={key}>
                          <span>{key.replace(/([A-Z])/g, " $1")}</span>
                          <strong>{String(value)}</strong>
                        </article>
                    ))}

                    {Object.keys(stats).length === 0 && (
                        <div className="panel">
                          <p>No dashboard statistics available.</p>
                        </div>
                    )}
                  </div>
                </>
            )}
      </div>
  );
}

export default App;
