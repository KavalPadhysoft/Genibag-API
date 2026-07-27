using System.ComponentModel.DataAnnotations;

namespace GenieBagSolution.Models;

public sealed class RecruitmentPagedResponse<T>
{
    public IEnumerable<T> Items { get; set; } = [];
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalRecords { get; set; }
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling((double)TotalRecords / PageSize);
}

public sealed class RecruitmentOption
{
    public string Value { get; set; } = "";
    public string Label { get; set; } = "";
    public string? Code { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsDefault { get; set; }
    public long? CandidateId { get; set; }
    public long? CandidateAssignmentId { get; set; }
    public long? JobOpeningId { get; set; }
    public long? ClientCompanyId { get; set; }
    public string? CandidateName { get; set; }
    public string? MobileNo { get; set; }
    public string? JobTitle { get; set; }
    public string? ClientCompanyName { get; set; }
}

public sealed class CandidateDto
{
    public long CandidateId { get; set; }
    public string? CandidateCode { get; set; }
    [Required] public string CandidateName { get; set; } = "";
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string MobileNo { get; set; } = "";
    public string? AlternateMobileNo { get; set; }
    public string? Gender { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? Address { get; set; }
    public string? CurrentCompany { get; set; }
    public string? CurrentDesignation { get; set; }
    [Range(0, 100)] public decimal? TotalExperience { get; set; }
    [Range(0, 100)] public decimal? RelevantExperience { get; set; }
    public string? NoticePeriod { get; set; }
    [Range(0, double.MaxValue)] public decimal? CurrentSalary { get; set; }
    [Range(0, double.MaxValue)] public decimal? ExpectedSalary { get; set; }
    public string? Qualification { get; set; }
    public long? KeySkillId { get; set; }
    public string? SubSkillIds { get; set; }
    public string? KeySkillName { get; set; }
    public string? SubSkillNames { get; set; }
    public string? Skills { get; set; }
    public string? Source { get; set; }
    [Required] public string CandidateStatus { get; set; } = "";
    public string? Remarks { get; set; }
    public string? CandidateStatusName { get; set; }
    public string? SourceName { get; set; }
    public DateTime? CreatedAt { get; set; }
    public string? CvFileName { get; set; }
    public bool HasCv { get; set; }
    public string? PhotoFileName { get; set; }
    public bool HasPhoto { get; set; }
}

public sealed class CandidateFile
{
    public byte[] Content { get; set; } = [];
    public string FileName { get; set; } = "file";
    public string ContentType { get; set; } = "application/octet-stream";
}

public sealed class CandidateAssignmentDto
{
    public long CandidateAssignmentId { get; set; }
    [Range(1, long.MaxValue)] public long CandidateId { get; set; }
    [Range(1, long.MaxValue)] public long JobOpeningId { get; set; }
    [Required] public string ApplicationStatus { get; set; } = "";
    public string? Source { get; set; }
    [Range(0, double.MaxValue)] public decimal? ExpectedSalary { get; set; }
    [Range(0, double.MaxValue)] public decimal? OfferedSalary { get; set; }
    public DateTime AppliedDate { get; set; } = DateTime.Today;
    public long? AssignedRecruiterId { get; set; }
    public string? Remarks { get; set; }
    public string? CandidateName { get; set; }
    public string? MobileNo { get; set; }
    public string? JobTitle { get; set; }
    public string? ClientCompanyName { get; set; }
    public string? ApplicationStatusName { get; set; }
    public string? RecruiterName { get; set; }
    public DateTime? LatestInterview { get; set; }
    public DateTime? NextFollowUp { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class InterviewDto
{
    public long InterviewId { get; set; }
    [Range(1, long.MaxValue)] public long CandidateAssignmentId { get; set; }
    [Required] public string InterviewRound { get; set; } = "";
    [Required] public string InterviewMode { get; set; } = "";
    [Required] public string InterviewStatus { get; set; } = "";
    public long InterviewerId { get; set; }
    public DateTime ScheduledStart { get; set; }
    public DateTime ScheduledEnd { get; set; }
    public string? TimeZone { get; set; }
    public string? Location { get; set; }
    public string? MeetingLink { get; set; }
    public string? Instructions { get; set; }
    public string? InternalNotes { get; set; }
    public string? InterviewResult { get; set; }
    [Range(1, 5)] public decimal? Rating { get; set; }
    public string? OverallFeedback { get; set; }
    public string? CandidateName { get; set; }
    public string? JobTitle { get; set; }
    public string? ClientCompanyName { get; set; }
    public string? InterviewRoundName { get; set; }
    public string? InterviewModeName { get; set; }
    public string? InterviewStatusName { get; set; }
}

public sealed class FollowUpDto
{
    public long FollowUpId { get; set; }
    [Range(1, long.MaxValue)] public long CandidateAssignmentId { get; set; }
    public long? RelatedInterviewId { get; set; }
    public DateTime FollowUpDate { get; set; }
    [Required] public string FollowUpType { get; set; } = "";
    [Required] public string FollowUpStatus { get; set; } = "";
    public long? ContactedById { get; set; }
    public string? Remarks { get; set; }
    public DateTime? NextFollowUpDate { get; set; }
    public string? NextFollowUpType { get; set; }
    public DateTime? ReminderDate { get; set; }
    public long? AssignedUserId { get; set; }
    public string? CandidateName { get; set; }
    public string? JobTitle { get; set; }
    public string? ClientCompanyName { get; set; }
    public string? FollowUpTypeName { get; set; }
    public string? FollowUpStatusName { get; set; }
    public bool IsOverdue { get; set; }
}

public sealed class FollowUpSummary { public int Today { get; set; } public int Upcoming { get; set; } public int Overdue { get; set; } }
