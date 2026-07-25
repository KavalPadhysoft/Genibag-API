using Microsoft.EntityFrameworkCore;
using GenieBagSolution.Infra;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GenieBagSolution.Models
{
    public class ClientCompanies : EntityBase
    {
        [Key]
        public long Id { get; set; }

        public string Company_Name { get; set; } = string.Empty;

        public string Contact_Person { get; set; } = string.Empty;

        public string? Designation { get; set; }

        public long? Industry_Id { get; set; }

        public long? SubIndustry_Id { get; set; }

        public string Mobile_No { get; set; } = string.Empty;

        public string? Alternate_Mobile_No { get; set; }

        public string? Email { get; set; }

        public string? Website { get; set; }

        public string? Address { get; set; }

        public long? City { get; set; }

        public long? State_Id { get; set; }

        public long? Country { get; set; }

        public string? City_Name { get; set; }
        public string? State_Name { get; set; }
        public string? Country_Name { get; set; }

        public string? GST_No { get; set; }

        public string? Remarks { get; set; }

        public bool? IsActive { get; set; }

        public bool? IsDeleted { get; set; }

        public string? Industry_Name { get; set; }
        public string? SubIndustry_Name { get; set; }


    }


}
