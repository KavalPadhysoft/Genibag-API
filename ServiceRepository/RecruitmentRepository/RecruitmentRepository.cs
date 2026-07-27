using GenieBagSolution.Infra;
using GenieBagSolution.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using System.Data;

namespace GenieBagSolution.ServiceRepository.RecruitmentRepository;

public sealed class RecruitmentRepository : IRecruitmentRepository
{
    private readonly string _connectionString;
    public RecruitmentRepository(DataContext context) => _connectionString = context.Database.GetConnectionString()!;

    public async Task<RecruitmentPagedResponse<T>> List<T>(string procedure, IDictionary<string, object?> filters, int pageNumber, int pageSize)
    {
        var dataSet = await ExecuteDataSet(procedure, filters.Concat(new Dictionary<string, object?> { ["PageNumber"] = pageNumber, ["PageSize"] = pageSize }).ToDictionary(x => x.Key, x => x.Value));
        var items = dataSet.Tables.Count > 0 ? ConvertTable<T>(dataSet.Tables[0]) : [];
        var total = dataSet.Tables.Count > 1 && dataSet.Tables[1].Rows.Count > 0 ? Convert.ToInt32(dataSet.Tables[1].Rows[0][0]) : items.Count;
        return new RecruitmentPagedResponse<T> { Items = items, PageNumber = pageNumber, PageSize = pageSize, TotalRecords = total };
    }

    public async Task<T?> Single<T>(string procedure, IDictionary<string, object?> parameters)
    {
        var ds = await ExecuteDataSet(procedure, parameters);
        return ds.Tables.Count == 0 ? default : ConvertTable<T>(ds.Tables[0]).FirstOrDefault();
    }

    public async Task<List<RecruitmentOption>> Dropdown(string procedure, IDictionary<string, object?> parameters)
    {
        var ds = await ExecuteDataSet(procedure, parameters);
        return ds.Tables.Count == 0 ? [] : ConvertTable<RecruitmentOption>(ds.Tables[0]);
    }

    public async Task<long> Save(string procedure, object model, long userId)
    {
        var values = model.GetType().GetProperties().Where(p => p.CanRead).ToDictionary(p => p.Name, p => p.GetValue(model));
        values["OperatedBy"] = userId;
        var ds = await ExecuteDataSet(procedure, values, true);
        if (ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0) throw new InvalidOperationException("The operation did not return an identifier.");
        return Convert.ToInt64(ds.Tables[0].Rows[0][0]);
    }

    public async Task Deactivate(string procedure, long id, long userId) => await ExecuteDataSet(procedure, new Dictionary<string, object?> { ["Id"] = id, ["OperatedBy"] = userId });

    public async Task SaveCandidateFile(long candidateId, string fileType, byte[] content, string fileName, string contentType, long userId)
        => await ExecuteDataSet("SP_Candidate_File_Save", new Dictionary<string, object?> { ["CandidateId"] = candidateId, ["FileType"] = fileType, ["Content"] = content, ["FileName"] = fileName, ["ContentType"] = contentType, ["OperatedBy"] = userId });

    public async Task<CandidateFile?> GetCandidateFile(long candidateId, string fileType)
        => await Single<CandidateFile>("SP_Candidate_File_Get", new Dictionary<string, object?> { ["CandidateId"] = candidateId, ["FileType"] = fileType });

    private async Task<DataSet> ExecuteDataSet(string procedure, IDictionary<string, object?> parameters, bool deriveParameters = false)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = new SqlCommand(procedure, connection) { CommandType = CommandType.StoredProcedure, CommandTimeout = 120 };
        await connection.OpenAsync();
        if (deriveParameters)
        {
            SqlCommandBuilder.DeriveParameters(command);
            foreach (SqlParameter parameter in command.Parameters)
            {
                if (parameter.Direction == ParameterDirection.ReturnValue) continue;
                var key = parameter.ParameterName.TrimStart('@');
                parameter.Value = parameters.TryGetValue(key, out var value) ? value ?? DBNull.Value : DBNull.Value;
            }
        }
        else foreach (var item in parameters) command.Parameters.AddWithValue("@" + item.Key, item.Value ?? DBNull.Value);
        var ds = new DataSet();
        using var adapter = new SqlDataAdapter(command);
        adapter.Fill(ds);
        return ds;
    }

    private static List<T> ConvertTable<T>(DataTable table) => JsonConvert.DeserializeObject<List<T>>(JsonConvert.SerializeObject(table)) ?? [];
}
