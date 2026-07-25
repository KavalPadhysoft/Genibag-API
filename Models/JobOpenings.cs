using Microsoft.EntityFrameworkCore;
using GenieBagSolution.Infra;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Http;

namespace GenieBagSolution.Models
{
    public class JobOpenings : EntityBase
    {
        [Key]
        public long Id { get; set; }

        public long ClientCompany_Id { get; set; }

        public string Job_Title { get; set; } = string.Empty;

        public string? Department { get; set; }

        public int No_Of_Vacancies { get; set; }
        public int? Full_fill_no { get; set; }

        public string? Job_Location { get; set; }

        public string? Work_Mode { get; set; }

        public string? Employment_Type { get; set; }

        public decimal? Experience_Min { get; set; }

        public decimal? Experience_Max { get; set; }

        public decimal? Salary_Min_LPA { get; set; }

        public decimal? Salary_Max_LPA { get; set; }

        public string? Qualification { get; set; }

        public long? Required_Skills_Id { get; set; }

        public string? Required_Sub_Skills_Id { get; set; }

        public string? Job_Description { get; set; }
        public byte[]? Job_Description_File { get; set; }
        public string? Job_Description_Content_Type { get; set; }
        public string? Job_Description_File_Name { get; set; }

        [NotMapped]
        public IFormFile? JobDescriptionFile { get; set; }

        [NotMapped]
        public bool RemoveJobDescriptionFile { get; set; }

        public DateTime? Opening_Date { get; set; }

        public DateTime? Closing_Date { get; set; }

        public string? Priority { get; set; }

        public string? Status { get; set; }

        public string? Remarks { get; set; }

        public bool? Is_Active { get; set; }

        public bool? IsDeleted { get; set; }
      

        public string? Employee_Type_Text { get; set; }
        public string? ClientCompanyName { get; set; }
        public string? KeySkill_Name { get; set; }
        public string? SubKeySkill_Name { get; set; }
        public string? Proirity_Text { get; set; }
        public string? Status_Text { get; set; }
        public string? Work_Mode_Text { get; set; }
        public bool HasJobDescriptionFile { get; set; }
    }


}
