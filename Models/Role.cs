using GeniBag_API.Infra;
using System.ComponentModel.DataAnnotations.Schema;
using GeniBag_API.Infra;

namespace GeniBag_API.Models
{
    public class Role : EntityBase
    {
        public long Id { get; set; }
        public string? Name { get; set; }
        public bool? IsActive { get; set; }
        [NotMapped]
        public bool? IsDeleted { get; set; }
        public bool? IsAdmin { get; set; }
        public string? SelectedMenu { get; set; }
    }
}
