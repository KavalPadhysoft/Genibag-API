using GenieBagSolution.Infra;
using System.ComponentModel.DataAnnotations.Schema;

namespace GenieBagSolution.Models
{
    public class KeySkills : EntityBase
    {
        public long Id { get; set; }
        public int Parent_Id { get; set; }
        public string Skill { get; set; }

        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
    }
}
