using GenieBagSolution.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Newtonsoft.Json;
using System.Data;
using System.Reflection;

namespace GenieBagSolution.Infra
{
    public interface IRepositoryBase<T>
    {
        public dynamic ExecuteStoredProcedure(string query, SqlParameter[] parameters = null);

        PagedResult<T> ExecuteWithPagination(
            string query,
            SqlParameter[] parameters = null,
            int start = 0,
            int length = 10,
            string sortColumn = "",
            string sortColumnDir = "asc",
            string searchValue = "");

        PagedResult<T> ExecuteWithPaginationAndFilters(
            string query,
            SqlParameter[] parameters = null,
            int start = 0,
            int length = 10,
            string sortColumn = "",
            string sortColumnDir = "asc",
            string searchValue = "",
            long? industryId = null,
            long? subIndustryId = null
            );

        //dropdwon
        List<T> ExecuteForDropdown(string query, SqlParameter[] parameters = null);

        //getbyid
        T? ExecuteSingle(string query, SqlParameter[] parameters = null);

        public (bool IsSuccess, string Message, long Id, List<string> Extra) ExecuteStoredProcedurenew(string query, List<SqlParameter> parameters, bool returnParameter = false);

        DataTable ExecuteStoredProcedureDataTable(string query, List<SqlParameter> parameters = null);

        DataSet ExecuteStoredProcedureDataSet(string query, List<SqlParameter> parameters = null);
    }
    public class RepositoryBase<T> : IRepositoryBase<T> where T : class
    {
        private static string _connectionString;
        public RepositoryBase(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DataConnection");
        }

        public dynamic ExecuteStoredProcedure(string query, SqlParameter[] parameters = null)
        {
            try
            {
                dynamic exo = new System.Dynamic.ExpandoObject();

                using (SqlConnection con = new SqlConnection(_connectionString))
                {
                    con.Open();

                    SqlCommand cmd = con.CreateCommand();
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandText = query;

                    if (parameters != null && parameters.Count() > 0)
                    {
                        foreach (SqlParameter param in parameters)
                        {
                            cmd.Parameters.Add(param);
                        }
                    }
                    cmd.CommandTimeout = 120;
                    cmd.ExecuteNonQuery();
                    cmd.CommandTimeout = 120;

                    SqlParameterCollection paramCollection = cmd.Parameters;

                    for (int i = 0; i < paramCollection.Count; i++)
                    {
                        if (paramCollection[i].Direction == ParameterDirection.Output)
                            ((IDictionary<String, Object>)exo).Add(paramCollection[i].ParameterName.Replace("@", ""), paramCollection[i].Value);
                    }
                }

                if (((IDictionary<String, Object>)exo) != null && ((IDictionary<String, Object>)exo).Count == 1 && ((IDictionary<String, Object>)exo).ContainsKey("response"))
                {
                    return Convert.ToString(((IDictionary<String, Object>)exo).FirstOrDefault().Value);
                }

                return exo;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }


        public PagedResult<T> ExecuteWithPagination(
            string query,
            SqlParameter[] parameters = null,
            int start = 0,
            int length = 10,
            string sortColumn = "",
            string sortColumnDir = "asc",
            string searchValue = "")
        {
            start = Math.Max(0, start);
            length = length <= 0 ? 10 : length;
            sortColumnDir = string.Equals(sortColumnDir, "desc", StringComparison.OrdinalIgnoreCase) ? "DESC" : "ASC";

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                con.Open();

                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 120;
                    var serverPagedProcedures = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
                    {
                        "sp_Users_Get",
                        "sp_Role_Get",
                        "SP_Menu_Get",
                        "SP_JobOpenings_Get",
                        "SP_LOV_Get",
                        "SP_Industry_SubIndustry_Get",
                        "SP_KeySkills_SubKeySkills_Get"
                    };
                    var useServerPaginationParameters = serverPagedProcedures.Contains(query);

                    if (parameters != null && parameters.Any())
                    {
                        foreach (var param in parameters)
                        {
                            cmd.Parameters.Add(param);
                        }
                    }

                    if (useServerPaginationParameters)
                    {
                        cmd.Parameters.AddWithValue("@Start", start);
                        cmd.Parameters.AddWithValue("@Length", length);
                        cmd.Parameters.AddWithValue("@SortColumn", sortColumn ?? string.Empty);
                        cmd.Parameters.AddWithValue("@SortColumnDir", sortColumnDir);
                        cmd.Parameters.AddWithValue("@SearchValue", searchValue ?? string.Empty);
                        Console.WriteLine(
                            $"ExecuteWithPagination {query}: @Start={start}, @Length={length}, @SortColumn={sortColumn}, @SortColumnDir={sortColumnDir}, @SearchValue={searchValue}");
                    }

                    using (var reader = cmd.ExecuteReader())
                    {
                        int? recordsTotal = null;
                        int? recordsFiltered = null;
                        List<T> rows = new List<T>();

                        do
                        {
                            if (reader.FieldCount == 0)
                            {
                                continue;
                            }

                            if (LooksLikeCountResult(reader))
                            {
                                var count = ReadCountResult(reader);
                                if (!recordsTotal.HasValue)
                                {
                                    recordsTotal = count;
                                }
                                else if (!recordsFiltered.HasValue)
                                {
                                    recordsFiltered = count;
                                }
                                continue;
                            }

                            var dt = new DataTable();
                            dt.Load(reader);
                            string json = JsonConvert.SerializeObject(dt);
                            rows = JsonConvert.DeserializeObject<List<T>>(json) ?? new List<T>();
                        }
                        while (!reader.IsClosed && reader.NextResult());

                        if (!recordsTotal.HasValue)
                        {
                            return BuildClientPagedResult(rows, start, length, sortColumn, sortColumnDir, searchValue);
                        }

                        return new PagedResult<T>
                        {
                            Start = start,
                            StartIndex = start,
                            Length = length,
                            RecordsTotal = recordsTotal.Value,
                            RecordsFiltered = recordsFiltered ?? recordsTotal.Value,
                            Data = rows
                        };
                    }
                }
            }
        }

