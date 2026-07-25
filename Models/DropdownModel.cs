namespace GenieBagSolution.Models
{
    public class Dropdownname
    {
        public long Id { get; set; }
        public string? Name { get; set; }

    }
    public class Lov_Master
    {
        public string? Code { get; set; }
        public string? Name { get; set; }

    }

    public class ClientCompanyDropdown
    {
        public long Id { get; set; }
        public string? Company_Name { get; set; }       

    }
    public class IndustryDropdown
    {
        public long Id { get; set; }
        public string? Name { get; set; }

    }
    public class KeySkillsDropdown
    {
        public long Id { get; set; }
        public string? Skill { get; set; }

    }
}
