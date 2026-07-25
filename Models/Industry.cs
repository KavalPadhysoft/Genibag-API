using GenieBagSolution.Infra;
using System.ComponentModel.DataAnnotations.Schema;

namespace GenieBagSolution.Models
{
    public class Industry : EntityBase
    {
        public long Id { get; set; }
        public int Parent_Id { get; set; }
        public string Name { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
    }
}