        private static int ReadCountResult(SqlDataReader reader)
        {
            if (!reader.Read()) return 0;
            return reader.IsDBNull(0) ? 0 : Convert.ToInt32(reader.GetValue(0));
        }

        private static bool LooksLikeCountResult(SqlDataReader reader)
        {
            if (reader.FieldCount != 1) return false;

            var name = reader.GetName(0);
            if (name.Equals("RecordsTotal", StringComparison.OrdinalIgnoreCase)
                || name.Equals("RecordsFiltered", StringComparison.OrdinalIgnoreCase)
                || name.Equals("TotalRecords", StringComparison.OrdinalIgnoreCase)
                || name.Equals("FilteredRecords", StringComparison.OrdinalIgnoreCase)
                || name.Equals("TotalCount", StringComparison.OrdinalIgnoreCase)
                || name.Equals("FilteredCount", StringComparison.OrdinalIgnoreCase)
                || name.Equals("TotalRows", StringComparison.OrdinalIgnoreCase)
                || name.Equals("FilteredRows", StringComparison.OrdinalIgnoreCase)
                || name.Equals("Count", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            var fieldType = reader.GetFieldType(0);
            return fieldType == typeof(byte)
                || fieldType == typeof(short)
                || fieldType == typeof(int)
                || fieldType == typeof(long);
        }

        private static PagedResult<T> BuildClientPagedResult(
            List<T> allRows,
            int start,
            int length,
            string sortColumn,
            string sortColumnDir,
            string searchValue)
        {
            var recordsTotal = allRows.Count;
            var filteredRows = allRows;

            if (!string.IsNullOrWhiteSpace(searchValue))
            {
                filteredRows = filteredRows
                    .Where(x => JsonConvert.SerializeObject(x).ToLower().Contains(searchValue.ToLower()))
                    .ToList();
            }

            if (!string.IsNullOrWhiteSpace(sortColumn))
            {
                filteredRows = string.Equals(sortColumnDir, "DESC", StringComparison.OrdinalIgnoreCase)
                    ? filteredRows.OrderByDescending(x =>
                    {
                        var prop = x.GetType().GetProperty(sortColumn, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                        var val = prop?.GetValue(x, null);
                        return val is string str ? str.ToLower() : val;
                    }).ToList()
                    : filteredRows.OrderBy(x =>
                    {
                        var prop = x.GetType().GetProperty(sortColumn, BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);
                        var val = prop?.GetValue(x, null);
                        return val is string str ? str.ToLower() : val;
                    }).ToList();
            }

            return new PagedResult<T>
            {
                Start = start,
                StartIndex = start,
                Length = length,
                RecordsTotal = recordsTotal,
                RecordsFiltered = filteredRows.Count,
                Data = filteredRows.Skip(start).Take(length).ToList()
            };
        }
        public PagedResult<T> ExecuteWithPaginationAndFilters(
    string query,
    SqlParameter[] parameters = null,
    int start = 0,
    int length = 10,
    string sortColumn = "",
    string sortColumnDir = "asc",
    string searchValue = "",
    long? industryId = null,
    long? subIndustryId = null)
        {
            try
            {
                List<T> list = new List<T>();

                using (SqlConnection con = new SqlConnection(_connectionString))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        // Existing Parameters
                        if (parameters != null && parameters.Any())
                        {
                            foreach (var param in parameters)
                            {
                                cmd.Parameters.Add(param);
                            }
                        }

                        // Industry Filter
                        if (industryId.HasValue)
                        {
                            cmd.Parameters.AddWithValue("@IndustryId", industryId.Value);
                        }
                        else
                        {
                            cmd.Parameters.AddWithValue("@IndustryId", DBNull.Value);
                        }

                        // Sub Industry Filter
                        if (subIndustryId.HasValue)
                        {
                            cmd.Parameters.AddWithValue("@SubIndustryId", subIndustryId.Value);
                        }
                        else
                        {
                            cmd.Parameters.AddWithValue("@SubIndustryId", DBNull.Value);
                        }

                        if (string.Equals(query, "SP_ClientCompanies_Get", StringComparison.OrdinalIgnoreCase))
                        {
                            cmd.Parameters.AddWithValue("@Start", Math.Max(0, start));
                            cmd.Parameters.AddWithValue("@Length", length <= 0 ? 10 : length);
                            cmd.Parameters.AddWithValue("@SortColumn", sortColumn ?? string.Empty);
                            cmd.Parameters.AddWithValue("@SortColumnDir", string.Equals(sortColumnDir, "desc", StringComparison.OrdinalIgnoreCase) ? "DESC" : "ASC");
                            cmd.Parameters.AddWithValue("@SearchValue", searchValue ?? string.Empty);
                        }

                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            int? recordsTotalFromDb = null;
                            int? recordsFilteredFromDb = null;

                            do
                            {
                                if (reader.FieldCount == 0)
                                {
                                    continue;
                                }

                                if (LooksLikeCountResult(reader))
                                {
                                    var count = ReadCountResult(reader);
                                    if (!recordsTotalFromDb.HasValue)
                                    {
                                        recordsTotalFromDb = count;
                                    }
                                    else if (!recordsFilteredFromDb.HasValue)
                                    {
                                        recordsFilteredFromDb = count;
                                    }
                                    continue;
                                }

                                DataTable dt = new DataTable();
                                dt.Load(reader);

                                string json = JsonConvert.SerializeObject(dt);

                                list = JsonConvert.DeserializeObject<List<T>>(json)
                                       ?? new List<T>();
                            }
                            while (!reader.IsClosed && reader.NextResult());

                            if (recordsTotalFromDb.HasValue)
                            {
                                return new PagedResult<T>
                                {
                                    Start = start,
                                    StartIndex = start,
                                    Length = length,
                                    RecordsTotal = recordsTotalFromDb.Value,
                                    RecordsFiltered = recordsFilteredFromDb ?? recordsTotalFromDb.Value,
                                    Data = list
                                };
                            }
                        }
                    }
                }

                int recordsTotal = list.Count;

                // Search Filter
                if (!string.IsNullOrWhiteSpace(searchValue))
                {
                    list = list.Where(x =>
                            JsonConvert.SerializeObject(x)
                            .ToLower()
                            .Contains(searchValue.ToLower()))
                        .ToList();
                }

                // Sorting
                if (!string.IsNullOrWhiteSpace(sortColumn))
                {
                    list = sortColumnDir?.ToLower() == "desc"
                        ? list.OrderByDescending(x =>
                        {
                            var prop = x.GetType().GetProperty(
                                sortColumn,
                                BindingFlags.IgnoreCase |
                                BindingFlags.Public |
                                BindingFlags.Instance);

                            var value = prop?.GetValue(x, null);

                            return value is string str
                                ? str.ToLower()
                                : value;
                        }).ToList()

                        : list.OrderBy(x =>
                        {
                            var prop = x.GetType().GetProperty(
                                sortColumn,
                                BindingFlags.IgnoreCase |
                                BindingFlags.Public |
                                BindingFlags.Instance);

                            var value = prop?.GetValue(x, null);

                            return value is string str
                                ? str.ToLower()
                                : value;
                        }).ToList();
                }

                // Pagination
                List<T> pagedData = list
                    .Skip(start)
                    .Take(length)
                    .ToList();

                return new PagedResult<T>
                {
                    Start = start,
                    StartIndex = start,
                    Length = length,
                    RecordsTotal = recordsTotal,
                    RecordsFiltered = list.Count,
                    Data = pagedData
                };
            }
            catch (Exception)
            {
                throw;
            }
        }
        //  New method for Dropdowns 
        public List<T> ExecuteForDropdown(string query, SqlParameter[] parameters = null)
        {
            List<T> list = new List<T>();

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                con.Open();

                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    if (parameters != null && parameters.Any())
                    {
                        foreach (var param in parameters)
                        {
                            cmd.Parameters.Add(param);
                        }
                    }

                    using (var reader = cmd.ExecuteReader())
                    {
                        var dt = new DataTable();
                        dt.Load(reader);

                        string json = JsonConvert.SerializeObject(dt);
                        list = JsonConvert.DeserializeObject<List<T>>(json);
                    }
                }
            }

            return list;
        }

        //get by id

        public T? ExecuteSingle(string query, SqlParameter[] parameters = null)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_connectionString))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        if (parameters != null && parameters.Any())
                        {
                            foreach (var param in parameters)
                            {
                                cmd.Parameters.Add(param);
                            }
                        }

                        using (var reader = cmd.ExecuteReader())
                        {
                            var dt = new DataTable();
                            dt.Load(reader);

                            if (dt.Rows.Count == 0)
                                return null;

                            string json = JsonConvert.SerializeObject(dt);
                            return JsonConvert.DeserializeObject<List<T>>(json)?.FirstOrDefault();
                        }
                    }
                }
            }
            catch (Exception)
            {
                throw;
            }
        }

        public  (bool IsSuccess, string Message, long Id, List<string> Extra) ExecuteStoredProcedurenew(string query, List<SqlParameter> parameters, bool returnParameter = false)
        {
            var response = string.Empty;

            using (SqlConnection con = new SqlConnection(_connectionString))
            {
                using (SqlCommand cmd = con.CreateCommand())
                {
                    try
                    {
                        con.Open();

                        cmd.CommandType = CommandType.StoredProcedure;
                        cmd.CommandText = query;
                        //cmd.DeriveParameters();

                        if (parameters != null && parameters.Count > 0)
                            cmd.Parameters.AddRange(parameters.ToArray());

                        if (returnParameter)
                            cmd.Parameters.Add(new SqlParameter("@response", SqlDbType.VarChar, 2000) { Direction = ParameterDirection.Output });

                        cmd.CommandTimeout = 86400;
                        cmd.ExecuteNonQuery();

                        //RETURN VALUE
                        //response = cmd.Parameters["P_Response"].Value.ToString();

                        response = "S|Success";

                        if (cmd.Parameters.Contains("@response"))
                        {
                            response = cmd.Parameters["@response"].Value.ToString();
                        }

                        con.Close();
                        cmd.Parameters.Clear();
                        cmd.Dispose();

                    }
                    catch (Exception ex)
                    {
                        con.Close();
                        cmd.Parameters.Clear();
                        cmd.Dispose();

                        throw ex;
                    }
                }
            }

            if (!string.IsNullOrEmpty(response) && response.Contains("|"))
            {
                var parts = response.Split('|');

                string msgType = parts.Length > 0 ? parts[0] : "";
                string message = parts.Length > 1 ? parts[1] : "";

                long id = 0;
                if (parts.Length > 2) long.TryParse(parts[2], out id);

                List<string> extra = new List<string>();

                if (parts.Length > 3) for (int i = 3; i < parts.Length; i++) extra.Add(parts[i]);

                return (msgType == "S", message, id, extra);
            }

            if (!string.IsNullOrWhiteSpace(response))
            {
                return (false, response, 0, new List<string>());
            }

            return (false, $"{query} did not return a response message.", 0, new List<string>());
        }

        public DataTable ExecuteStoredProcedureDataTable(string query, List<SqlParameter> parameters = null)
        {
            DataTable dt = new DataTable();

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    conn.Open();

                    using (SqlCommand cmd = new SqlCommand(query, conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        if (parameters != null && parameters.Count > 0)
                        {
                            foreach (SqlParameter param in parameters)
                            {
                                if (param.Direction == ParameterDirection.Input)
                                    param.IsNullable = true;

                                cmd.Parameters.Add(param);
                            }
                        }

                        using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                        {
                            da.Fill(dt);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                throw ex;
            }

            return dt;
        }

        public DataSet ExecuteStoredProcedureDataSet(string query, List<SqlParameter> parameters = null)
        {
            var ds = new DataSet();

            try
            {
                using (SqlConnection conn = new SqlConnection(_connectionString))
                {
                    conn.Open(); // ✅ IMPORTANT

                    using (SqlCommand cmd = new SqlCommand(query, conn))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        if (parameters?.Count > 0)
                            cmd.Parameters.AddRange(parameters.ToArray());

                        using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                        {
                            da.Fill(ds);
                        }
                    }
                }
            }
            catch (Exception)
            {
                throw; // ✅ preserve stack trace
            }

            return ds;
        }

    }
}
