CREATE OR ALTER PROCEDURE dbo.SP_JobOpenings_Get
    @Id BIGINT = 0,
    @Start INT = 0,
    @Length INT = 10,
    @SortColumn NVARCHAR(50) = N'Job_Title',
    @SortColumnDir NVARCHAR(4) = N'ASC',
    @SearchValue NVARCHAR(200) = N''
AS
BEGIN
    SET NOCOUNT ON;

    IF ISNULL(@Id, 0) > 0
    BEGIN
        SELECT
            J.Id,
            J.ClientCompany_Id,
            C.Company_Name AS ClientCompanyName,
            J.Job_Title,
            J.Department,
            J.No_Of_Vacancies,
            J.Full_fill_no,
            J.Job_Location,
            J.Work_Mode,
            J.Employment_Type,
            J.Experience_Min,
            J.Experience_Max,
            J.Salary_Min_LPA,
            J.Salary_Max_LPA,
            J.Qualification,
            J.Required_Skills_Id,
            KS.Skill AS KeySkill_Name,
            J.Required_Sub_Skills_Id,
            STUFF((SELECT ',' + SK.Skill FROM dbo.Key_Skills SK WHERE SK.Id IN (SELECT TRY_CONVERT(BIGINT, value) FROM STRING_SPLIT(ISNULL(J.Required_Sub_Skills_Id, ''), ',')) FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS SubKeySkill_Name,
            J.Job_Description,
            J.Job_Description_File_Name,
            J.Job_Description_Content_Type,
            CAST(CASE WHEN J.Job_Description_File IS NULL THEN 0 ELSE 1 END AS BIT) AS HasJobDescriptionFile,
            J.Opening_Date,
            J.Closing_Date,
            J.Priority,
            ISNULL(PM.LOV_Desc, J.Priority) AS Proirity_Text,
            J.Status,
            CASE
                WHEN ISNULL(J.Status, '') LIKE '1%' THEN 'Open'
                WHEN ISNULL(J.Status, '') LIKE '2%' THEN 'Inprocess'
                ELSE ISNULL(SM.LOV_Desc, J.Status)
            END AS Status_Text,
            ISNULL(WM.LOV_Desc, J.Work_Mode) AS Work_Mode_Text,
            ISNULL(EM.LOV_Desc, J.Employment_Type) AS Employee_Type_Text,
            J.Remarks,
            J.IsActive AS Is_Active,
            J.IsDeleted,
            J.CreatedDate
        FROM dbo.JobOpenings J
        LEFT JOIN dbo.ClientCompanies C ON C.Id = J.ClientCompany_Id
        LEFT JOIN dbo.Key_Skills KS ON KS.Id = J.Required_Skills_Id
        LEFT JOIN dbo.LOV_MASTER PM ON PM.Lov_Column = 'Priority' AND PM.Lov_Code = J.Priority
        LEFT JOIN dbo.LOV_MASTER SM ON SM.Lov_Column = 'Status' AND SM.Lov_Code = LEFT(ISNULL(J.Status, ''), 1)
        LEFT JOIN dbo.LOV_MASTER WM ON WM.Lov_Column = 'Work_Mode' AND WM.Lov_Code = J.Work_Mode
        LEFT JOIN dbo.LOV_MASTER EM ON EM.Lov_Column = 'Employment_Type' AND EM.Lov_Code = J.Employment_Type
        WHERE J.Id = @Id
          AND ISNULL(J.IsDeleted, 0) = 0;

        RETURN;
    END;

    SET @Start = CASE WHEN @Start < 0 THEN 0 ELSE @Start END;
    SET @Length = CASE WHEN @Length <= 0 THEN 10 ELSE @Length END;
    SET @SortColumnDir = CASE WHEN UPPER(@SortColumnDir) = N'DESC' THEN N'DESC' ELSE N'ASC' END;
    SET @SortColumn = CASE
        WHEN @SortColumn IN (N'Job_Title', N'ClientCompanyName', N'Job_Location', N'No_Of_Vacancies', N'Status', N'Is_Active', N'Opening_Date') THEN @SortColumn
        ELSE N'Job_Title'
    END;
    SET @SearchValue = LTRIM(RTRIM(ISNULL(@SearchValue, N'')));

    ;WITH JobRows AS
    (
        SELECT
            J.Id,
            J.ClientCompany_Id,
            C.Company_Name AS ClientCompanyName,
            J.Job_Title,
            J.Department,
            J.No_Of_Vacancies,
            J.Full_fill_no,
            J.Job_Location,
            J.Work_Mode,
            J.Employment_Type,
            J.Experience_Min,
            J.Experience_Max,
            J.Salary_Min_LPA,
            J.Salary_Max_LPA,
            J.Qualification,
            J.Required_Skills_Id,
            KS.Skill AS KeySkill_Name,
            J.Required_Sub_Skills_Id,
            STUFF((SELECT ',' + SK.Skill FROM dbo.Key_Skills SK WHERE SK.Id IN (SELECT TRY_CONVERT(BIGINT, value) FROM STRING_SPLIT(ISNULL(J.Required_Sub_Skills_Id, ''), ',')) FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS SubKeySkill_Name,
            J.Job_Description,
            J.Job_Description_File_Name,
            J.Job_Description_Content_Type,
            CAST(CASE WHEN J.Job_Description_File IS NULL THEN 0 ELSE 1 END AS BIT) AS HasJobDescriptionFile,
            J.Opening_Date,
            J.Closing_Date,
            J.Priority,
            ISNULL(PM.LOV_Desc, J.Priority) AS Proirity_Text,
            J.Status,
            CASE
                WHEN ISNULL(J.Status, '') LIKE '1%' THEN 'Open'
                WHEN ISNULL(J.Status, '') LIKE '2%' THEN 'Inprocess'
                ELSE ISNULL(SM.LOV_Desc, J.Status)
            END AS Status_Text,
            ISNULL(WM.LOV_Desc, J.Work_Mode) AS Work_Mode_Text,
            ISNULL(EM.LOV_Desc, J.Employment_Type) AS Employee_Type_Text,
            J.Remarks,
            J.IsActive AS Is_Active,
            J.IsDeleted,
            J.CreatedDate
        FROM dbo.JobOpenings J
        LEFT JOIN dbo.ClientCompanies C ON C.Id = J.ClientCompany_Id
        LEFT JOIN dbo.Key_Skills KS ON KS.Id = J.Required_Skills_Id
        LEFT JOIN dbo.LOV_MASTER PM ON PM.Lov_Column = 'Priority' AND PM.Lov_Code = J.Priority
        LEFT JOIN dbo.LOV_MASTER SM ON SM.Lov_Column = 'Status' AND SM.Lov_Code = LEFT(ISNULL(J.Status, ''), 1)
        LEFT JOIN dbo.LOV_MASTER WM ON WM.Lov_Column = 'Work_Mode' AND WM.Lov_Code = J.Work_Mode
        LEFT JOIN dbo.LOV_MASTER EM ON EM.Lov_Column = 'Employment_Type' AND EM.Lov_Code = J.Employment_Type
        WHERE ISNULL(J.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM JobRows
        WHERE @SearchValue = N''
           OR Job_Title LIKE N'%' + @SearchValue + N'%'
           OR ClientCompanyName LIKE N'%' + @SearchValue + N'%'
           OR Job_Location LIKE N'%' + @SearchValue + N'%'
           OR Department LIKE N'%' + @SearchValue + N'%'
           OR Status LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsTotal
    FROM JobRows;

    ;WITH JobRows AS
    (
        SELECT
            J.Id,
            J.ClientCompany_Id,
            C.Company_Name AS ClientCompanyName,
            J.Job_Title,
            J.Department,
            J.No_Of_Vacancies,
            J.Full_fill_no,
            J.Job_Location,
            J.Work_Mode,
            J.Employment_Type,
            J.Experience_Min,
            J.Experience_Max,
            J.Salary_Min_LPA,
            J.Salary_Max_LPA,
            J.Qualification,
            J.Required_Skills_Id,
            KS.Skill AS KeySkill_Name,
            J.Required_Sub_Skills_Id,
            STUFF((SELECT ',' + SK.Skill FROM dbo.Key_Skills SK WHERE SK.Id IN (SELECT TRY_CONVERT(BIGINT, value) FROM STRING_SPLIT(ISNULL(J.Required_Sub_Skills_Id, ''), ',')) FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS SubKeySkill_Name,
            J.Job_Description,
            J.Job_Description_File_Name,
            J.Job_Description_Content_Type,
            CAST(CASE WHEN J.Job_Description_File IS NULL THEN 0 ELSE 1 END AS BIT) AS HasJobDescriptionFile,
            J.Opening_Date,
            J.Closing_Date,
            J.Priority,
            ISNULL(PM.LOV_Desc, J.Priority) AS Proirity_Text,
            J.Status,
            CASE
                WHEN ISNULL(J.Status, '') LIKE '1%' THEN 'Open'
                WHEN ISNULL(J.Status, '') LIKE '2%' THEN 'Inprocess'
                ELSE ISNULL(SM.LOV_Desc, J.Status)
            END AS Status_Text,
            ISNULL(WM.LOV_Desc, J.Work_Mode) AS Work_Mode_Text,
            ISNULL(EM.LOV_Desc, J.Employment_Type) AS Employee_Type_Text,
            J.Remarks,
            J.IsActive AS Is_Active,
            J.IsDeleted,
            J.CreatedDate
        FROM dbo.JobOpenings J
        LEFT JOIN dbo.ClientCompanies C ON C.Id = J.ClientCompany_Id
        LEFT JOIN dbo.Key_Skills KS ON KS.Id = J.Required_Skills_Id
        LEFT JOIN dbo.LOV_MASTER PM ON PM.Lov_Column = 'Priority' AND PM.Lov_Code = J.Priority
        LEFT JOIN dbo.LOV_MASTER SM ON SM.Lov_Column = 'Status' AND SM.Lov_Code = LEFT(ISNULL(J.Status, ''), 1)
        LEFT JOIN dbo.LOV_MASTER WM ON WM.Lov_Column = 'Work_Mode' AND WM.Lov_Code = J.Work_Mode
        LEFT JOIN dbo.LOV_MASTER EM ON EM.Lov_Column = 'Employment_Type' AND EM.Lov_Code = J.Employment_Type
        WHERE ISNULL(J.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM JobRows
        WHERE @SearchValue = N''
           OR Job_Title LIKE N'%' + @SearchValue + N'%'
           OR ClientCompanyName LIKE N'%' + @SearchValue + N'%'
           OR Job_Location LIKE N'%' + @SearchValue + N'%'
           OR Department LIKE N'%' + @SearchValue + N'%'
           OR Status LIKE N'%' + @SearchValue + N'%'
    )
    SELECT COUNT(1) AS RecordsFiltered
    FROM FilteredRows;

    ;WITH JobRows AS
    (
        SELECT
            J.Id,
            J.ClientCompany_Id,
            C.Company_Name AS ClientCompanyName,
            J.Job_Title,
            J.Department,
            J.No_Of_Vacancies,
            J.Full_fill_no,
            J.Job_Location,
            J.Work_Mode,
            J.Employment_Type,
            J.Experience_Min,
            J.Experience_Max,
            J.Salary_Min_LPA,
            J.Salary_Max_LPA,
            J.Qualification,
            J.Required_Skills_Id,
            KS.Skill AS KeySkill_Name,
            J.Required_Sub_Skills_Id,
            STUFF((SELECT ',' + SK.Skill FROM dbo.Key_Skills SK WHERE SK.Id IN (SELECT TRY_CONVERT(BIGINT, value) FROM STRING_SPLIT(ISNULL(J.Required_Sub_Skills_Id, ''), ',')) FOR XML PATH(''), TYPE).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS SubKeySkill_Name,
            J.Job_Description,
            J.Job_Description_File_Name,
            J.Job_Description_Content_Type,
            CAST(CASE WHEN J.Job_Description_File IS NULL THEN 0 ELSE 1 END AS BIT) AS HasJobDescriptionFile,
            J.Opening_Date,
            J.Closing_Date,
            J.Priority,
            ISNULL(PM.LOV_Desc, J.Priority) AS Proirity_Text,
            J.Status,
            CASE
                WHEN ISNULL(J.Status, '') LIKE '1%' THEN 'Open'
                WHEN ISNULL(J.Status, '') LIKE '2%' THEN 'Inprocess'
                ELSE ISNULL(SM.LOV_Desc, J.Status)
            END AS Status_Text,
            ISNULL(WM.LOV_Desc, J.Work_Mode) AS Work_Mode_Text,
            ISNULL(EM.LOV_Desc, J.Employment_Type) AS Employee_Type_Text,
            J.Remarks,
            J.IsActive AS Is_Active,
            J.IsDeleted,
            J.CreatedDate
        FROM dbo.JobOpenings J
        LEFT JOIN dbo.ClientCompanies C ON C.Id = J.ClientCompany_Id
        LEFT JOIN dbo.Key_Skills KS ON KS.Id = J.Required_Skills_Id
        LEFT JOIN dbo.LOV_MASTER PM ON PM.Lov_Column = 'Priority' AND PM.Lov_Code = J.Priority
        LEFT JOIN dbo.LOV_MASTER SM ON SM.Lov_Column = 'Status' AND SM.Lov_Code = LEFT(ISNULL(J.Status, ''), 1)
        LEFT JOIN dbo.LOV_MASTER WM ON WM.Lov_Column = 'Work_Mode' AND WM.Lov_Code = J.Work_Mode
        LEFT JOIN dbo.LOV_MASTER EM ON EM.Lov_Column = 'Employment_Type' AND EM.Lov_Code = J.Employment_Type
        WHERE ISNULL(J.IsDeleted, 0) = 0
    ),
    FilteredRows AS
    (
        SELECT *
        FROM JobRows
        WHERE @SearchValue = N''
           OR Job_Title LIKE N'%' + @SearchValue + N'%'
           OR ClientCompanyName LIKE N'%' + @SearchValue + N'%'
           OR Job_Location LIKE N'%' + @SearchValue + N'%'
           OR Department LIKE N'%' + @SearchValue + N'%'
           OR Status LIKE N'%' + @SearchValue + N'%'
    )
    SELECT *
    FROM FilteredRows
    ORDER BY
        CASE WHEN @SortColumn = N'Job_Title' AND @SortColumnDir = N'ASC' THEN Job_Title END ASC,
        CASE WHEN @SortColumn = N'Job_Title' AND @SortColumnDir = N'DESC' THEN Job_Title END DESC,
        CASE WHEN @SortColumn = N'ClientCompanyName' AND @SortColumnDir = N'ASC' THEN ClientCompanyName END ASC,
        CASE WHEN @SortColumn = N'ClientCompanyName' AND @SortColumnDir = N'DESC' THEN ClientCompanyName END DESC,
        CASE WHEN @SortColumn = N'Job_Location' AND @SortColumnDir = N'ASC' THEN Job_Location END ASC,
        CASE WHEN @SortColumn = N'Job_Location' AND @SortColumnDir = N'DESC' THEN Job_Location END DESC,
        CASE WHEN @SortColumn = N'No_Of_Vacancies' AND @SortColumnDir = N'ASC' THEN No_Of_Vacancies END ASC,
        CASE WHEN @SortColumn = N'No_Of_Vacancies' AND @SortColumnDir = N'DESC' THEN No_Of_Vacancies END DESC,
        CASE WHEN @SortColumn = N'Status' AND @SortColumnDir = N'ASC' THEN Status_Text END ASC,
        CASE WHEN @SortColumn = N'Status' AND @SortColumnDir = N'DESC' THEN Status_Text END DESC,
        CASE WHEN @SortColumn = N'Is_Active' AND @SortColumnDir = N'ASC' THEN Is_Active END ASC,
        CASE WHEN @SortColumn = N'Is_Active' AND @SortColumnDir = N'DESC' THEN Is_Active END DESC,
        Id ASC
    OFFSET @Start ROWS
    FETCH NEXT @Length ROWS ONLY;
END;
